import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';

interface BarsChartProps {
  values: number[];
  labels?: string[];
  height?: number;
  color?: string;
  activeColor?: string;
  activeIndex?: number;
  gap?: number;
  barRadius?: number;
  labelColor?: string;
}

export function BarsChart({
  values,
  labels,
  height = 90,
  color = '#dfe6e0',
  activeColor = '#0f3a2c',
  activeIndex,
  gap = 0.34,
  barRadius = 3,
  labelColor = '#97a299',
}: BarsChartProps) {
  const [width, setWidth] = useState(300);
  const max = Math.max(...values) || 1;
  const n = values.length;
  const ai = activeIndex ?? n - 1;
  const labelH = labels ? 16 : 0;
  const barsH = height - labelH;
  const slot = width / n;
  const bw = slot * (1 - gap);

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Svg width={width} height={height}>
        {values.map((v, i) => {
          const bh = Math.max(2, (v / max) * (barsH - 4));
          const x = i * slot + (slot - bw) / 2;
          const y = barsH - bh;
          return (
            <Rect
              key={i}
              x={x}
              y={y}
              width={bw}
              height={bh}
              rx={barRadius}
              fill={i === ai ? activeColor : color}
            />
          );
        })}
        {labels?.map((l, i) => (
          <SvgText
            key={i}
            x={i * slot + slot / 2}
            y={height - 2}
            textAnchor="middle"
            fontSize={10}
            fill={labelColor}
            fontWeight="600"
          >
            {l}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}
