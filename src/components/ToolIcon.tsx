import React from 'react';
import {
  Activity,
  BarChart2,
  Crop,
  Disc,
  FileAudio,
  FileText,
  Gauge,
  Layers,
  Mic,
  Minimize2,
  Music,
  Radio,
  Repeat,
  RotateCcw,
  Scissors,
  Sliders,
  Tag,
  Volume2,
  Wand2,
} from 'lucide-react';

interface ToolIconProps {
  name: string;
  className?: string;
}

export const ToolIcon: React.FC<ToolIconProps> = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'scissors':
      return <Scissors className={className} />;
    case 'crop':
      return <Crop className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'rotate-ccw':
      return <RotateCcw className={className} />;
    case 'repeat':
      return <Repeat className={className} />;
    case 'file-audio':
      return <FileAudio className={className} />;
    case 'disc':
      return <Disc className={className} />;
    case 'minimize-2':
      return <Minimize2 className={className} />;
    case 'gauge':
      return <Gauge className={className} />;
    case 'volume-2':
      return <Volume2 className={className} />;
    case 'bar-chart-2':
      return <BarChart2 className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'wand-2':
      return <Wand2 className={className} />;
    case 'mic':
      return <Mic className={className} />;
    case 'radio':
      return <Radio className={className} />;
    case 'file-text':
      return <FileText className={className} />;
    case 'tag':
      return <Tag className={className} />;
    case 'activity':
    case 'waveform':
      return <Activity className={className} />;
    case 'sliders':
      return <Sliders className={className} />;
    default:
      return <Activity className={className} />;
  }
};
