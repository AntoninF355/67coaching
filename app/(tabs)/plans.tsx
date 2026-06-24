import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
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
import { BottomSheet } from '@/components/bottom-sheet';
import { ClientPicker } from '@/components/client-picker';
import { Icon } from '@/components/icon';
import { Colors, Radius, font } from '@/constants/theme';
import { currentWeek } from '@/lib/datetime';
import { useClients } from '@/hooks/use-clients';
import { useExerciseLibrary, useProgram } from '@/hooks/use-program';
import { useAddExercise, useCreateProgram, useRemoveExercise } from '@/hooks/use-program-mutations';

const WEEK = currentWeek();

export default function PlansScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const params = useLocalSearchParams<{ client?: string }>();

  const { data: clients, isLoading: clientsLoading } = useClients();
  const [slug, setSlug] = useState<string | undefined>(params.client);
  const [picker, setPicker] = useState(false);

  // Pre-select the client when arriving from a client's detail page.
  useEffect(() => {
    if (params.client) setSlug(params.client);
  }, [params.client]);

  const active = clients?.find((c) => c.slug === slug) ?? clients?.[0];

  const { data: program, isLoading: programLoading } = useProgram(active?.id);
  const { data: library } = useExerciseLibrary();

  const [sel, setSel] = useState(WEEK.todayIndex);
  const [sheet, setSheet] = useState(false);
  const [q, setQ] = useState('');

  const addMut = useAddExercise(active?.id);
  const removeMut = useRemoveExercise(active?.id);
  const createProg = useCreateProgram(active?.id);

  // New-program form state.
  const [progSheet, setProgSheet] = useState(false);
  const [progName, setProgName] = useState('');
  const [progSplit, setProgSplit] = useState('');
  const [progErr, setProgErr] = useState<string | null>(null);

  const submitProgram = () => {
    setProgErr(null);
    if (!progName.trim()) {
      setProgErr('Program name is required.');
      return;
    }
    createProg.mutate(
      { name: progName, split: progSplit },
      {
        onSuccess: () => {
          setProgSheet(false);
          setProgName('');
          setProgSplit('');
        },
        onError: (e) => setProgErr(e instanceof Error ? e.message : 'Could not create program.'),
      },
    );
  };

  const day = program?.days[sel];
  const totalSets = day ? day.exercises.reduce((a, e) => a + Number(e.sets), 0) : 0;

  const lib = useMemo(
    () =>
      (library ?? []).filter(
        (e) => !q || e.name.toLowerCase().includes(q.toLowerCase()) || e.group.toLowerCase().includes(q.toLowerCase()),
      ),
    [q, library],
  );

  const addExercise = (ex: { name: string; group: string }) => {
    if (!day) return;
    addMut.mutate({ programDayId: day.id, name: ex.name, group: ex.group, sort: day.exercises.length });
    setSheet(false);
    setQ('');
  };

  if (clientsLoading) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={Colors.forest} />
      </View>
    );
  }
  if (!active) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.empty}>No clients yet.</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 72 + bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={[styles.hero, { paddingTop: top + 6 }]}>
          <View style={styles.heroTop}>
            <TouchableOpacity style={{ flex: 1 }} activeOpacity={0.8} onPress={() => setPicker(true)}>
              <View style={styles.selectorRow}>
                <Text style={styles.eyebrow}>PROGRAM · {active.name.toUpperCase()}</Text>
                <View style={styles.caret}>
                  <Icon name="arrow" size={12} color={Colors.lime} strokeWidth={2.8} />
                </View>
              </View>
              <Text style={styles.htitle}>{program?.name ?? 'No program'}</Text>
            </TouchableOpacity>
            {!!program?.phase && (
              <View style={styles.phaseBadge}>
                <Text style={styles.phaseText}>{program.phase.replace('Week ', 'Wk ')}</Text>
              </View>
            )}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayRow}>
            {WEEK.labels.map((d, i) => {
              const on = sel === i;
              return (
                <TouchableOpacity
                  key={i}
                  activeOpacity={0.8}
                  onPress={() => setSel(i)}
                  style={[styles.dayChip, { backgroundColor: on ? Colors.lime : 'rgba(255,255,255,0.1)' }]}
                >
                  <Text style={[styles.dayChipDay, { color: on ? Colors.forest : '#fff' }]}>{d}</Text>
                  <Text style={[styles.dayChipDate, { color: on ? Colors.forest : 'rgba(255,255,255,0.6)' }]}>
                    {WEEK.dates[i]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Body */}
        <View style={styles.pad}>
          {programLoading ? (
            <ActivityIndicator color={Colors.forest} style={{ marginTop: 24 }} />
          ) : !program ? (
            <View style={styles.restCard}>
              <View style={styles.restIcon}>
                <Icon name="dumbbell" size={24} color={Colors.forest} strokeWidth={1.9} />
              </View>
              <Text style={styles.restTitle}>No program yet</Text>
              <Text style={styles.restBody}>{active.name} doesn&apos;t have a training plan set up.</Text>
              <TouchableOpacity style={styles.createInline} onPress={() => setProgSheet(true)} activeOpacity={0.85}>
                <Icon name="plus" size={18} color="#fff" strokeWidth={2.4} />
                <Text style={styles.createInlineText}>Create program</Text>
              </TouchableOpacity>
            </View>
          ) : day ? (
            <>
              <View style={styles.dayHead}>
                <View>
                  <Text style={styles.dayFocus}>{day.focus}</Text>
                  <Text style={styles.daySub}>
                    {day.rest ? 'RECOVERY DAY' : `${day.exercises.length} EXERCISES · ${totalSets} SETS`}
                  </Text>
                </View>
                {WEEK.todayIndex === sel && (
                  <View style={styles.todayBadge}>
                    <View style={styles.todayDot} />
                    <Text style={styles.todayBadgeText}>Today</Text>
                  </View>
                )}
              </View>

              {day.rest ? (
                <View style={styles.restCard}>
                  <View style={styles.restIcon}>
                    <Icon name="flame" size={24} color={Colors.forest} strokeWidth={1.9} />
                  </View>
                  <Text style={styles.restTitle}>Rest &amp; recover</Text>
                  <Text style={styles.restBody}>Light mobility optional. No prescribed training today.</Text>
                </View>
              ) : (
                <>
                  {day.exercises.map((e) => (
                    <View key={e.id} style={styles.exCard}>
                      <Icon name="grip" size={18} color={Colors.ink3} strokeWidth={2} />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={styles.exName}>{e.name}</Text>
                        <Text style={styles.exGroup}>{e.group.toUpperCase()}</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.exSets}>{e.sets} × {e.reps}</Text>
                        <Text style={styles.exLoad}>{e.load}</Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => removeMut.mutate(e.id)}
                        disabled={removeMut.isPending}
                        style={styles.exRemove}
                        activeOpacity={0.7}
                      >
                        <Icon name="x" size={16} color={Colors.ink3} strokeWidth={2.2} />
                      </TouchableOpacity>
                    </View>
                  ))}

                  <TouchableOpacity
                    style={[styles.addBtn, addMut.isPending && { opacity: 0.6 }]}
                    onPress={() => setSheet(true)}
                    disabled={addMut.isPending}
                    activeOpacity={0.8}
                  >
                    <Icon name="plus" size={19} color={Colors.forest} strokeWidth={2.4} />
                    <Text style={styles.addBtnText}>{addMut.isPending ? 'Adding…' : 'Add exercise'}</Text>
                  </TouchableOpacity>
                </>
              )}
            </>
          ) : null}
        </View>
      </ScrollView>

      <ClientPicker open={picker} onClose={() => setPicker(false)} selectedSlug={active.slug} onSelect={setSlug} />

      <BottomSheet open={sheet} onClose={() => { setSheet(false); setQ(''); }} title="Exercise library">
        <View style={styles.sheetSearch}>
          <Icon name="search" size={18} color={Colors.ink3} strokeWidth={2} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search exercises"
            placeholderTextColor={Colors.ink3}
            style={styles.sheetSearchInput}
            autoFocus
          />
        </View>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {lib.map((e, i) => (
            <TouchableOpacity key={i} style={styles.libRow} onPress={() => addExercise(e)} activeOpacity={0.8}>
              <View style={styles.libIcon}>
                <Icon name="dumbbell" size={18} color={Colors.forest} strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.libName}>{e.name}</Text>
                <Text style={styles.libGroup}>{e.group.toUpperCase()}</Text>
              </View>
              <View style={styles.libAdd}>
                <Icon name="plus" size={17} color={Colors.forest} strokeWidth={2.6} />
              </View>
            </TouchableOpacity>
          ))}
          {lib.length === 0 && <Text style={styles.empty}>No matches.</Text>}
        </ScrollView>
      </BottomSheet>

      <BottomSheet open={progSheet} onClose={() => setProgSheet(false)} title={`New program · ${active.name}`}>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>PROGRAM NAME</Text>
          <TextInput
            value={progName}
            onChangeText={setProgName}
            placeholder="Hypertrophy Base"
            placeholderTextColor={Colors.ink3}
            style={styles.fieldInput}
            autoFocus
            autoCapitalize="words"
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>SPLIT (OPTIONAL)</Text>
          <TextInput
            value={progSplit}
            onChangeText={setProgSplit}
            placeholder="Upper / Lower"
            placeholderTextColor={Colors.ink3}
            style={styles.fieldInput}
          />
        </View>
        {progErr && <Text style={styles.fieldErr}>{progErr}</Text>}
        <TouchableOpacity
          style={[styles.createBtn, createProg.isPending && { opacity: 0.6 }]}
          onPress={submitProgram}
          disabled={createProg.isPending}
          activeOpacity={0.85}
        >
          {createProg.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.createBtnText}>Create program</Text>
          )}
        </TouchableOpacity>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  center: { alignItems: 'center', justifyContent: 'center' },

  hero: {
    backgroundColor: Colors.forest,
    paddingHorizontal: 22,
    paddingBottom: 22,
    borderBottomLeftRadius: Radius.hero,
    borderBottomRightRadius: Radius.hero,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  selectorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eyebrow: { fontFamily: font(800), fontSize: 11, letterSpacing: 1.54, color: Colors.lime },
  caret: { transform: [{ rotate: '90deg' }] },
  htitle: { fontFamily: font(800), fontSize: 27, letterSpacing: -0.54, color: '#fff', marginTop: 4 },
  phaseBadge: { backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6 },
  phaseText: { fontFamily: font(800), fontSize: 11, color: '#fff', textTransform: 'uppercase', letterSpacing: 0.5 },
  dayRow: { gap: 7, paddingRight: 4 },
  dayChip: {
    minWidth: 46,
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
  },
  dayChipDay: { fontFamily: font(800), fontSize: 13 },
  dayChipDate: { fontFamily: font(700), fontSize: 10, marginTop: 1 },

  pad: { paddingHorizontal: 20, paddingTop: 18 },
  dayHead: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 14 },
  dayFocus: { fontFamily: font(800), fontSize: 19, letterSpacing: -0.38, color: Colors.ink },
  daySub: { fontFamily: font(700), fontSize: 12, letterSpacing: 0.6, color: Colors.ink3, marginTop: 2 },
  todayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.foresttint,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  todayDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.forest },
  todayBadgeText: { fontFamily: font(800), fontSize: 10, letterSpacing: 0.5, textTransform: 'uppercase', color: Colors.forest },

  restCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.lg,
    paddingVertical: 36,
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  restIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.foresttint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  restTitle: { fontFamily: font(800), fontSize: 17, color: Colors.ink, marginBottom: 4 },
  restBody: { fontFamily: font(600), fontSize: 13.5, color: Colors.ink2, lineHeight: 20, textAlign: 'center' },

  exCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.lg,
    paddingVertical: 13,
    paddingLeft: 13,
    paddingRight: 8,
    marginBottom: 10,
  },
  exName: { fontFamily: font(800), fontSize: 15, letterSpacing: -0.15, color: Colors.ink },
  exGroup: { fontFamily: font(800), fontSize: 11, letterSpacing: 0.55, color: Colors.ink3, marginTop: 2 },
  exSets: { fontFamily: font(800), fontSize: 15, letterSpacing: -0.15, color: Colors.ink },
  exLoad: { fontFamily: font(700), fontSize: 11.5, color: Colors.forest, marginTop: 1 },
  exRemove: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },

  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.forest3,
    borderStyle: 'dashed',
    backgroundColor: Colors.foresttint,
    borderRadius: Radius.lg,
    paddingVertical: 14,
    marginTop: 2,
  },
  addBtnText: { fontFamily: font(800), fontSize: 14, color: Colors.forest },

  sheetSearch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginBottom: 14,
  },
  sheetSearchInput: { flex: 1, fontFamily: font(600), fontSize: 14.5, color: Colors.ink, padding: 0 },
  libRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 9,
  },
  libIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.foresttint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  libName: { fontFamily: font(800), fontSize: 15, color: Colors.ink },
  libGroup: { fontFamily: font(800), fontSize: 11, letterSpacing: 0.55, color: Colors.ink3, marginTop: 1 },
  libAdd: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: Colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { textAlign: 'center', paddingVertical: 24, fontFamily: font(700), color: Colors.ink3 },

  createInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.forest,
    borderRadius: Radius.md,
    paddingHorizontal: 18,
    paddingVertical: 12,
    marginTop: 16,
  },
  createInlineText: { fontFamily: font(800), fontSize: 14, color: '#fff' },

  field: { marginBottom: 14 },
  fieldLabel: { fontFamily: font(800), fontSize: 10.5, letterSpacing: 1, color: Colors.ink3, marginBottom: 7 },
  fieldInput: {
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
  fieldErr: { fontFamily: font(600), fontSize: 13, color: Colors.bad.text, marginBottom: 10 },
  createBtn: {
    backgroundColor: Colors.forest,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  createBtnText: { fontFamily: font(800), fontSize: 15, color: '#fff' },
});
