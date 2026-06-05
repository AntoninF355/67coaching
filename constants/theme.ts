export const Colors = {
  forest: '#0f3a2c',
  forest2: '#31564a',
  forest3: '#4d6d63',
  foresttint: '#d9dcd4',
  lime: '#c4ee49',
  limed: '#a5c83d',
  limesoft: '#e6eec4',
  bg: '#efeee7',
  card: '#ffffff',
  ink: '#13201a',
  ink2: '#586559',
  ink3: '#97a299',
  line: '#e6e5dd',
  warn: { bg: '#fbf0d8', text: '#9a6a14' },
  info: { bg: '#e4eef6', text: '#2d6896' },
  bad: { bg: '#f9e2dd', text: '#b1492f' },
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  hero: 26,
};

// In React Native each weight is a separate font family.
export function font(weight: 500 | 600 | 700 | 800 | 900): string {
  switch (weight) {
    case 900: return 'Archivo_900Black';
    case 800: return 'Archivo_800ExtraBold';
    case 700: return 'Archivo_700Bold';
    case 600: return 'Archivo_600SemiBold';
    case 500: return 'Archivo_500Medium';
  }
}
