import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { BottomSheet } from '@/components/bottom-sheet';
import { Icon } from '@/components/icon';
import { Colors, Radius, font } from '@/constants/theme';
import { useClients } from '@/hooks/use-clients';

// Bottom-sheet list of clients used by the Plans & Fuel tabs to switch whose
// program / nutrition is shown.
export function ClientPicker({
  open,
  onClose,
  selectedSlug,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  selectedSlug?: string;
  onSelect: (slug: string) => void;
}) {
  const { data: clients } = useClients();

  return (
    <BottomSheet open={open} onClose={onClose} title="Choose client">
      <ScrollView showsVerticalScrollIndicator={false}>
        {(clients ?? []).map((c) => {
          const on = c.slug === selectedSlug;
          return (
            <TouchableOpacity
              key={c.id}
              style={[styles.row, on && styles.rowOn]}
              activeOpacity={0.8}
              onPress={() => {
                onSelect(c.slug);
                onClose();
              }}
            >
              <Avatar init={c.initials} size={38} radius={11} variant={on ? 'lime' : 'tint'} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.name} numberOfLines={1}>{c.name}</Text>
                <Text style={styles.program} numberOfLines={1}>{(c.program_label ?? '').toUpperCase()}</Text>
              </View>
              {on && <Icon name="check" size={18} color={Colors.forest} strokeWidth={2.4} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.md,
    paddingHorizontal: 13,
    paddingVertical: 11,
    marginBottom: 9,
  },
  rowOn: { borderColor: Colors.forest, backgroundColor: Colors.foresttint },
  name: { fontFamily: font(800), fontSize: 15, color: Colors.ink },
  program: { fontFamily: font(800), fontSize: 11, letterSpacing: 0.5, color: Colors.ink3, marginTop: 1 },
});
