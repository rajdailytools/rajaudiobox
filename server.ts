import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Allowed audio MIME types for server-side transcription
const ALLOWED_AUDIO_MIMES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/wave',
  'audio/x-wav',
  'audio/ogg',
  'audio/webm',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/aac',
  'audio/flac',
  'audio/x-flac',
]);

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
});

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function normalizeMimeType(mime: string, filename: string): string {
  const lower = (mime || '').toLowerCase().split(';')[0].trim();
  if (lower === 'audio/wave' || lower === 'audio/x-wav') return 'audio/wav';
  if (lower === 'audio/mpeg') return 'audio/mp3';
  if (lower === 'audio/x-m4a' || lower === 'audio/m4a') return 'audio/mp4';
  if (lower === 'audio/x-flac') return 'audio/flac';
  if (ALLOWED_AUDIO_MIMES.has(lower)) return lower;

  const ext = path.extname(filename || '').toLowerCase();
  switch (ext) {
    case '.mp3':
      return 'audio/mp3';
    case '.wav':
      return 'audio/wav';
    case '.ogg':
      return 'audio/ogg';
    case '.webm':
      return 'audio/webm';
    case '.m4a':
    case '.mp4':
      return 'audio/mp4';
    case '.aac':
      return 'audio/aac';
    case '.flac':
      return 'audio/flac';
    default:
      return '';
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Health & capability endpoint for Audio-to-Text tool
  app.get('/api/transcribe/status', (_req, res) => {
    const configured = Boolean(getGeminiClient());
    res.json({
      available: configured,
      provider: 'RajAudioBox Speech Transcription',
      maxFileSizeMB: 20,
      supportedFormats: ['MP3', 'WAV', 'OGG', 'WebM', 'M4A', 'AAC', 'FLAC'],
    });
  });

  // Server-side Audio Transcription route using @google/genai (gemini-3.5-transcribe)
  app.post('/api/transcribe', (req, res) => {
    upload.single('audio')(req, res, async (uploadErr) => {
      if (uploadErr) {
        if (uploadErr instanceof multer.MulterError && uploadErr.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            error: 'Audio file exceeds the 20 MB maximum limit for transcription.',
          });
        }
        return res.status(400).json({
          error: uploadErr.message || 'Invalid audio upload.',
        });
      }

      const file = req.file;
      if (!file || !file.buffer || file.buffer.length === 0) {
        return res.status(400).json({
          error: 'Please upload a valid audio file to transcribe.',
        });
      }

      const mimeType = normalizeMimeType(file.mimetype, file.originalname);
      if (!mimeType) {
        return res.status(415).json({
          error:
            'Unsupported audio format. Supported formats: MP3, WAV, OGG, WebM, M4A, AAC, and FLAC.',
        });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            'File transcription is temporarily unavailable on this server. You can use Live Microphone Dictation mode in your browser right now.',
        });
      }

      const language =
        typeof req.body?.language === 'string' ? req.body.language.trim().slice(0, 60) : 'auto';
      const includeTimestamps = req.body?.includeTimestamps === 'true';

      const instructionParts = [
        'Transcribe the spoken words in this audio accurately and faithfully.',
        language && language !== 'auto'
          ? `The primary spoken language is ${language}.`
          : 'Auto-detect the spoken language and transcribe in that language.',
        includeTimestamps
          ? 'Include clean paragraph timestamps in [MM:SS] format at natural speech segments.'
          : 'Return clean, well-punctuated plain text paragraphs without extra commentary.',
        'If there is no intelligible speech in the audio, clearly state: "[No intelligible speech detected in this audio file.]"',
      ];

      try {
        const base64Audio = file.buffer.toString('base64');
        const response = await ai.models.generateContent({
          model: 'gemini-3.5-transcribe',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: base64Audio,
                },
              },
              {
                text: instructionParts.join(' '),
              },
            ],
          },
        });

        const transcript = (response.text ?? '').trim();
        if (!transcript) {
          return res.status(422).json({
            error: 'Transcription returned empty text. Please verify the audio contains audible speech.',
          });
        }

        return res.json({
          transcript,
          mimeType,
          fileSizeBytes: file.size,
          provider: 'RajAudioBox Speech Transcription',
        });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Transcription request failed.';
        const status =
          message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
            ? 429
            : message.includes('403') || message.includes('API_KEY_INVALID')
            ? 502
            : 500;
        return res.status(status).json({
          error:
            status === 429
              ? 'Transcription service is temporarily busy. Please try again in a moment.'
              : status === 502
              ? 'Transcription service credentials could not be verified on the server.'
              : 'Unable to transcribe this audio file right now. Please try again or try a different format.',
        });
      }
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RajAudioBox server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
