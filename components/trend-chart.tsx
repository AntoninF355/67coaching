import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

interface TrendChartProps {
  values: number[];
  height?: number;
  stroke?: string;
  fill?: string;
  fillOpacity?: number;
  strokeWidth?: number;
  dot?: boolean;
  pad?: number;
}

export function TrendChart({
  values,
  height = 90,
  stroke = '#0f3a2c',
  fill = '#0f3a2c',
  fillOpacity = 0.12,
  strokeWidth = 2.5,
  dot = true,
  pad = 6,
}: TrendChartProps) {
  const [width, setWidth] = useState(300);
  const gradId = 'trendGrad';

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const innerH = height - pad * 2;

  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = pad + innerH - ((v - min) / span) * innerH;
    return [x, y] as [number, number];
  });

  // Catmull-Rom → cubic bezier smoothing
  const path = pts.reduce((acc, p, i, a) => {
    if (i === 0) return `M ${p[0]} ${p[1]}`;
    const p0 = a[i - 1];
    const cx = (p0[0] + p[0]) / 2;
    return acc + ` C ${cx} ${p0[1]} ${cx} ${p[1]} ${p[0]} ${p[1]}`;
  }, '');
  const area = `${path} L ${width} ${height} L 0 ${height} Z`;
  const last = pts[pts.length - 1];

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={fill} stopOpacity={fillOpacity} />
            <Stop offset="100%" stopColor={fill} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={area} fill={`url(#${gradId})`} />
        <Path
          d={path}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {dot && <Circle cx={last[0]} cy={last[1]} r={3.5} fill={stroke} stroke="#fff" strokeWidth={2} />}
      </Svg>
    </View>
  );
}
