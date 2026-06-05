import { View } from 'react-native';
import { Colors } from '@/constants/theme';

interface ProgressBarProps {
  pct: number;
  color?: string;
  track?: string;
  height?: number;
}

export function ProgressBar({ pct, color = Colors.forest, track = Colors.line, height = 6 }: ProgressBarProps) {
  return (
    <View style={{ height, borderRadius: 4, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ height: '100%', width: `${Math.min(100, pct)}%`, borderRadius: 4, backgroundColor: color }} />
    </View>
  );
}
