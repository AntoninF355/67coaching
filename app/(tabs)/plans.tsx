import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheet } from '@/components/bottom-sheet';
import { Icon } from '@/components/icon';
import { DATA } from '@/constants/data';
import { Colors, Radius, font } from '@/constants/theme';

type Exercise = { name: string; group: string; sets: number; reps: string; load: string };
type Day = { day: string; focus: string; rest: boolean; exercises: Exercise[] };

export default function PlansScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const [days, setDays] = useState<Day[]>(() =>
    DATA.program.days.map((d) => ({ ...d, exercises: d.exercises.slice() }))
  );
  const [sel, setSel] = useState(DATA.todayIndex);
  const [sheet, setSheet] = useState(false);
  const [q, setQ] = useState('');

  const day = days[sel];
  const totalSets = day.exercises.reduce((a, e) => a + Number(e.sets), 0);

  const lib = useMemo(
    () =>
      DATA.exerciseLibrary.filter(
        (e) => !q || e.name.toLowerCase().includes(q.toLowerCase()) || e.group.toLowerCase().includes(q.toLowerCase())
      ),
    [q]
  );

  const addExercise = (ex: { name: string; group: string }) => {
    setDays((ds) =>
      ds.map((d, i) => (i === sel ? { ...d, exercises: [...d.exercises, { ...ex, sets: 3, reps: '10', load: '—' }] } : d))
    );
    setSheet(false);
    setQ('');
  };
  const removeExercise = (idx: number) => {
    setDays((ds) => ds.map((d, i) => (i === sel ? { ...d, exercises: d.exercises.filter((_, j) => j !== idx) } : d)));
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 72 + bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={[styles.hero, { paddingTop: top + 6 }]}>
          <View style={styles.heroTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>PROGRAM · {DATA.program.client.toUpperCase()}</Text>
              <Text style={styles.htitle}>{DATA.program.name}</Text>
            </View>
            <View style={styles.phaseBadge}>
              <Text style={styles.phaseText}>{DATA.program.phase.replace('Week ', 'Wk ')}</Text>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayRow}>
            {DATA.weekDays.map((d, i) => {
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
                    {DATA.weekDates[i]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Day body */}
        <View style={styles.pad}>
          <View style={styles.dayHead}>
            <View>
              <Text style={styles.dayFocus}>{day.focus}</Text>
              <Text style={styles.daySub}>
                {day.rest ? 'RECOVERY DAY' : `${day.exercises.length} EXERCISES · ${totalSets} SETS`}
              </Text>
            </View>
            {DATA.todayIndex === sel && (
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
              {day.exercises.map((e, i) => (
                <View key={i} style={styles.exCard}>
                  <Icon name="grip" size={18} color={Colors.ink3} strokeWidth={2} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.exName}>{e.name}</Text>
                    <Text style={styles.exGroup}>{e.group.toUpperCase()}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.exSets}>{e.sets} × {e.reps}</Text>
                    <Text style={styles.exLoad}>{e.load}</Text>
                  </View>
                  <TouchableOpacity onPress={() => removeExercise(i)} style={styles.exRemove} activeOpacity={0.7}>
                    <Icon name="x" size={16} color={Colors.ink3} strokeWidth={2.2} />
                  </TouchableOpacity>
                </View>
              ))}

              <TouchableOpacity style={styles.addBtn} onPress={() => setSheet(true)} activeOpacity={0.8}>
                <Icon name="plus" size={19} color={Colors.forest} strokeWidth={2.4} />
                <Text style={styles.addBtnText}>Add exercise</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>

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
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },

  hero: {
    backgroundColor: Colors.forest,
    paddingHorizontal: 22,
    paddingBottom: 22,
    borderBottomLeftRadius: Radius.hero,
    borderBottomRightRadius: Radius.hero,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  eyebrow: { fontFamily: font(800), fontSize: 11, letterSpacing: 1.54, color: Colors.lime },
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
});
