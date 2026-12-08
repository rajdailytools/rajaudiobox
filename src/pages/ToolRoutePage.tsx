import React, { Suspense, lazy } from 'react';
import { Loader2 } from 'lucide-react';
import { ToolPageLayout } from '../components/ToolPageLayout';
import { getToolBySlug } from '../data/tools';
import { NotFoundPage } from './NotFoundPage';

const TOOL_COMPONENTS: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  'audio-cutter': lazy(() =>
    import('../tools/AudioCutterTool').then((m) => ({ default: m.AudioCutterTool }))
  ),
  'audio-trimmer': lazy(() =>
    import('../tools/AudioTrimmerTool').then((m) => ({ default: m.AudioTrimmerTool }))
  ),
  'audio-merger': lazy(() =>
    import('../tools/AudioMergerTool').then((m) => ({ default: m.AudioMergerTool }))
  ),
  'audio-reverse-tool': lazy(() =>
    import('../tools/AudioReverseTool').then((m) => ({ default: m.AudioReverseTool }))
  ),
  'audio-converter': lazy(() =>
    import('../tools/AudioConverterTool').then((m) => ({ default: m.AudioConverterTool }))
  ),
  'mp3-converter': lazy(() =>
    import('../tools/Mp3ConverterTool').then((m) => ({ default: m.Mp3ConverterTool }))
  ),
  'wav-converter': lazy(() =>
    import('../tools/WavConverterTool').then((m) => ({ default: m.WavConverterTool }))
  ),
  'audio-compressor': lazy(() =>
    import('../tools/AudioCompressorTool').then((m) => ({ default: m.AudioCompressorTool }))
  ),
  'audio-speed-changer': lazy(() =>
    import('../tools/AudioSpeedChangerTool').then((m) => ({ default: m.AudioSpeedChangerTool }))
  ),
  'audio-volume-booster': lazy(() =>
    import('../tools/AudioVolumeBoosterTool').then((m) => ({ default: m.AudioVolumeBoosterTool }))
  ),
  'audio-volume-normalizer': lazy(() =>
    import('../tools/AudioVolumeNormalizerTool').then((m) => ({
      default: m.AudioVolumeNormalizerTool,
    }))
  ),
  'audio-pitch-changer': lazy(() =>
    import('../tools/AudioPitchChangerTool').then((m) => ({ default: m.AudioPitchChangerTool }))
  ),
  'audio-noise-reducer': lazy(() =>
    import('../tools/AudioNoiseReducerTool').then((m) => ({ default: m.AudioNoiseReducerTool }))
  ),
  'audio-recorder': lazy(() =>
    import('../tools/AudioRecorderTool').then((m) => ({ default: m.AudioRecorderTool }))
  ),
  'voice-recorder': lazy(() =>
    import('../tools/VoiceRecorderTool').then((m) => ({ default: m.VoiceRecorderTool }))
  ),
  'audio-to-text-converter': lazy(() =>
    import('../tools/AudioToTextTool').then((m) => ({ default: m.AudioToTextTool }))
  ),
  'audio-metadata-editor': lazy(() =>
    import('../tools/AudioMetadataEditorTool').then((m) => ({ default: m.AudioMetadataEditorTool }))
  ),
  'audio-waveform-generator': lazy(() =>
    import('../tools/AudioWaveformGeneratorTool').then((m) => ({
      default: m.AudioWaveformGeneratorTool,
    }))
  ),
};

interface ToolRoutePageProps {
  slug: string;
}

export const ToolRoutePage: React.FC<ToolRoutePageProps> = ({ slug }) => {
  const tool = getToolBySlug(slug);
  const Component = TOOL_COMPONENTS[slug];

  if (!tool || !Component) {
    return <NotFoundPage />;
  }

  return (
    <ToolPageLayout tool={tool}>
      <Suspense
        fallback={
          <div className="py-16 flex items-center justify-center gap-2.5 text-sm text-slate-500 dark:text-[#A5B4CC]">
            <Loader2 className="w-5 h-5 animate-spin text-[#7C3AED] dark:text-[#22D3EE]" />
            <span>Loading {tool.name} workspace...</span>
          </div>
        }
      >
        <Component />
      </Suspense>
    </ToolPageLayout>
  );
};
