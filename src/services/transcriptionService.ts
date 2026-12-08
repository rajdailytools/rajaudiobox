export interface TranscriptionStatus {
  available: boolean;
  provider: string;
  maxFileSizeMB: number;
  supportedFormats: string[];
}

export interface TranscriptionResult {
  transcript: string;
  mimeType: string;
  fileSizeBytes: number;
  provider: string;
}

export async function fetchTranscriptionStatus(): Promise<TranscriptionStatus> {
  try {
    const res = await fetch('/api/transcribe/status');
    if (!res.ok) {
      throw new Error('Status check unavailable');
    }
    return (await res.json()) as TranscriptionStatus;
  } catch {
    return {
      available: false,
      provider: 'Server Transcription API (unavailable in static-only preview)',
      maxFileSizeMB: 20,
      supportedFormats: ['MP3', 'WAV', 'OGG', 'WebM', 'M4A', 'AAC', 'FLAC'],
    };
  }
}

export async function transcribeAudioFile(
  file: File,
  options: { language: string; includeTimestamps: boolean }
): Promise<TranscriptionResult> {
  const formData = new FormData();
  formData.append('audio', file);
  formData.append('language', options.language);
  formData.append('includeTimestamps', String(options.includeTimestamps));

  const res = await fetch('/api/transcribe', {
    method: 'POST',
    body: formData,
  });

  const payload = (await res.json().catch(() => ({}))) as {
    transcript?: string;
    mimeType?: string;
    fileSizeBytes?: number;
    provider?: string;
    error?: string;
  };

  if (!res.ok) {
    throw new Error(
      payload.error ||
        `Transcription request failed (HTTP ${res.status}). Check that the server API is running and configured.`
    );
  }

  if (!payload.transcript) {
    throw new Error('No transcript was returned by the transcription service.');
  }

  return {
    transcript: payload.transcript,
    mimeType: payload.mimeType || file.type || 'audio/mpeg',
    fileSizeBytes: payload.fileSizeBytes || file.size,
    provider: payload.provider || 'RajAudioBox Speech Transcription',
  };
}
