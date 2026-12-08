import { getExtension } from '../utils/format';

export interface AudioMetadata {
  title: string;
  artist: string;
  album: string;
  year: string;
  genre: string;
  track: string;
  comment: string;
}

export interface MetadataReadResult {
  format: 'mp3' | 'wav' | 'unsupported';
  editable: boolean;
  metadata: AudioMetadata;
  notes: string;
}

export const EMPTY_METADATA: AudioMetadata = {
  title: '',
  artist: '',
  album: '',
  year: '',
  genre: '',
  track: '',
  comment: '',
};

function decodeTextBytes(bytes: Uint8Array, encodingByte: number): string {
  try {
    if (encodingByte === 1 || encodingByte === 2) {
      // UTF-16
      const hasBom = bytes.length >= 2 && ((bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff));
      const label =
        encodingByte === 2 || (hasBom && bytes[0] === 0xfe && bytes[1] === 0xff)
          ? 'utf-16be'
          : 'utf-16le';
      const slice = hasBom ? bytes.subarray(2) : bytes;
      return new TextDecoder(label).decode(slice).replace(/\0+$/g, '').trim();
    }
    if (encodingByte === 3) {
      return new TextDecoder('utf-8').decode(bytes).replace(/\0+$/g, '').trim();
    }
    return new TextDecoder('iso-8859-1').decode(bytes).replace(/\0+$/g, '').trim();
  } catch {
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes).replace(/\0+$/g, '').trim();
  }
}

function readSynchsafe(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] & 0x7f) << 21) |
    ((bytes[offset + 1] & 0x7f) << 14) |
    ((bytes[offset + 2] & 0x7f) << 7) |
    (bytes[offset + 3] & 0x7f)
  );
}

function readUint32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) >>> 0) +
    (bytes[offset + 1] << 16) +
    (bytes[offset + 2] << 8) +
    bytes[offset + 3]
  );
}

/**
 * Parse existing ID3v2.3 / ID3v2.4 frames from an MP3 ArrayBuffer
 */
function parseMp3Id3v2(buffer: ArrayBuffer): { metadata: AudioMetadata; tagEndOffset: number } {
  const bytes = new Uint8Array(buffer);
  const meta: AudioMetadata = { ...EMPTY_METADATA };

  if (bytes.length < 10 || bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) {
    return { metadata: meta, tagEndOffset: 0 };
  }

  const versionMajor = bytes[3];
  const tagSize = readSynchsafe(bytes, 6);
  const tagEndOffset = Math.min(bytes.length, 10 + tagSize);

  let pos = 10;
  // Skip extended header if present
  if ((bytes[5] & 0x40) !== 0 && pos + 4 <= tagEndOffset) {
    const extSize = versionMajor === 4 ? readSynchsafe(bytes, pos) : readUint32BE(bytes, pos);
    pos += extSize + (versionMajor === 3 ? 4 : 0);
  }

  while (pos + 10 <= tagEndOffset) {
    if (bytes[pos] === 0) break; // Padding reached
    const frameId = String.fromCharCode(
      bytes[pos],
      bytes[pos + 1],
      bytes[pos + 2],
      bytes[pos + 3]
    );
    const frameSize =
      versionMajor === 4 ? readSynchsafe(bytes, pos + 4) : readUint32BE(bytes, pos + 4);
    if (frameSize <= 0 || pos + 10 + frameSize > tagEndOffset) break;

    const frameData = bytes.subarray(pos + 10, pos + 10 + frameSize);
    if (frameData.length >= 2) {
      const encoding = frameData[0];
      const payload = frameData.subarray(1);

      if (frameId === 'TIT2') meta.title = decodeTextBytes(payload, encoding);
      else if (frameId === 'TPE1') meta.artist = decodeTextBytes(payload, encoding);
      else if (frameId === 'TALB') meta.album = decodeTextBytes(payload, encoding);
      else if (frameId === 'TYER' || frameId === 'TDRC')
        meta.year = decodeTextBytes(payload, encoding).slice(0, 4);
      else if (frameId === 'TCON') meta.genre = decodeTextBytes(payload, encoding);
      else if (frameId === 'TRCK') meta.track = decodeTextBytes(payload, encoding);
      else if (frameId === 'COMM' && payload.length > 4) {
        // Skip 3-byte language + short description null terminator
        const afterLang = payload.subarray(3);
        const nullIdx = afterLang.indexOf(0);
        const commentBytes = nullIdx >= 0 ? afterLang.subarray(nullIdx + 1) : afterLang;
        meta.comment = decodeTextBytes(commentBytes, encoding);
      }
    }
    pos += 10 + frameSize;
  }

  return { metadata: meta, tagEndOffset };
}

/**
 * Parse RIFF LIST INFO chunks from a WAV ArrayBuffer
 */
function parseWavInfo(buffer: ArrayBuffer): AudioMetadata {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const meta: AudioMetadata = { ...EMPTY_METADATA };

  if (buffer.byteLength < 12) return meta;
  const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  const wave = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
  if (riff !== 'RIFF' || wave !== 'WAVE') return meta;

  let pos = 12;
  while (pos + 8 <= buffer.byteLength) {
    const chunkId = String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
    const chunkSize = view.getUint32(pos + 4, true);
    const dataStart = pos + 8;

    if (chunkId === 'LIST' && dataStart + 4 <= buffer.byteLength) {
      const listType = String.fromCharCode(
        bytes[dataStart],
        bytes[dataStart + 1],
        bytes[dataStart + 2],
        bytes[dataStart + 3]
      );
      if (listType === 'INFO') {
        let subPos = dataStart + 4;
        const listEnd = Math.min(buffer.byteLength, dataStart + chunkSize);
        while (subPos + 8 <= listEnd) {
          const subId = String.fromCharCode(
            bytes[subPos],
            bytes[subPos + 1],
            bytes[subPos + 2],
            bytes[subPos + 3]
          );
          const subSize = view.getUint32(subPos + 4, true);
          const textBytes = bytes.subarray(subPos + 8, Math.min(listEnd, subPos + 8 + subSize));
          const val = new TextDecoder('utf-8', { fatal: false })
            .decode(textBytes)
            .replace(/\0+$/g, '')
            .trim();

          if (subId === 'INAM') meta.title = val;
          else if (subId === 'IART') meta.artist = val;
          else if (subId === 'IPRD') meta.album = val;
          else if (subId === 'ICRD') meta.year = val;
          else if (subId === 'IGNR') meta.genre = val;
          else if (subId === 'IPRT' || subId === 'ITRK') meta.track = val;
          else if (subId === 'ICMT') meta.comment = val;

          subPos += 8 + subSize + (subSize % 2);
        }
      }
    }

    pos += 8 + chunkSize + (chunkSize % 2);
    if (chunkSize === 0) break;
  }

  return meta;
}

/**
 * Write updated RIFF LIST INFO metadata into a WAV file without modifying PCM audio data
 */
function writeWavInfo(buffer: ArrayBuffer, metadata: AudioMetadata): Blob {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // Copy all chunks except any existing LIST INFO chunk
  const keptChunks: Uint8Array[] = [];
  let pos = 12;
  while (pos + 8 <= buffer.byteLength) {
    const chunkId = String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
    const chunkSize = view.getUint32(pos + 4, true);
    const paddedChunkSize = 8 + chunkSize + (chunkSize % 2);
    const end = Math.min(buffer.byteLength, pos + paddedChunkSize);

    let isInfoList = false;
    if (chunkId === 'LIST' && pos + 12 <= buffer.byteLength) {
      const listType = String.fromCharCode(
        bytes[pos + 8],
        bytes[pos + 9],
        bytes[pos + 10],
        bytes[pos + 11]
      );
      if (listType === 'INFO') isInfoList = true;
    }

    if (!isInfoList) {
      keptChunks.push(bytes.subarray(pos, end));
    }

    pos += paddedChunkSize;
    if (chunkSize === 0) break;
  }

  // Build new LIST INFO sub-chunks
  const encoder = new TextEncoder();
  const fields: Array<[string, string]> = [
    ['INAM', metadata.title.trim()],
    ['IART', metadata.artist.trim()],
    ['IPRD', metadata.album.trim()],
    ['ICRD', metadata.year.trim()],
    ['IGNR', metadata.genre.trim()],
    ['ITRK', metadata.track.trim()],
    ['ICMT', metadata.comment.trim()],
  ];

  const subChunks: Uint8Array[] = [];
  for (const [id, value] of fields) {
    if (!value) continue;
    const strBytes = encoder.encode(`${value}\0`);
    const paddedLen = strBytes.length + (strBytes.length % 2);
    const sub = new Uint8Array(8 + paddedLen);
    for (let i = 0; i < 4; i++) sub[i] = id.charCodeAt(i);
    new DataView(sub.buffer).setUint32(4, strBytes.length, true);
    sub.set(strBytes, 8);
    subChunks.push(sub);
  }

  let infoListChunk: Uint8Array | null = null;
  if (subChunks.length > 0) {
    const infoBodyLen = 4 + subChunks.reduce((sum, c) => sum + c.byteLength, 0);
    infoListChunk = new Uint8Array(8 + infoBodyLen);
    infoListChunk.set(encoder.encode('LIST'), 0);
    new DataView(infoListChunk.buffer).setUint32(4, infoBodyLen, true);
    infoListChunk.set(encoder.encode('INFO'), 8);
    let offset = 12;
    for (const sc of subChunks) {
      infoListChunk.set(sc, offset);
      offset += sc.byteLength;
    }
  }

  const bodySize =
    4 +
    keptChunks.reduce((sum, c) => sum + c.byteLength, 0) +
    (infoListChunk ? infoListChunk.byteLength : 0);

  const out = new Uint8Array(8 + bodySize);
  out.set(encoder.encode('RIFF'), 0);
  new DataView(out.buffer).setUint32(4, bodySize, true);
  out.set(encoder.encode('WAVE'), 8);

  let writeOffset = 12;
  for (const chunk of keptChunks) {
    out.set(chunk, writeOffset);
    writeOffset += chunk.byteLength;
  }
  if (infoListChunk) {
    out.set(infoListChunk, writeOffset);
  }

  return new Blob([out], { type: 'audio/wav' });
}

/**
 * Read metadata from uploaded audio file
 */
export async function readAudioMetadata(file: File): Promise<MetadataReadResult> {
  const ext = getExtension(file.name);
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  const isWavHeader =
    bytes.length >= 12 &&
    String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) === 'RIFF' &&
    String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]) === 'WAVE';

  const isMp3 =
    ext === 'mp3' ||
    file.type === 'audio/mpeg' ||
    file.type === 'audio/mp3' ||
    (bytes.length >= 3 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33);

  if (isWavHeader || ext === 'wav') {
    const metadata = parseWavInfo(buffer);
    return {
      format: 'wav',
      editable: true,
      metadata,
      notes:
        'WAV detected. Standard RIFF INFO metadata fields (Title, Artist, Album, Year, Genre, Track, Comment) are read and written directly without altering PCM audio quality.',
    };
  }

  if (isMp3) {
    const { metadata } = parseMp3Id3v2(buffer);
    return {
      format: 'mp3',
      editable: true,
      metadata,
      notes:
        'MP3 detected. Standard ID3v2.3 tags (Title, Artist, Album, Year, Genre, Track, Comment) are read and written cleanly without re-encoding audio frames.',
    };
  }

  return {
    format: 'unsupported',
    editable: false,
    metadata: { ...EMPTY_METADATA },
    notes: `Format "${ext ? `.${ext}` : file.type || 'unknown'}" is not supported for direct lossless metadata editing in the browser. Only MP3 (ID3v2.3) and WAV (RIFF INFO) tags can be edited without re-encoding. Convert to MP3 or WAV first if you need editable tags.`,
  };
}

/**
 * Export file with updated metadata (MP3 ID3v2.3 via browser-id3-writer or WAV RIFF INFO)
 */
export async function writeAudioMetadata(
  file: File,
  format: 'mp3' | 'wav',
  metadata: AudioMetadata
): Promise<Blob> {
  const rawBuffer = await file.arrayBuffer();

  if (format === 'wav') {
    return writeWavInfo(rawBuffer, metadata);
  }

  // Strip any pre-existing ID3v2 header so browser-id3-writer writes a clean, non-duplicated ID3v2.3 block
  const { tagEndOffset } = parseMp3Id3v2(rawBuffer);
  const cleanAudioBuffer = tagEndOffset > 0 ? rawBuffer.slice(tagEndOffset) : rawBuffer;

  const id3Mod = (await import('browser-id3-writer')) as unknown as {
    ID3Writer?: new (buffer: ArrayBuffer) => {
      setFrame: (name: string, value: unknown) => unknown;
      addTag: () => ArrayBuffer;
      getBlob: () => Blob;
    };
    default?: new (buffer: ArrayBuffer) => {
      setFrame: (name: string, value: unknown) => unknown;
      addTag: () => ArrayBuffer;
      getBlob: () => Blob;
    };
  };

  const ID3WriterCtor = id3Mod.ID3Writer ?? id3Mod.default;
  if (!ID3WriterCtor) {
    throw new Error('ID3 metadata writer module failed to load.');
  }

  const writer = new ID3WriterCtor(cleanAudioBuffer);
  if (metadata.title.trim()) writer.setFrame('TIT2', metadata.title.trim());
  if (metadata.artist.trim()) writer.setFrame('TPE1', [metadata.artist.trim()]);
  if (metadata.album.trim()) writer.setFrame('TALB', metadata.album.trim());
  if (metadata.year.trim()) {
    const parsedYear = Number.parseInt(metadata.year.trim(), 10);
    if (!Number.isNaN(parsedYear) && parsedYear > 0) {
      writer.setFrame('TYER', parsedYear);
    }
  }
  if (metadata.genre.trim()) writer.setFrame('TCON', [metadata.genre.trim()]);
  if (metadata.track.trim()) writer.setFrame('TRCK', metadata.track.trim());
  if (metadata.comment.trim()) {
    writer.setFrame('COMM', {
      description: 'Comment',
      text: metadata.comment.trim(),
      language: 'eng',
    });
  }

  writer.addTag();
  return writer.getBlob();
}
