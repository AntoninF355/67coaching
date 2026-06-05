import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/avatar';
import { BottomSheet } from '@/components/bottom-sheet';
import { Icon } from '@/components/icon';
import { ProgressBar } from '@/components/progress-bar';
import { StatusBadge } from '@/components/status-badge';
import { statusMeta, type ClientStatus } from '@/constants/status';
import { Colors, Radius, font } from '@/constants/theme';
import { useClients } from '@/hooks/use-clients';
import { useCreateClient } from '@/hooks/use-client-mutations';

const FILTERS: { id: 'all' | ClientStatus; label: string }[] = [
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

  const { data: clients, isLoading, error } = useClients();

  // New-client form state.
  const create = useCreateClient();
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [program, setProgram] = useState('');
  const [status, setStatus] = useState<ClientStatus>('new');
  const [formError, setFormError] = useState<string | null>(null);

  const submitNew = () => {
    setFormError(null);
    if (!name.trim()) {
      setFormError('Name is required.');
      return;
    }
    create.mutate(
      { name, programLabel: program, status },
      {
        onSuccess: () => {
          setNewOpen(false);
          setName('');
          setProgram('');
          setStatus('new');
        },
        onError: (e) => setFormError(e instanceof Error ? e.message : 'Could not create client.'),
      },
    );
  };

  const list = (clients ?? []).filter((c) => {
    if (filter !== 'all' && c.status !== filter) return false;
    const program = c.program_label ?? '';
    if (q && !c.name.toLowerCase().includes(q.toLowerCase()) && !program.toLowerCase().includes(q.toLowerCase()))
      return false;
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
            <Text style={styles.eyebrow}>{clients?.length ?? 0} ACTIVE</Text>
            <Text style={styles.title}>Clients</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} activeOpacity={0.8} onPress={() => setNewOpen(true)}>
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
        {isLoading && <ActivityIndicator color={Colors.forest} style={{ marginTop: 24 }} />}
        {error && <Text style={styles.empty}>Couldn&apos;t load clients.</Text>}

        {list.map((c) => (
          <TouchableOpacity
            key={c.id}
            activeOpacity={0.85}
            onPress={() => router.push(`/clients/${c.slug}`)}
            style={styles.card}
          >
            <Avatar init={c.initials} size={44} radius={13} variant="tint" />
            <View style={styles.cardMeta}>
              <Text style={styles.cardName} numberOfLines={1}>{c.name}</Text>
              <Text style={styles.cardProgram}>{(c.program_label ?? '').toUpperCase()}</Text>
              <View style={styles.adhRow}>
                <View style={{ flex: 1 }}>
                  <ProgressBar pct={c.adherence} color={adhColor(c.adherence)} height={5} />
                </View>
                <Text style={[styles.adhPct, { color: adhColor(c.adherence) }]}>{c.adherence}%</Text>
              </View>
            </View>
            <View style={styles.cardRight}>
              <StatusBadge status={c.status as ClientStatus} />
              <Text style={styles.cardNext}>{c.next_label}</Text>
            </View>
          </TouchableOpacity>
        ))}
        {!isLoading && !error && list.length === 0 && <Text style={styles.empty}>No clients match.</Text>}
      </ScrollView>

      <BottomSheet open={newOpen} onClose={() => setNewOpen(false)} title="New client">
        <View style={styles.formField}>
          <Text style={styles.formLabel}>NAME</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Jamie Rivera"
            placeholderTextColor={Colors.ink3}
            style={styles.formInput}
            autoFocus
            autoCapitalize="words"
          />
        </View>

        <View style={styles.formField}>
          <Text style={styles.formLabel}>PROGRAM (OPTIONAL)</Text>
          <TextInput
            value={program}
            onChangeText={setProgram}
            placeholder="Hypertrophy Base"
            placeholderTextColor={Colors.ink3}
            style={styles.formInput}
          />
        </View>

        <View style={styles.formField}>
          <Text style={styles.formLabel}>STATUS</Text>
          <View style={styles.formChipRow}>
            {(Object.keys(statusMeta) as ClientStatus[]).map((s) => {
              const on = status === s;
              return (
                <TouchableOpacity
                  key={s}
                  onPress={() => setStatus(s)}
                  activeOpacity={0.8}
                  style={[styles.chip, on && styles.chipOn]}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{statusMeta[s].label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {formError && <Text style={styles.formErr}>{formError}</Text>}

        <TouchableOpacity
          style={[styles.createBtn, create.isPending && { opacity: 0.6 }]}
          onPress={submitNew}
          disabled={create.isPending}
          activeOpacity={0.85}
        >
          {create.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.createBtnText}>Create client</Text>
          )}
        </TouchableOpacity>
      </BottomSheet>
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

  // New-client form
  formField: { marginBottom: 14 },
  formLabel: {
    fontFamily: font(800),
    fontSize: 10.5,
    letterSpacing: 1,
    color: Colors.ink3,
    marginBottom: 7,
  },
  formInput: {
    fontFamily: font(600),
    fontSize: 15.5,
    color: Colors.ink,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  formChipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  formErr: { fontFamily: font(600), fontSize: 13, color: Colors.bad.text, marginBottom: 10 },
  createBtn: {
    backgroundColor: Colors.forest,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  createBtnText: { fontFamily: font(800), fontSize: 15, color: '#fff' },
});
