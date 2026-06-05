import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/avatar';
import { Icon } from '@/components/icon';
import { ProgressBar } from '@/components/progress-bar';
import { StatusBadge } from '@/components/status-badge';
import { DATA, type ClientStatus } from '@/constants/data';
import { Colors, Radius, font } from '@/constants/theme';

const FILTERS: Array<{ id: 'all' | ClientStatus; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'on', label: 'On track' },
  { id: 'attention', label: 'Needs help' },
  { id: 'new', label: 'New' },
];

function adhColor(a: number) {
  return a >= 80 ? Colors.forest : a >= 60 ? '#c79a2a' : Colors.bad.text;
}

export default function ClientsScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | ClientStatus>('all');

  const list = DATA.clients.filter((c) => {
    if (filter !== 'all' && c.status !== filter) return false;
    if (q && !c.name.toLowerCase().includes(q.toLowerCase()) && !c.program.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: top + 8, paddingBottom: 72 + bottom + 16 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>{DATA.stats.activeClients} ACTIVE</Text>
            <Text style={styles.title}>Clients</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} activeOpacity={0.8}>
            <Icon name="plus" size={22} color={Colors.forest} strokeWidth={2.4} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.search}>
          <Icon name="search" size={18} color={Colors.ink3} strokeWidth={2} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search clients or programs"
            placeholderTextColor={Colors.ink3}
            style={styles.searchInput}
          />
          {q.length > 0 && (
            <TouchableOpacity onPress={() => setQ('')}>
              <Icon name="x" size={16} color={Colors.ink3} strokeWidth={2.2} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={{ marginBottom: 16 }}
        >
          {FILTERS.map((f) => {
            const on = filter === f.id;
            return (
              <TouchableOpacity
                key={f.id}
                activeOpacity={0.8}
                onPress={() => setFilter(f.id)}
                style={[styles.chip, on && styles.chipOn]}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{f.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Roster */}
        {list.map((c) => (
          <TouchableOpacity
            key={c.id}
            activeOpacity={0.85}
            onPress={() => router.push(`/clients/${c.id}`)}
            style={styles.card}
          >
            <Avatar init={c.init} size={44} radius={13} variant="tint" />
            <View style={styles.cardMeta}>
              <Text style={styles.cardName} numberOfLines={1}>{c.name}</Text>
              <Text style={styles.cardProgram}>{c.program.toUpperCase()}</Text>
              <View style={styles.adhRow}>
                <View style={{ flex: 1 }}>
                  <ProgressBar pct={c.adherence} color={adhColor(c.adherence)} height={5} />
                </View>
                <Text style={[styles.adhPct, { color: adhColor(c.adherence) }]}>{c.adherence}%</Text>
              </View>
            </View>
            <View style={styles.cardRight}>
              <StatusBadge status={c.status} />
              <Text style={styles.cardNext}>{c.next}</Text>
            </View>
          </TouchableOpacity>
        ))}
        {list.length === 0 && <Text style={styles.empty}>No clients match.</Text>}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  eyebrow: {
    fontFamily: font(800),
    fontSize: 11,
    letterSpacing: 1.54,
    color: Colors.ink3,
  },
  title: {
    fontFamily: font(800),
    fontSize: 28,
    letterSpacing: -0.7,
    color: Colors.ink,
    marginTop: 4,
  },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: Colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontFamily: font(600),
    fontSize: 14.5,
    color: Colors.ink,
    padding: 0,
  },
  chipRow: { gap: 7, paddingRight: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  chipOn: { backgroundColor: Colors.forest, borderColor: Colors.forest },
  chipText: { fontFamily: font(800), fontSize: 13, color: Colors.ink2 },
  chipTextOn: { color: '#fff' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.lg,
    padding: 13,
    marginBottom: 10,
  },
  cardMeta: { flex: 1, minWidth: 0 },
  cardName: {
    fontFamily: font(800),
    fontSize: 16,
    letterSpacing: -0.16,
    color: Colors.ink,
    marginBottom: 2,
  },
  cardProgram: {
    fontFamily: font(600),
    fontSize: 12,
    letterSpacing: 0.36,
    color: Colors.ink2,
    marginBottom: 8,
  },
  adhRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  adhPct: {
    fontFamily: font(800),
    fontSize: 12,
    letterSpacing: -0.12,
    minWidth: 30,
    textAlign: 'right',
  },
  cardRight: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    gap: 8,
  },
  cardNext: {
    fontFamily: font(700),
    fontSize: 11,
    color: Colors.ink3,
  },
  empty: {
    textAlign: 'center',
    paddingVertical: 40,
    fontFamily: font(700),
    color: Colors.ink3,
  },
});
