import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Tag } from 'lucide-react';
import {
  AudioMetadata,
  EMPTY_METADATA,
  MetadataReadResult,
  readAudioMetadata,
  writeAudioMetadata,
} from '../audio/metadataEngine';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { formatBytes, sanitizeBaseName } from '../utils/format';

export const AudioMetadataEditorTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [readResult, setReadResult] = useState<MetadataReadResult | null>(null);
  const [form, setForm] = useState<AudioMetadata>({ ...EMPTY_METADATA });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exported, setExported] = useState<{ blob: Blob; filename: string } | null>(null);

  const handleFiles = async (files: File[]) => {
    setError(null);
    setExported(null);
    const f = files[0];
    if (!f) return;
    try {
      const parsed = await readAudioMetadata(f);
      setFile(f);
      setReadResult(parsed);
      setForm(parsed.metadata);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read audio metadata.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !readResult || !readResult.editable || readResult.format === 'unsupported') return;

    setError(null);
    setIsSaving(true);
    try {
      const updatedBlob = await writeAudioMetadata(file, readResult.format, form);
      const base = sanitizeBaseName(file.name, 'tagged-audio');
      const ext = readResult.format === 'mp3' ? 'mp3' : 'wav';
      setExported({
        blob: updatedBlob,
        filename: `${base}-tagged.${ext}`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to write updated metadata.');
    } finally {
      setIsSaving(false);
    }
  };

  const updateField = (key: keyof AudioMetadata, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setExported(null);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-[#A5B4CC]">
        <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
        <span>
          <strong>Supported Formats for Direct Tag Editing:</strong> <strong>MP3</strong> (ID3v2.3
          tags) and <strong>WAV</strong> (RIFF LIST INFO chunks) are read and written losslessly
          without re-encoding audio. Formats such as OGG, M4A, AAC, and FLAC use different container
          tag structures and cannot be edited directly here.
        </span>
      </div>

      {!file || !readResult ? (
        <AudioUploadZone
          onFilesSelected={handleFiles}
          accept=".mp3,.wav,audio/mpeg,audio/wav,audio/*"
          error={error}
          label="Drop an MP3 or WAV file to read and edit metadata tags"
          helperText="Supports lossless MP3 (ID3v2.3) and WAV (RIFF INFO) tag editing"
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">{file.name}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                {formatBytes(file.size)} · Detected Container:{' '}
                {readResult.format === 'unsupported' ? 'Unsupported for direct tag write' : readResult.format.toUpperCase()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setReadResult(null);
                setExported(null);
                setError(null);
              }}
              className="text-xs font-semibold text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] cursor-pointer"
            >
              Upload Different File
            </button>
          </div>

          <div
            className={`rounded-xl border px-4 py-3 flex items-start gap-3 text-xs sm:text-sm ${
              readResult.editable
                ? 'border-emerald-500/30 bg-emerald-500/10 text-slate-800 dark:text-emerald-200'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200'
            }`}
          >
            {readResult.editable ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            )}
            <span>{readResult.notes}</span>
          </div>

          {readResult.editable && (
            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                    Title
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="Track title"
                    className="w-full h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                    Artist
                  </label>
                  <input
                    type="text"
                    value={form.artist}
                    onChange={(e) => updateField('artist', e.target.value)}
                    placeholder="Artist or podcast host"
                    className="w-full h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                    Album
                  </label>
                  <input
                    type="text"
                    value={form.album}
                    onChange={(e) => updateField('album', e.target.value)}
                    placeholder="Album or series name"
                    className="w-full h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                      Year
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      value={form.year}
                      onChange={(e) => updateField('year', e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="2026"
                      className="w-full h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-sm text-slate-900 dark:text-[#F8FAFC]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                      Track #
                    </label>
                    <input
                      type="text"
                      maxLength={8}
                      value={form.track}
                      onChange={(e) => updateField('track', e.target.value)}
                      placeholder="1"
                      className="w-full h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-sm text-slate-900 dark:text-[#F8FAFC]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                    Genre
                  </label>
                  <input
                    type="text"
                    value={form.genre}
                    onChange={(e) => updateField('genre', e.target.value)}
                    placeholder="Podcast, Electronic, Acoustic..."
                    className="w-full h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                    Comment
                  </label>
                  <input
                    type="text"
                    value={form.comment}
                    onChange={(e) => updateField('comment', e.target.value)}
                    placeholder="Optional notes"
                    className="w-full h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
                  />
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-[#A5B4CC]">
                Note: Embedded album cover art and proprietary DAW markers are not modified by this
                text-tag editor.
              </p>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
              >
                <Tag className="w-4 h-4" />
                {isSaving
                  ? 'Writing Metadata...'
                  : `Save & Export ${readResult.format.toUpperCase()}`}
              </button>
            </form>
          )}

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          {exported && (
            <AudioResultCard
              blob={exported.blob}
              filename={exported.filename}
              formatLabel={`${readResult.format.toUpperCase()} · Updated Metadata`}
            />
          )}
        </>
      )}
    </div>
  );
};
