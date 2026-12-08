export type ToolCategoryId =
  | 'editing'
  | 'conversion'
  | 'enhancement'
  | 'recording'
  | 'analysis'
  | 'transcription';

export interface ToolCategory {
  id: ToolCategoryId;
  name: string;
  shortName: string;
  description: string;
  icon: string;
}

export interface ToolFAQ {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: string;
  path: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  category: ToolCategoryId;
  icon: string;
  popular?: boolean;
  keywords: string[];
  seoTitle: string;
  seoDescription: string;
  howToUse: string[];
  practicalExample: {
    title: string;
    scenario: string;
    result: string;
  };
  features: string[];
  faqs: ToolFAQ[];
  relatedSlugs: string[];
  privacyNotice: string;
  processingMode: 'local' | 'server-api';
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'editing',
    name: 'Audio Editing Tools',
    shortName: 'Audio Editing',
    description: 'Cut, trim, merge, and reverse audio tracks with visual waveform precision.',
    icon: 'scissors',
  },
  {
    id: 'conversion',
    name: 'Audio Conversion Tools',
    shortName: 'Audio Conversion',
    description: 'Convert between MP3, WAV, and WebM formats or compress audio bitrate cleanly.',
    icon: 'repeat',
  },
  {
    id: 'enhancement',
    name: 'Audio Enhancement Tools',
    shortName: 'Audio Enhancement',
    description: 'Adjust playback speed, shift pitch, boost volume, normalize levels, and reduce noise.',
    icon: 'sliders',
  },
  {
    id: 'recording',
    name: 'Audio Recording Tools',
    shortName: 'Recording Tools',
    description: 'Capture microphone audio and voice memos straight from your browser with instant export.',
    icon: 'mic',
  },
  {
    id: 'analysis',
    name: 'Audio Analysis Tools',
    shortName: 'Audio Analysis',
    description: 'Inspect and edit ID3/RIFF metadata tags or generate custom high-resolution waveform images.',
    icon: 'waveform',
  },
  {
    id: 'transcription',
    name: 'Audio Transcription Tools',
    shortName: 'Transcription',
    description: 'Turn spoken audio recordings and live dictation into editable, downloadable text.',
    icon: 'file-text',
  },
];

export const AUDIO_TOOLS: ToolDefinition[] = [
  {
    slug: 'audio-cutter',
    path: '/tools/audio-cutter',
    name: 'Audio Cutter',
    shortDescription: 'Cut exact audio segments or remove unwanted sections with an interactive waveform.',
    longDescription:
      'Upload any browser-supported audio file, drag start and end markers across the waveform, preview the exact selection, and export the cut segment as WAV or MP3.',
    category: 'editing',
    icon: 'scissors',
    popular: true,
    keywords: ['cut', 'slice', 'clip', 'ringtone', 'mp3 cutter', 'crop audio', 'split'],
    seoTitle: 'Audio Cutter Online – Cut MP3 & WAV Audio Free | RajAudioBox',
    seoDescription:
      'Cut audio files online with an interactive waveform editor. Select exact start and end points, preview your cut, and download WAV or MP3 locally in your browser.',
    howToUse: [
      'Upload an MP3, WAV, OGG, M4A, FLAC, or WebM audio file from your device.',
      'Drag the start and end region handles on the waveform or enter exact timestamps.',
      'Choose whether to keep the selected region or remove the selected middle section.',
      'Click Preview Selection to verify your edit before processing.',
      'Select WAV or MP3 output format, click Cut Audio, and download your file.',
    ],
    practicalExample: {
      title: 'Creating a 25-second Podcast Hook',
      scenario:
        'You recorded a 12-minute interview and want to extract a compelling 25-second quote from 03:14.0 to 03:39.0 for social sharing.',
      result:
        'Using the waveform region handles and 0.3s fade controls, you isolate the quote cleanly and export a ready-to-share MP3 in seconds without opening heavy desktop software.',
    },
    features: [
      'Interactive Canvas waveform with click-and-drag region selection',
      'Supports both Keep Selection and Cut Out Middle modes',
      'Optional smooth fade-in and fade-out transitions',
      'Genuine WAV (16-bit PCM) and MP3 (CBR) export',
      '100% browser-side Web Audio API processing',
    ],
    faqs: [
      {
        question: 'Does the Audio Cutter upload my audio to a server?',
        answer:
          'No. Decoding, waveform rendering, slicing, and encoding happen completely inside your browser memory using the Web Audio API.',
      },
      {
        question: 'Can I remove a mistake from the middle of a recording?',
        answer:
          'Yes. Switch the cut mode from "Keep Selection" to "Remove Selection" to delete the highlighted middle span and join the surrounding audio seamlessly.',
      },
      {
        question: 'Which output formats can I download?',
        answer:
          'You can export your cut audio as uncompressed 16-bit WAV for lossless editing or encoded MP3 (128–320 kbps) for lightweight sharing.',
      },
    ],
    relatedSlugs: ['audio-trimmer', 'audio-merger', 'audio-reverse-tool', 'mp3-converter'],
    privacyNotice:
      'Your audio stays on your device. All decoding, cutting, and file encoding run locally in your browser with zero server uploads.',
    processingMode: 'local',
  },
  {
    slug: 'audio-trimmer',
    path: '/tools/audio-trimmer',
    name: 'Audio Trimmer',
    shortDescription: 'Trim silence or extra lead-in and lead-out from the start and end of your audio.',
    longDescription:
      'Clean up the beginning and ending of voiceovers, music tracks, and recordings using visual waveform trim markers, optional fade-in/out ramps, and instant preview.',
    category: 'editing',
    icon: 'crop',
    popular: true,
    keywords: ['trim', 'shorten', 'remove silence', 'intro', 'outro', 'crop start end'],
    seoTitle: 'Audio Trimmer Online – Trim Beginning & End of Audio | RajAudioBox',
    seoDescription:
      'Trim the start and end of audio tracks cleanly online. Preview trimmed audio on a visual waveform, add optional fades, and download WAV or MP3.',
    howToUse: [
      'Drop or choose an audio file from your computer or phone.',
      'Adjust the Trim From Start and Trim From End controls while watching the waveform.',
      'Optionally add a smooth fade-in or fade-out to avoid abrupt clicks.',
      'Click Preview Trimmed Audio to listen to the exact trimmed span.',
      'Click Trim & Export to generate and download your finished track.',
    ],
    practicalExample: {
      title: 'Cleaning Up a Voiceover Take',
      scenario:
        'A raw microphone take has 3.5 seconds of room noise at the start and 4.2 seconds of mouse clicks at the end.',
      result:
        'Trimming both ends removes the dead air cleanly while a 0.15s fade-in and fade-out ensures smooth playback when dropped into a video timeline.',
    },
    features: [
      'Dedicated start-trim and end-trim controls with live duration readout',
      'Visual dimmed trim zones overlaid on the audio waveform',
      'Optional fade-in and fade-out ramps to prevent edge clicks',
      'Instant in-browser preview of only the trimmed audio',
      'Exports genuinely sliced WAV or MP3 audio files',
    ],
    faqs: [
      {
        question: 'How is Audio Trimmer different from Audio Cutter?',
        answer:
          'Audio Trimmer focuses specifically on shaving excess audio from the start and end of a track with quick trim-amount sliders and fade controls, whereas Audio Cutter also lets you excise middle segments.',
      },
      {
        question: 'Will trimming lower my audio quality?',
        answer:
          'Exporting as WAV preserves uncompressed PCM audio without generation loss. Exporting as MP3 encodes at up to 320 kbps for transparent listening quality.',
      },
      {
        question: 'Can I trim long recordings?',
        answer:
          'Yes, files up to 120 MB and 30 minutes are supported directly in modern desktop and mobile browsers.',
      },
    ],
    relatedSlugs: ['audio-cutter', 'audio-volume-normalizer', 'audio-noise-reducer', 'wav-converter'],
    privacyNotice:
      'All audio trimming runs locally in your browser via Web Audio API. Files are never uploaded or stored externally.',
    processingMode: 'local',
  },
  {
    slug: 'audio-merger',
    path: '/tools/audio-merger',
    name: 'Audio Merger',
    shortDescription: 'Combine multiple audio clips sequentially with automatic sample-rate matching.',
    longDescription:
      'Upload multiple audio tracks, drag or reorder them in sequence, preview individual files, and merge them into one seamless WAV or MP3 file—even when files have different sample rates or channel layouts.',
    category: 'editing',
    icon: 'layers',
    popular: true,
    keywords: ['merge', 'join', 'combine', 'concatenate', 'stitch', 'audio joiner'],
    seoTitle: 'Audio Merger Online – Combine & Join Multiple Audio Files | RajAudioBox',
    seoDescription:
      'Merge multiple MP3, WAV, or OGG audio files into one continuous track online. Reorder clips, harmonize sample rates and stereo channels, and download for free.',
    howToUse: [
      'Upload two or more audio files using the file selector (you can add additional files anytime).',
      'Use the Up/Down buttons to arrange tracks in your preferred playback order, and preview individual clips.',
      'Review the output sample rate, channel layout (Stereo or Mono), and optional gap silence between clips.',
      'Click Merge Audio Files to resample mismatched tracks and join them sequentially.',
      'Preview the combined audio and download the merged WAV or MP3 file.',
    ],
    practicalExample: {
      title: 'Assembling a Podcast Intro, Episode, and Outro',
      scenario:
        'You have a 48 kHz stereo intro jingle, a 44.1 kHz mono voice interview, and a 48 kHz stereo outro.',
      result:
        'RajAudioBox automatically resamples the voice track to 48 kHz and balances it across stereo channels, stitching all three clips with a clean 0.5-second gap into a single broadcast-ready file.',
    },
    features: [
      'Sequential multi-file merging with easy track reordering and removal',
      'Automatic OfflineAudioContext resampling for mismatched sample rates (e.g., 44.1 kHz + 48 kHz)',
      'Clean mono-to-stereo and stereo-to-mono channel harmonization',
      'Optional silence gap insertion (0 to 5 seconds) between clips',
      'Per-track preview plus full merged track preview and download',
    ],
    faqs: [
      {
        question: 'What happens if my audio files have different sample rates or mono/stereo channels?',
        answer:
          'Audio Merger inspects every track and uses the Web Audio OfflineAudioContext resampler to convert mismatched clips to a unified target sample rate and channel count before joining them.',
      },
      {
        question: 'Is there a limit to how many files I can merge?',
        answer:
          'You can merge multiple tracks up to a combined duration of 30 minutes, bounded only by your device memory.',
      },
      {
        question: 'Can I mix different formats like MP3 and WAV together?',
        answer:
          'Yes. Because each file is decoded into raw PCM audio in your browser before merging, you can freely combine MP3, WAV, OGG, M4A, and WebM files.',
      },
    ],
    relatedSlugs: ['audio-cutter', 'audio-volume-normalizer', 'mp3-converter', 'wav-converter'],
    privacyNotice:
      'All audio files are decoded, resampled, and merged entirely inside your browser. Nothing is transmitted to external servers.',
    processingMode: 'local',
  },
  {
    slug: 'audio-reverse-tool',
    path: '/tools/audio-reverse-tool',
    name: 'Audio Reverse Tool',
    shortDescription: 'Flip audio samples backwards for creative sound design, transitions, and effects.',
    longDescription:
      'Upload any audio clip to invert its sample timeline across all channels. Compare the original and reversed waveform, audition the backwards playback, and download as WAV or MP3.',
    category: 'editing',
    icon: 'rotate-ccw',
    keywords: ['reverse', 'backwards', 'invert audio', 'sound effect', 'reverse mp3'],
    seoTitle: 'Audio Reverse Tool Online – Play & Export Audio Backwards | RajAudioBox',
    seoDescription:
      'Reverse audio files online directly in your browser. Flip MP3, WAV, or OGG samples backwards, preview immediately, and download the reversed track.',
    howToUse: [
      'Upload the audio file you want to reverse.',
      'Choose your desired output format (WAV or MP3).',
      'Click Reverse Audio to flip every sample across all audio channels.',
      'Listen to the reversed preview and compare the mirrored waveform.',
      'Download the reversed audio file or click Reset to try another clip.',
    ],
    practicalExample: {
      title: 'Creating a Reverse Cymbal Swell Transition',
      scenario:
        'You have a standard 3-second cymbal crash sample and want a rising swoosh transition for a video or song intro.',
      result:
        'Reversing the cymbal sample turns the decay tail into a smooth rising swell that builds directly into a crisp hit.',
    },
    features: [
      'Exact sample-by-sample reversal across mono and stereo channels',
      'Before-and-after waveform comparison',
      'Instant side-by-side playback of original and reversed audio',
      'Export as lossless WAV or compressed MP3',
      'Fast local Web Audio processing with one-click reset',
    ],
    faqs: [
      {
        question: 'Does reversing audio change its pitch or speed?',
        answer:
          'No. Sample reversal preserves the exact original sample rate, duration, and pitch—only the chronological order of samples is inverted.',
      },
      {
        question: 'Does it preserve stereo channels?',
        answer:
          'Yes. Left and right channels are each reversed independently so your stereo field remains intact.',
      },
    ],
    relatedSlugs: ['audio-cutter', 'audio-speed-changer', 'audio-pitch-changer', 'audio-waveform-generator'],
    privacyNotice:
      'Audio reversal happens completely locally in your browser without uploading your files.',
    processingMode: 'local',
  },
  {
    slug: 'audio-converter',
    path: '/tools/audio-converter',
    name: 'Audio Converter',
    shortDescription: 'Convert audio files between genuinely encoded WAV, MP3, and WebM/Opus formats.',
    longDescription:
      'Inspect your input file format, sample rate, channels, and size, then genuinely transcode audio into MP3 (CBR), uncompressed PCM WAV (16/24-bit), or WebM/Opus where supported by your browser.',
    category: 'conversion',
    icon: 'repeat',
    popular: true,
    keywords: ['convert', 'transcode', 'format', 'mp3', 'wav', 'webm', 'audio format'],
    seoTitle: 'Audio Converter Online – Convert Audio to MP3, WAV & WebM | RajAudioBox',
    seoDescription:
      'Convert audio files online to MP3, WAV, or WebM/Opus directly in your browser. Real client-side encoding with bitrate, sample rate, and channel controls.',
    howToUse: [
      'Upload any browser-decodable audio file (MP3, WAV, OGG, M4A, AAC, FLAC, or WebM).',
      'Review detected input format, duration, sample rate, channels, and original file size.',
      'Select your target output format (MP3, WAV, or WebM/Opus if supported by your browser).',
      'Adjust bitrate (for MP3/WebM) or bit depth & sample rate (for WAV).',
      'Click Convert Audio, preview the transcoded result, and download.',
    ],
    practicalExample: {
      title: 'Converting a Phone Voice Memo (.M4A) to Universal MP3',
      scenario:
        'You exported an M4A voice recording from a phone that an older presentation tool refuses to import.',
      result:
        'Uploading the M4A file and converting to 192 kbps MP3 produces a genuine MPEG Layer-3 file compatible with virtually every device and web platform.',
    },
    features: [
      'Genuine re-encoding—never a fake file extension rename',
      'MP3 encoding via LameJS (64–320 kbps), 16/24-bit PCM WAV, and browser-checked WebM/Opus',
      'Displays detailed input metadata: format, sample rate, channels, duration, and byte size',
      'Live progress indicator during encoding',
      'Built-in audio player to verify output before downloading',
    ],
    faqs: [
      {
        question: 'Why are only MP3, WAV, and WebM/Opus offered as output formats?',
        answer:
          'RajAudioBox only lists output formats that are genuinely encoded inside your browser with verified encoders. We never fake conversions by renaming extensions.',
      },
      {
        question: 'Which input formats can I upload?',
        answer:
          'Any format your browser natively decodes—typically MP3, WAV, OGG, M4A/AAC, WebM, and FLAC on modern Chrome, Edge, Firefox, and Safari.',
      },
      {
        question: 'Why does WebM/Opus conversion take longer than WAV or MP3?',
        answer:
          'WebM/Opus uses your browser MediaRecorder stream, which captures at real-time playback duration. WAV and MP3 encode offline much faster than real time.',
      },
    ],
    relatedSlugs: ['mp3-converter', 'wav-converter', 'audio-compressor', 'audio-metadata-editor'],
    privacyNotice:
      'Audio decoding and format encoding run locally in your browser. Files never leave your computer.',
    processingMode: 'local',
  },
  {
    slug: 'mp3-converter',
    path: '/tools/mp3-converter',
    name: 'MP3 Converter',
    shortDescription: 'Convert WAV, M4A, OGG, FLAC, and WebM recordings into crisp MP3 files.',
    longDescription:
      'Dedicated browser MP3 encoder powered by LameJS. Choose your exact CBR bitrate from 64 to 320 kbps, preserve stereo or downmix to mono, monitor real encoding progress, and download.',
    category: 'conversion',
    icon: 'file-audio',
    popular: true,
    keywords: ['mp3', 'wav to mp3', 'm4a to mp3', 'ogg to mp3', 'flac to mp3', 'bitrate'],
    seoTitle: 'MP3 Converter Online – Convert WAV, M4A & OGG to MP3 | RajAudioBox',
    seoDescription:
      'Convert WAV, M4A, OGG, WebM, and FLAC audio to MP3 online with selectable bitrates from 64 to 320 kbps. Fast, private in-browser MP3 encoding.',
    howToUse: [
      'Upload a WAV, M4A, OGG, FLAC, WebM, or existing MP3 file.',
      'Select your target MP3 bitrate (128 kbps for speech, 192–320 kbps for music).',
      'Choose channel mode (Keep Original, Stereo, or Mono).',
      'Click Convert to MP3 and watch the live encoding progress bar.',
      'Preview the encoded MP3 file and click Download MP3.',
    ],
    practicalExample: {
      title: 'Turning a 45 MB Uncompressed WAV Master into a Shareable MP3',
      scenario:
        'Your 4-minute WAV track is 45 MB—too large to email to collaborators or upload to a quick demo portal.',
      result:
        'Encoding to 256 kbps MP3 shrinks the file to roughly 7.5 MB while retaining clear stereo imaging and high-frequency detail.',
    },
    features: [
      'Genuine MPEG-1 Layer-3 (MP3) encoding in the browser',
      'Selectable bitrates: 64, 96, 128, 192, 256, and 320 kbps',
      'Optional Mono downmix to cut file sizes further for spoken word',
      'Real-time chunked encoding progress without freezing the page',
      'Instant side-by-side size comparison and audio preview',
    ],
    faqs: [
      {
        question: 'Which MP3 bitrate should I pick?',
        answer:
          'Use 64–128 kbps for speech and podcasts, 192 kbps for balanced everyday music, and 256–320 kbps for near-transparent high-fidelity music.',
      },
      {
        question: 'Is this a real MP3 file?',
        answer:
          'Yes. The audio is decoded to PCM samples and genuinely encoded into MPEG Layer-3 frames using LameJS.',
      },
    ],
    relatedSlugs: ['wav-converter', 'audio-converter', 'audio-compressor', 'audio-metadata-editor'],
    privacyNotice:
      'MP3 encoding is performed 100% client-side in your browser using LameJS. No audio is uploaded.',
    processingMode: 'local',
  },
  {
    slug: 'wav-converter',
    path: '/tools/wav-converter',
    name: 'WAV Converter',
    shortDescription: 'Convert audio into uncompressed 16-bit or 24-bit PCM WAV with custom sample rates.',
    longDescription:
      'Generate broadcast- and DAW-ready PCM WAV files directly in your browser. Choose sample rate (16 kHz to 48 kHz), bit depth (16-bit or 24-bit), and Mono or Stereo channel layout.',
    category: 'conversion',
    icon: 'disc',
    keywords: ['wav', 'mp3 to wav', 'pcm', 'uncompressed', '48khz', '44.1khz', '24-bit'],
    seoTitle: 'WAV Converter Online – Convert Audio to 16/24-Bit PCM WAV | RajAudioBox',
    seoDescription:
      'Convert MP3, OGG, M4A, WebM, or FLAC to uncompressed PCM WAV online. Choose 16-bit or 24-bit depth, sample rate up to 48 kHz, and mono or stereo.',
    howToUse: [
      'Upload an audio file you want to convert to uncompressed WAV.',
      'Select your target sample rate (16 kHz, 22.05 kHz, 44.1 kHz, or 48 kHz).',
      'Select bit depth (16-bit CD standard or 24-bit studio PCM) and channel mode (Stereo or Mono).',
      'Click Convert to WAV to resample and write the RIFF PCM container.',
      'Preview your WAV file and download it immediately.',
    ],
    practicalExample: {
      title: 'Preparing a 48 kHz / 16-Bit WAV for Video Editing',
      scenario:
        'Your video editor requires 48 kHz uncompressed WAV audio to stay frame-locked with 24/30 fps video footage, but your music bed is a 44.1 kHz MP3.',
      result:
        'Selecting 48,000 Hz, 16-bit, Stereo resamples the audio cleanly and outputs a standard RIFF WAV file ready for timeline import.',
    },
    features: [
      'Genuine uncompressed RIFF/WAVE Linear PCM encoding',
      'Selectable sample rates: 16,000 Hz, 22,050 Hz, 44,100 Hz, and 48,000 Hz',
      'Supports both 16-bit and 24-bit PCM bit depths',
      'Mono or Stereo channel output conversion',
      'Instant local browser conversion with zero upload wait',
    ],
    faqs: [
      {
        question: 'Why is the output WAV file larger than my original MP3?',
        answer:
          'WAV stores uncompressed PCM audio samples rather than lossy compressed frames, so a 1-minute 44.1 kHz 16-bit stereo WAV takes roughly 10.6 MB regardless of the original MP3 size.',
      },
      {
        question: 'Does converting MP3 to WAV restore lost audio frequencies?',
        answer:
          'No—converting a lossy file to WAV prevents further compression artifacts during editing and guarantees DAW compatibility, but it cannot recreate data already discarded during MP3 compression.',
      },
    ],
    relatedSlugs: ['mp3-converter', 'audio-converter', 'audio-cutter', 'audio-merger'],
    privacyNotice:
      'All resampling and WAV PCM encoding occur locally in your browser without server transfers.',
    processingMode: 'local',
  },
  {
    slug: 'audio-compressor',
    path: '/tools/audio-compressor',
    name: 'Audio Compressor',
    shortDescription: 'Reduce audio file size by re-encoding to optimized MP3 bitrates with size metrics.',
    longDescription:
      'Shrink large WAV, FLAC, or high-bitrate MP3 files by re-encoding into space-efficient lossy MP3 with selectable bitrate, optional mono downmix, and sample-rate reduction—showing exact before/after byte savings.',
    category: 'conversion',
    icon: 'minimize-2',
    popular: true,
    keywords: ['compress', 'reduce size', 'shrink audio', 'smaller mp3', 'file size'],
    seoTitle: 'Audio Compressor Online – Reduce Audio File Size Free | RajAudioBox',
    seoDescription:
      'Compress large audio files online by converting to optimized MP3 bitrates. View exact original size, compressed size, and percentage reduction before downloading.',
    howToUse: [
      'Upload a large WAV, FLAC, M4A, or high-bitrate MP3 audio file.',
      'Choose a compression preset (Voice Compact 48 kbps, Balanced 96 kbps, Standard 128 kbps) or pick a custom bitrate.',
      'Optionally enable Mono downmix or 22.05 kHz sample rate for maximum voice compression.',
      'Click Compress Audio to re-encode into compact MP3.',
      'Compare original vs compressed size and reduction percentage, preview the audio, and download.',
    ],
    practicalExample: {
      title: 'Shrinking a 32 MB WAV Lecture Recording for Email',
      scenario:
        'A 3-minute uncompressed stereo WAV lecture is 32 MB and blocked by a 10 MB email attachment limit.',
      result:
        'Compressing to 64 kbps Mono MP3 converts the lossless WAV into a lossy MP3 at ~1.4 MB—a 95% reduction while keeping speech clear and intelligible.',
    },
    features: [
      'Genuine lossy MP3 re-encoding with selectable 32–160 kbps bitrates',
      'Transparent explanation when compressing lossless WAV/FLAC into lossy MP3',
      'Optional Mono downmix and sample-rate optimization for speech files',
      'Clear Original Size, Compressed Size, and % Size Reduction metrics',
      'Preview audio quality immediately before downloading',
    ],
    faqs: [
      {
        question: 'How does compressing a WAV file make it so much smaller?',
        answer:
          'WAV files store uncompressed PCM audio. Audio Compressor reduces file size by converting your audio into lossy MP3 at a lower bitrate, trading minimal perceptual detail for dramatic file size savings.',
      },
      {
        question: 'Why did my already-small MP3 not get smaller?',
        answer:
          'If your input is already a 64 kbps MP3 and you select 128 kbps output, re-encoding at a higher bitrate will actually increase the file size. Choose a target bitrate lower than the source bitrate to shrink an existing MP3.',
      },
    ],
    relatedSlugs: ['mp3-converter', 'audio-converter', 'audio-trimmer', 'audio-volume-normalizer'],
    privacyNotice:
      'Compression and MP3 encoding run entirely inside your browser. Your files are never uploaded.',
    processingMode: 'local',
  },
  {
    slug: 'audio-speed-changer',
    path: '/tools/audio-speed-changer',
    name: 'Audio Speed Changer',
    shortDescription: 'Speed up or slow down audio with genuine DSP export—with or without pitch lock.',
    longDescription:
      'Change audio playback tempo from 0.25x to 3.0x using quick slow/fast presets. Choose WSOLA Pitch-Preserving time stretching or classic tape-style resampling, and export genuinely modified WAV or MP3 files.',
    category: 'enhancement',
    icon: 'gauge',
    popular: true,
    keywords: ['speed', 'tempo', 'faster', 'slower', 'slowed', 'sped up', 'time stretch'],
    seoTitle: 'Audio Speed Changer Online – Speed Up or Slow Down Audio | RajAudioBox',
    seoDescription:
      'Change audio speed online from 0.25x to 3.0x with genuine WSOLA pitch-preserving DSP or classic resampling. Preview and export real modified WAV or MP3 files.',
    howToUse: [
      'Upload the audio track whose tempo you want to change.',
      'Choose a quick preset (0.5x, 0.75x, 1.25x, 1.5x, 2.0x) or fine-tune with the speed slider.',
      'Select "Preserve Original Pitch (WSOLA)" for natural speech/music tempo changes, or "Classic Tape Mode" to shift speed and pitch together.',
      'Click Process Speed Change to render the modified audio buffer.',
      'Preview the exported audio and download as WAV or MP3.',
    ],
    practicalExample: {
      title: 'Slowing Down a Guitar Solo to 0.75x for Practice',
      scenario:
        'You want to learn a fast acoustic riff without lowering its musical key.',
      result:
        'Selecting 0.75x with Preserve Pitch enabled renders a genuinely slower audio file in the original key that you can download and play on any device.',
    },
    features: [
      'Exports genuinely time-stretched audio—never just an HTML playbackRate trick',
      'Pure-DSP WSOLA (Waveform Similarity Overlap-Add) preserves natural pitch',
      'Optional Classic Tape Resample mode for slowed+pitched or sped-up effects',
      'Quick slow and fast presets (0.5x to 2.0x) plus 0.25x–3.0x fine slider',
      'Shows exact original vs new duration before and after export',
    ],
    faqs: [
      {
        question: 'Does the downloaded file actually play at the new speed in other players?',
        answer:
          'Yes. Unlike basic tools that only change browser playbackRate, RajAudioBox renders a brand-new AudioBuffer using WSOLA time-stretching or OfflineAudioContext resampling and encodes it into your downloaded WAV or MP3.',
      },
      {
        question: 'When should I turn Preserve Pitch off?',
        answer:
          'Turn Preserve Pitch off if you intentionally want the classic "slowed & pitched down" or "chipmunk/nightcore" tape effect where pitch rises or falls with speed.',
      },
    ],
    relatedSlugs: ['audio-pitch-changer', 'audio-reverse-tool', 'audio-cutter', 'mp3-converter'],
    privacyNotice:
      'All time-stretching DSP and audio encoding happen locally in your browser with zero uploads.',
    processingMode: 'local',
  },
  {
    slug: 'audio-volume-booster',
    path: '/tools/audio-volume-booster',
    name: 'Audio Volume Booster',
    shortDescription: 'Amplify quiet recordings up to +24 dB with built-in soft-clipping protection.',
    longDescription:
      'Increase or decrease audio gain with decibel and percentage readouts, inspect peak levels, engage the built-in tanh soft-clip limiter to prevent harsh digital distortion, and export WAV or MP3.',
    category: 'enhancement',
    icon: 'volume-2',
    popular: true,
    keywords: ['volume', 'booster', 'louder', 'gain', 'amplify', 'increase volume'],
    seoTitle: 'Audio Volume Booster Online – Make Audio Louder Safely | RajAudioBox',
    seoDescription:
      'Boost quiet audio recordings online up to +24 dB with built-in soft-clip limiter protection. Preview volume changes and download WAV or MP3 locally.',
    howToUse: [
      'Upload a quiet MP3, WAV, M4A, OGG, or WebM recording.',
      'Inspect the original peak level and RMS loudness readout.',
      'Adjust the Gain slider from -12 dB to +24 dB (or use quick presets like +6 dB / +12 dB).',
      'Keep Soft-Clip Limiter enabled to prevent harsh digital clipping on loud peaks.',
      'Click Apply Volume Boost, preview the boosted output, and download.',
    ],
    practicalExample: {
      title: 'Rescuing a Quiet Meeting Recording',
      scenario:
        'A laptop microphone recorded an important lecture at -18 dBFS peak, making it hard to hear on phone speakers.',
      result:
        'Applying +12 dB gain with the soft-clip limiter brings voices clearly forward while gently rounding occasional table-bump transients below -0.3 dBFS.',
    },
    features: [
      'Precise gain control from -12 dB (25%) up to +24 dB (1585%)',
      'Built-in tanh soft-clip limiter caps peaks smoothly at -0.3 dBFS',
      'Displays before-and-after Peak dBFS, RMS dBFS, and limited sample counts',
      'Real-time preview of processed audio before exporting',
      'Exports genuinely amplified WAV or MP3 files locally',
    ],
    faqs: [
      {
        question: 'How does the Soft-Clip Limiter prevent distortion?',
        answer:
          'When boosted samples approach 0 dBFS, hard digital clipping flattens the waveform and creates harsh crackling. Our soft-clip limiter applies a smooth hyperbolic tangent curve above -1.4 dBFS to keep peaks cleanly under -0.3 dBFS.',
      },
      {
        question: 'Should I use Volume Booster or Volume Normalizer?',
        answer:
          'Use Volume Booster when you want manual decibel gain control. Use Volume Normalizer when you want the tool to automatically calculate the exact gain needed to hit a target peak or RMS loudness.',
      },
    ],
    relatedSlugs: ['audio-volume-normalizer', 'audio-noise-reducer', 'audio-trimmer', 'mp3-converter'],
    privacyNotice:
      'Gain amplification and limiting are computed locally in your browser via Web Audio API.',
    processingMode: 'local',
  },
  {
    slug: 'audio-volume-normalizer',
    path: '/tools/audio-volume-normalizer',
    name: 'Audio Volume Normalizer',
    shortDescription: 'Analyze peak and RMS levels and automatically normalize audio to target dBFS.',
    longDescription:
      'Inspect your track peak amplitude and RMS loudness, then apply either transparent Peak Normalization or RMS Loudness Normalization with automatic peak limiting for consistent playback volume.',
    category: 'enhancement',
    icon: 'bar-chart-2',
    keywords: ['normalize', 'loudness', 'peak', 'rms', 'level', 'equalize volume'],
    seoTitle: 'Audio Volume Normalizer Online – Peak & RMS Normalization | RajAudioBox',
    seoDescription:
      'Normalize audio volume online using Peak Normalization or RMS Loudness Normalization. Analyze peak and RMS dBFS levels and export consistent WAV or MP3 files.',
    howToUse: [
      'Upload an audio file to automatically analyze its Peak dBFS and RMS loudness.',
      'Choose Peak Normalization (pure linear scaling to target peak) or RMS Loudness Normalization (targets perceived average volume with soft limiting).',
      'Select your target dBFS ceiling (e.g., -1.0 dBFS Peak or -16 dBFS RMS).',
      'Click Normalize Audio to calculate and apply the exact required gain.',
      'Review the Before vs After loudness table, preview, and download.',
    ],
    practicalExample: {
      title: 'Balancing Multiple Podcast Clips to Consistent Volume',
      scenario:
        'One guest recorded at -24 dBFS RMS while another recorded at -15 dBFS RMS, causing jarring volume jumps.',
      result:
        'Applying RMS Loudness Normalization targeting -16 dBFS aligns both recordings to a balanced, comfortable listening level without clipping.',
    },
    features: [
      'Automatic peak dBFS and RMS loudness measurement on upload',
      'Clearly labeled Peak Normalization vs RMS Loudness Normalization modes',
      'Displays exact gain adjustment applied (in dB) and after-processing metrics',
      'Automatic soft-clip ceiling protection during RMS loudness normalization',
      'Browser-local processing with WAV and MP3 download',
    ],
    faqs: [
      {
        question: 'What is the difference between Peak Normalization and RMS Loudness Normalization?',
        answer:
          'Peak Normalization scales the entire file uniformly so the single loudest sample reaches your target ceiling (e.g., -1.0 dBFS) without altering dynamic range. RMS Loudness Normalization scales based on average perceived energy (e.g., -16 dBFS) and engages a soft limiter to protect loud transients from clipping.',
      },
      {
        question: 'Is this EBU R128 LUFS normalization?',
        answer:
          'This tool implements Peak dBFS and RMS dBFS loudness normalization directly in the browser. While RMS closely tracks perceived volume for speech and music, it is an unweighted RMS calculation rather than K-weighted ITU-R BS.1770 LUFS.',
      },
    ],
    relatedSlugs: ['audio-volume-booster', 'audio-noise-reducer', 'audio-merger', 'wav-converter'],
    privacyNotice:
      'All loudness analysis and normalization happen privately inside your browser memory.',
    processingMode: 'local',
  },
  {
    slug: 'audio-pitch-changer',
    path: '/tools/audio-pitch-changer',
    name: 'Audio Pitch Changer',
    shortDescription: 'Shift musical key or vocal pitch from -12 to +12 semitones with real DSP export.',
    longDescription:
      'Transpose songs, backing tracks, or voice recordings up or down by semitones and cents. Uses genuine resampling paired with WSOLA tempo restoration so your downloaded file retains its new pitch.',
    category: 'enhancement',
    icon: 'music',
    keywords: ['pitch', 'transpose', 'key changer', 'semitones', 'vocal pitch', 'deep voice'],
    seoTitle: 'Audio Pitch Changer Online – Shift Key & Semitones Free | RajAudioBox',
    seoDescription:
      'Change audio pitch online from -12 to +12 semitones while keeping original tempo. Genuine browser DSP pitch shifting with WAV and MP3 export.',
    howToUse: [
      'Upload an audio file (music track, backing track, or vocal clip).',
      'Adjust the Semitone slider (-12 to +12) or pick quick interval presets (-5, -2, +2, +4, +7).',
      'Keep "Preserve Original Tempo" enabled to shift pitch without changing song length.',
      'Click Apply Pitch Shift to process the audio buffer.',
      'Preview the pitch-shifted audio and download as WAV or MP3.',
    ],
    practicalExample: {
      title: 'Transposing a Karaoke Backing Track Down 2 Semitones',
      scenario:
        'A song in D major sits just slightly too high for your vocal range.',
      result:
        'Shifting the track by -2 semitones with Preserve Tempo active transposes it cleanly to C major at the exact same BPM, ready to practice or perform.',
    },
    features: [
      'Full two-octave range (-12 to +12 semitones) plus fine 0.5-semitone steps',
      'Genuine DSP export combining resampling and WSOLA tempo restoration',
      'Optional Classic Resample mode if you prefer natural vinyl pitch+speed shift',
      'Quick musical interval presets for vocalists and musicians',
      'Exports processed WAV or MP3 files directly in your browser',
    ],
    faqs: [
      {
        question: 'Does the pitch change stay permanently in the downloaded file?',
        answer:
          'Yes. Audio Pitch Changer renders a brand-new processed AudioBuffer using OfflineAudioContext resampling and WSOLA time restoration, then encodes it into a real WAV or MP3 download.',
      },
      {
        question: 'How far can I shift pitch cleanly?',
        answer:
          'Small shifts of -4 to +4 semitones sound very natural for vocals and acoustic instruments. Larger shifts up to ±12 semitones work great for creative voice effects and sound design.',
      },
    ],
    relatedSlugs: ['audio-speed-changer', 'audio-reverse-tool', 'audio-volume-normalizer', 'mp3-converter'],
    privacyNotice:
      'Pitch shifting is calculated locally in your browser. Your audio files are never uploaded.',
    processingMode: 'local',
  },
  {
    slug: 'audio-noise-reducer',
    path: '/tools/audio-noise-reducer',
    name: 'Audio Noise Reducer',
    shortDescription: 'Attenuate background hiss, hum, and rumble using DSP filters and FFT spectral subtraction.',
    longDescription:
      'Reduce steady background noise using two transparent browser-side DSP stages: Biquad high-pass/low-pass frequency filtering plus STFT spectral subtraction estimated from your track’s quietest noise floor.',
    category: 'enhancement',
    icon: 'wand-2',
    keywords: ['noise reduction', 'denoise', 'remove hiss', 'background noise', 'hum', 'filter'],
    seoTitle: 'Audio Noise Reducer Online – DSP Filter & Spectral Denoise | RajAudioBox',
    seoDescription:
      'Reduce background hiss, AC hum, and low-frequency rumble online using local DSP high-pass/low-pass filters and FFT spectral subtraction. Preview before and after.',
    howToUse: [
      'Upload an audio recording containing steady background hiss, fan noise, or room hum.',
      'Adjust Spectral Reduction Strength (0–100%) to control how aggressively the quiet noise floor is attenuated.',
      'Set the High-Pass Filter (e.g., 80–120 Hz) to cut low-frequency mic rumble and air conditioning hum.',
      'Set the Low-Pass Filter (e.g., 10–14 kHz) to tame harsh upper-frequency static if needed.',
      'Click Reduce Noise, compare Original vs Processed audio side-by-side, and download.',
    ],
    practicalExample: {
      title: 'Cleaning Laptop Fan Noise from a Spoken Tutorial',
      scenario:
        'A screen-recording voiceover picked up constant low-frequency fan rumble and steady broadband mic hiss.',
      result:
        'Setting High-Pass to 100 Hz, Low-Pass to 12,000 Hz, and Spectral Reduction to 45% noticeably lowers the constant background floor while keeping the speaker intelligible.',
    },
    features: [
      'Honest, transparent DSP processing: Biquad High-Pass/Low-Pass + STFT Spectral Subtraction',
      'Automatic noise-floor profiling from the quietest 15% of audio frames',
      'Adjustable reduction strength (0–100%) and cutoff frequencies',
      'Side-by-side Original vs Processed audio preview players',
      'Runs 100% locally in your browser without cloud AI uploads',
    ],
    faqs: [
      {
        question: 'Does this tool use cloud AI voice isolation?',
        answer:
          'No—and we label this transparently. Audio Noise Reducer runs a genuine browser-side DSP pipeline combining Web Audio Biquad filtering (high-pass & low-pass) with FFT spectral subtraction. It works best on steady background noise like fan hum, static, and room hiss rather than sudden loud sounds like barking or sirens.',
      },
      {
        question: 'Why does very high reduction strength sometimes sound metallic?',
        answer:
          'Aggressive spectral subtraction (above 75%) can introduce subtle watery artifacts ("musical noise"). Start between 30% and 55% and compare Original vs Processed playback to find the cleanest balance.',
      },
    ],
    relatedSlugs: ['audio-volume-normalizer', 'audio-volume-booster', 'audio-trimmer', 'voice-recorder'],
    privacyNotice:
      'All DSP filtering and FFT spectral subtraction run strictly inside your browser with zero server uploads.',
    processingMode: 'local',
  },
  {
    slug: 'audio-recorder',
    path: '/tools/audio-recorder',
    name: 'Audio Recorder',
    shortDescription: 'Record microphone audio with live waveform monitor, pause/resume, and WAV/MP3 export.',
    longDescription:
      'Capture high-quality audio straight from your microphone using the browser MediaRecorder API. Includes live waveform monitoring, input device selection, pause/resume, playback preview, and direct WebM, WAV, or MP3 download.',
    category: 'recording',
    icon: 'mic',
    popular: true,
    keywords: ['record', 'microphone', 'audio recorder', 'capture audio', 'mic test', 'record mp3'],
    seoTitle: 'Online Audio Recorder – Record Mic Audio to WAV, MP3 & WebM | RajAudioBox',
    seoDescription:
      'Record audio directly from your microphone in your browser. Features live waveform visualization, pause and resume, duration timer, and WAV, MP3, or WebM download.',
    howToUse: [
      'Click Start Recording—your browser will only ask for microphone permission after you click.',
      'Watch the live waveform canvas and timer to confirm clean input levels.',
      'Use Pause and Resume anytime during your session (where supported by your browser).',
      'Click Stop Recording when finished to inspect and preview your audio.',
      'Download immediately in native WebM/Opus, or convert locally to WAV or MP3 with one click.',
    ],
    practicalExample: {
      title: 'Recording a Quick Podcast Segment on Any Computer',
      scenario:
        'You need to capture a 2-minute announcement using your USB microphone without installing recording software.',
      result:
        'You hit Start Recording, pause briefly to check your script, stop, preview the recording, and export a 192 kbps MP3 ready to publish.',
    },
    features: [
      'Microphone permission requested strictly after explicit user click',
      'Live real-time Web Audio AnalyserNode waveform visualizer',
      'Start, Pause, Resume, and Stop controls with tabular mm:ss.ms timer',
      'Optional microphone input device selector after permission is granted',
      'Export recorded audio as native WebM, uncompressed WAV, or MP3',
    ],
    faqs: [
      {
        question: 'Are my microphone recordings uploaded or saved on a server?',
        answer:
          'Never. Recordings live temporarily in your browser memory until you download them or clear/close the tab.',
      },
      {
        question: 'Why did microphone access fail?',
        answer:
          'Microphone capture requires a secure HTTPS context (or localhost) and explicit browser permission. If denied, click the lock/camera icon in your browser address bar to allow microphone access and retry.',
      },
    ],
    relatedSlugs: ['voice-recorder', 'audio-trimmer', 'audio-noise-reducer', 'audio-to-text-converter'],
    privacyNotice:
      'Microphone access is requested only when you click Start Recording. Recordings stay strictly in local browser memory and are never uploaded.',
    processingMode: 'local',
  },
  {
    slug: 'voice-recorder',
    path: '/tools/voice-recorder',
    name: 'Voice Recorder',
    shortDescription: 'Fast, streamlined voice memo recorder with live level meter, playback, and clear controls.',
    longDescription:
      'A clean, distraction-free online voice recorder built for notes, rehearsals, and spoken memos. Start, pause, resume, stop, audition your voice memo, download as WebM/WAV/MP3, or clear with one tap.',
    category: 'recording',
    icon: 'radio',
    keywords: ['voice recorder', 'voice memo', 'dictaphone', 'record voice', 'mic recorder'],
    seoTitle: 'Online Voice Recorder – Simple Free Microphone Voice Memo | RajAudioBox',
    seoDescription:
      'Record clear voice memos online with simple Start, Pause, Stop, Playback, Clear, and Download controls. Private browser-based MediaRecorder voice tool.',
    howToUse: [
      'Click Start Voice Recording to grant microphone permission and begin capturing.',
      'Speak clearly while monitoring the live voice level meter and elapsed timer.',
      'Use Pause/Resume if you need a break, or click Stop when done.',
      'Play back your voice memo right in the tool to check clarity.',
      'Download your recording (WebM, WAV, or MP3) or click Clear Recording to start fresh.',
    ],
    practicalExample: {
      title: 'Capturing Study Notes or Presentation Practice',
      scenario:
        'You want to rehearse a 3-minute speech on your phone or laptop and review your pacing immediately.',
      result:
        'Voice Recorder captures crisp speech with echo cancellation and noise suppression enabled, lets you listen back instantly, and lets you save or clear in one tap.',
    },
    features: [
      'Speech-optimized browser capture (echo cancellation & auto gain)',
      'Simple Start, Pause/Resume, Stop, and Clear Recording controls',
      'Large tabular recording timer and live voice activity level bar',
      'Graceful handling of browser microphone permission errors',
      'Instant playback and WebM, WAV, or MP3 download',
    ],
    faqs: [
      {
        question: 'Does Voice Recorder work on iPhone and Android?',
        answer:
          'Yes. Modern iOS Safari and Android Chrome support the MediaRecorder API. Audio is captured in the browser’s native supported format (WebM or MP4/AAC) and can also be exported as WAV or MP3.',
      },
      {
        question: 'What happens when I click Clear Recording?',
        answer:
          'Clearing immediately discards the temporary audio buffer and revokes its local object URL from browser memory.',
      },
    ],
    relatedSlugs: ['audio-recorder', 'audio-to-text-converter', 'audio-noise-reducer', 'audio-trimmer'],
    privacyNotice:
      'Voice recordings are captured locally via MediaRecorder only after you click Start and are never stored on any server.',
    processingMode: 'local',
  },
  {
    slug: 'audio-to-text-converter',
    path: '/tools/audio-to-text-converter',
    name: 'Audio to Text Converter',
    shortDescription: 'Transcribe uploaded audio files via secure speech recognition or live browser dictation.',
    longDescription:
      'Convert spoken MP3, WAV, OGG, M4A, WebM, or FLAC recordings into clean text using our secure speech-to-text transcription service, or switch to live browser microphone dictation using the Web Speech API.',
    category: 'transcription',
    icon: 'file-text',
    popular: true,
    keywords: ['transcribe', 'speech to text', 'audio to text', 'transcript', 'captions', 'dictation'],
    seoTitle: 'Audio to Text Converter – Online Speech Transcription | RajAudioBox',
    seoDescription:
      'Transcribe uploaded audio files into text with accurate multi-language speech recognition or live browser dictation. Copy or download clean .txt transcripts.',
    howToUse: [
      'Choose File Transcription (for uploaded audio files up to 20 MB) or Live Browser Dictation (microphone speech-to-text).',
      'In File Transcription mode, upload an MP3, WAV, OGG, M4A, WebM, AAC, or FLAC file.',
      'Select Auto-Detect or a target spoken language and optionally enable paragraph timestamps.',
      'Click Transcribe Audio to process your recording securely and wait for the written transcript.',
      'Review, edit, Copy Text, or Download the finished .txt transcript.',
    ],
    practicalExample: {
      title: 'Turning a 5-Minute Interview Clip into Show Notes',
      scenario:
        'You recorded a podcast guest answer in MP3 format and need an accurate written transcript to quote in an article.',
      result:
        'Uploading the MP3 with timestamps enabled produces punctuated text paragraphs you can copy directly into your CMS or download as a .txt file.',
    },
    features: [
      'Accurate uploaded audio file transcription across MP3, WAV, OGG, M4A, WebM, AAC, and FLAC',
      'Multi-language auto-detection plus manual hints (English, Hindi, Spanish, French, German, Japanese, etc.)',
      'Optional [MM:SS] paragraph timestamp formatting',
      'Built-in Live Browser Dictation mode via Web Speech API (Chrome/Edge/Safari)',
      'Word/character counter, one-click Copy Text, and Download .txt transcript',
    ],
    faqs: [
      {
        question: 'Is my audio sent to a server for transcription?',
        answer:
          'Yes—unlike our local-only editing tools, uploaded file transcription securely transmits your audio to our transcription endpoint, processes it in memory to generate text, and returns the transcript without permanently storing your recording.',
      },
      {
        question: 'What is the difference between File Transcription and Live Dictation?',
        answer:
          'File Transcription processes pre-recorded audio files up to 20 MB with automatic punctuation and optional paragraph timestamps. Live Dictation captures speech from your microphone in real time using your browser’s built-in SpeechRecognition engine.',
      },
      {
        question: 'Which languages are supported?',
        answer:
          'RajAudioBox speech transcription supports dozens of major world languages including English, Hindi, Spanish, French, German, Portuguese, Arabic, Japanese, Korean, and Mandarin with automatic language detection.',
      },
    ],
    relatedSlugs: ['voice-recorder', 'audio-recorder', 'audio-trimmer', 'audio-noise-reducer'],
    privacyNotice:
      'Transparency Notice: Uploaded file transcription sends audio securely to our speech-to-text endpoint solely to generate your transcript; files are processed in memory and not stored permanently. Live Dictation uses your browser’s built-in SpeechRecognition engine.',
    processingMode: 'server-api',
  },
  {
    slug: 'audio-metadata-editor',
    path: '/tools/audio-metadata-editor',
    name: 'Audio Metadata Editor',
    shortDescription: 'Read and edit Title, Artist, Album, Year, and Genre tags in MP3 and WAV files losslessly.',
    longDescription:
      'Inspect and update embedded audio tags without re-encoding or degrading sound quality. Supports reading and writing ID3v2.3 tags on MP3 files and RIFF LIST INFO chunks on WAV files right in your browser.',
    category: 'analysis',
    icon: 'tag',
    keywords: ['metadata', 'id3', 'tag editor', 'mp3 tags', 'artist', 'album', 'title'],
    seoTitle: 'Audio Metadata Editor Online – Edit MP3 ID3 & WAV Tags | RajAudioBox',
    seoDescription:
      'Edit MP3 ID3v2.3 and WAV RIFF metadata tags online for free. Update Title, Artist, Album, Year, Genre, Track, and Comment without re-encoding audio.',
    howToUse: [
      'Upload an MP3 or WAV audio file to inspect its embedded metadata tags.',
      'Review automatically parsed fields (Title, Artist, Album, Year, Genre, Track, Comment).',
      'Edit any metadata fields you want to update or fill in missing track details.',
      'Click Save & Export Updated File to write new ID3v2.3 (MP3) or RIFF INFO (WAV) headers.',
      'Download the updated audio file—audio frames remain 100% untouched.',
    ],
    practicalExample: {
      title: 'Tagging a Newly Exported Podcast Episode MP3',
      scenario:
        'Your raw podcast export shows up as "final_mix_v3.mp3" with blank artist and album fields in media players.',
      result:
        'Updating Title, Artist, Album, Year, and Genre writes standard ID3v2.3 frames directly into the MP3 header in under a second without re-compressing the audio.',
    },
    features: [
      'Lossless tag updates—audio frames are never re-encoded',
      'Genuine MP3 ID3v2.3 tag reading and writing via browser-id3-writer',
      'Genuine WAV RIFF LIST INFO chunk reading and writing',
      'Transparent format detection: clearly flags unsupported formats (e.g., OGG, M4A, FLAC) instead of faking edits',
      'Supports Title, Artist, Album, Year, Genre, Track Number, and Comment',
    ],
    faqs: [
      {
        question: 'Which formats and fields can be edited?',
        answer:
          'MP3 (ID3v2.3) and WAV (RIFF INFO) files support direct in-browser reading and lossless writing for Title, Artist, Album, Year, Genre, Track Number, and Comment. Formats such as M4A, OGG, and FLAC use different container atoms/Vorbis comments and are clearly marked as unsupported for direct tag writing here.',
      },
      {
        question: 'Does editing metadata re-compress my MP3?',
        answer:
          'No. Only the ID3v2 header block at the beginning of the file is updated; the underlying MPEG audio stream is preserved byte-for-byte.',
      },
    ],
    relatedSlugs: ['mp3-converter', 'wav-converter', 'audio-waveform-generator', 'audio-converter'],
    privacyNotice:
      'Metadata parsing and header writing happen locally inside your browser. Your audio files stay on your device.',
    processingMode: 'local',
  },
  {
    slug: 'audio-waveform-generator',
    path: '/tools/audio-waveform-generator',
    name: 'Audio Waveform Generator',
    shortDescription: 'Analyze audio amplitude and export custom high-resolution PNG waveform visuals.',
    longDescription:
      'Turn any audio clip into a sharp, customizable waveform graphic. Pick waveform colors, gradient accents, bar style, background color or transparent canvas, preview live, and export a high-resolution PNG.',
    category: 'analysis',
    icon: 'activity',
    popular: true,
    keywords: ['waveform', 'visualizer', 'png', 'sound wave image', 'amplitude', 'audio art'],
    seoTitle: 'Audio Waveform Generator Online – Export Waveform as PNG | RajAudioBox',
    seoDescription:
      'Generate custom audio waveform images online and export as high-resolution PNG. Customize waveform colors, gradient, transparent background, and bar density.',
    howToUse: [
      'Upload an MP3, WAV, OGG, M4A, FLAC, or WebM audio file.',
      'Inspect the automatically analyzed amplitude waveform and track duration.',
      'Choose a visual style (Mirrored Bars, Rounded Spectrum, or Smooth Line) and bar density.',
      'Customize primary waveform color, accent gradient color, and background color (or Transparent PNG).',
      'Choose your export resolution and click Export PNG to download your waveform graphic.',
    ],
    practicalExample: {
      title: 'Designing a Transparent Soundwave Graphic for Podcast Cover Art',
      scenario:
        'You want the exact visual soundwave of your show intro layered cleanly over a thumbnail design.',
      result:
        'Selecting Transparent Background, Purple-to-Cyan gradient, and 2400×800 resolution outputs a crisp PNG ready to drop into Figma, Photoshop, or Canva.',
    },
    features: [
      'Real Web Audio amplitude peak analysis across the entire audio timeline',
      'Customizable primary color, gradient end color, and background (solid or transparent)',
      'Multiple visual styles: Mirrored Bars, Classic Bars, and Smooth Wave',
      'Selectable high-resolution PNG export (1200×400, 1920×600, 2400×800)',
      'Displays exact audio duration, sample rate, and channel info',
    ],
    faqs: [
      {
        question: 'Can I export a waveform with a transparent background?',
        answer:
          'Yes. Toggle "Transparent Background" on to export a PNG with full alpha transparency so you can layer the waveform over videos, thumbnails, or posters.',
      },
      {
        question: 'Is the waveform generated from my actual audio amplitude?',
        answer:
          'Yes. The tool decodes every channel of your audio file with the Web Audio API and computes true peak amplitude envelopes across your chosen bar count.',
      },
    ],
    relatedSlugs: ['audio-cutter', 'audio-metadata-editor', 'audio-reverse-tool', 'audio-recorder'],
    privacyNotice:
      'Amplitude analysis and PNG canvas rendering run 100% locally in your browser without uploading your audio.',
    processingMode: 'local',
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return AUDIO_TOOLS.find((t) => t.slug === slug);
}

export function getCategoryById(id: ToolCategoryId): ToolCategory {
  return TOOL_CATEGORIES.find((c) => c.id === id) ?? TOOL_CATEGORIES[0];
}

export function searchTools(query: string, category?: ToolCategoryId | 'all'): ToolDefinition[] {
  const q = query.trim().toLowerCase();
  return AUDIO_TOOLS.filter((tool) => {
    if (category && category !== 'all' && tool.category !== category) {
      return false;
    }
    if (!q) return true;
    const catName = getCategoryById(tool.category).name.toLowerCase();
    return (
      tool.name.toLowerCase().includes(q) ||
      tool.shortDescription.toLowerCase().includes(q) ||
      catName.includes(q) ||
      tool.keywords.some((kw) => kw.toLowerCase().includes(q))
    );
  });
}
