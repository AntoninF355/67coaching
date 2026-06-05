import Svg, { Path } from 'react-native-svg';

const PATHS: Record<string, string> = {
  home:      'M3 10.5 12 3l9 7.5M5.5 9v11h13V9',
  clients:   'M8.5 11a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM2.5 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.2a3 3 0 0 1 0 5.8M17.5 14.5c2.4.5 4 2.3 4 5',
  program:   'M6.5 4.5v15M17.5 4.5v15M3.5 8.5h6M3.5 15.5h6M14.5 8.5h6M14.5 15.5h6',
  nutrition: 'M12 8c-1-3.5-5-3.8-6.5-1.4C3.6 9.4 5 14 8 17.5c1.4 1.6 2.8 2.5 4 2.5s2.6-.9 4-2.5c3-3.5 4.4-8.1 2.5-10.9C17 4.2 13 4.5 12 8ZM12 8V3.5',
  calendar:  'M5 5.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1ZM4 10h16M8 3.5v4M16 3.5v4',
  flame:     'M12 3c.5 3-2 4.2-2 7a2 2 0 0 0 4 0c0-.6-.2-1 .4-.5 1.2 1 2.1 2.6 2.1 4.5a4.5 4.5 0 1 1-9 0C7.5 9 11 7.5 12 3Z',
  dumbbell:  'M3 9.5v5M6 7.5v9M18 7.5v9M21 9.5v5M6 12h12',
  arrow:     'M5 12h14M13 6l6 6-6 6',
  chat:      'M4 5.5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4 3.5V16.5H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z',
  check:     'M5 12.5 10 17l9-10',
  plus:      'M12 5v14M5 12h14',
  back:      'M15 5l-7 7 7 7',
  search:    'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14ZM20.5 20.5 16.5 16.5',
  x:         'M6 6l12 12M18 6 6 18',
  edit:      'M4 20h4.5L19 9.5 14.5 5 4 15.5V20ZM13.5 6l4.5 4.5',
  clock:     'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7.5V12l3 2',
  grip:      'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  trophy:    'M7 4h10v4a5 5 0 0 1-10 0V4ZM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M9 16h6M8 20h8M12 14v2',
};

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 22, color = 'currentColor', strokeWidth = 1.8 }: IconProps) {
  const d = PATHS[name];
  if (!d) return null;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={d} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
