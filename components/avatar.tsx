import { Text, View } from 'react-native';
import { Colors, font } from '@/constants/theme';

type Variant = 'lime' | 'tint' | 'forest';

const variantStyle: Record<Variant, { bg: string; fg: string }> = {
  lime:   { bg: Colors.lime,       fg: Colors.forest },
  tint:   { bg: Colors.foresttint, fg: Colors.forest },
  forest: { bg: Colors.forest,     fg: Colors.lime },
};

interface AvatarProps {
  init: string;
  size?: number;
  radius?: number;
  variant?: Variant;
}

export function Avatar({ init, size = 38, radius = 12, variant = 'tint' }: AvatarProps) {
  const { bg, fg } = variantStyle[variant];
  return (
    <View style={{ width: size, height: size, borderRadius: radius, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: font(800), fontSize: size * 0.36, color: fg, lineHeight: size * 0.36 * 1.2 }}>
        {init}
      </Text>
    </View>
  );
}
