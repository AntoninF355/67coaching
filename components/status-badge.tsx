import { StyleSheet, Text, View } from 'react-native';
import { statusMeta, type ClientStatus } from '@/constants/status';
import { Colors, font } from '@/constants/theme';

const toneStyle = {
  good: { bg: Colors.foresttint, fg: Colors.forest },
  warn: { bg: Colors.warn.bg,    fg: Colors.warn.text },
  info: { bg: Colors.info.bg,    fg: Colors.info.text },
  bad:  { bg: Colors.bad.bg,     fg: Colors.bad.text },
};

export function StatusBadge({ status }: { status: ClientStatus }) {
  const meta = statusMeta[status];
  if (!meta) return null;
  const { bg, fg } = toneStyle[meta.tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <View style={[styles.dot, { backgroundColor: fg }]} />
      <Text style={[styles.text, { color: fg }]}>{meta.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: {
    fontFamily: font(800),
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
