import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarsChart } from '@/components/bars-chart';
import { ClientPicker } from '@/components/client-picker';
import { Icon } from '@/components/icon';
import { ProgressBar } from '@/components/progress-bar';
import { Ring } from '@/components/ring';
import { Colors, Radius, font } from '@/constants/theme';
import { currentWeek } from '@/lib/datetime';
import { useClients } from '@/hooks/use-clients';
import { useNutritionWeek } from '@/hooks/use-nutrition';

const WEEK = currentWeek();

// Macro accent colors (UI only — not stored in the DB).
const MACRO_COLORS: Record<string, string> = {
  Protein: Colors.forest,
  Carbs: '#17513c',
  Fat: '#9ec46b',
};

export default function FuelScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const params = useLocalSearchParams<{ client?: string }>();

  const { data: clients, isLoading: clientsLoading } = useClients();
  const [slug, setSlug] = useState<string | undefined>(params.client);
  const [picker, setPicker] = useState(false);

  useEffect(() => {
    if (params.client) setSlug(params.client);
  }, [params.client]);

  const active = clients?.find((c) => c.slug === slug) ?? clients?.[0];

  const { data, isLoading } = useNutritionWeek(active?.id);
  const [day, setDay] = useState(WEEK.todayIndex);
  const [open, setOpen] = useState(0);

  const n = data?.byDay[day];
  const kcalPct = n && n.kcalTarget ? Math.round((n.kcal / n.kcalTarget) * 100) : 0;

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
        <Text style={styles.emptyTitle}>No clients yet.</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: top + 8, paddingBottom: 72 + bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ marginBottom: 16 }}>
          <TouchableOpacity activeOpacity={0.8} onPress={() => setPicker(true)} style={styles.selectorRow}>
            <Text style={styles.eyebrow}>{active.name.toUpperCase()} · DAILY PLAN</Text>
            <View style={styles.caret}>
              <Icon name="arrow" size={12} color={Colors.ink3} strokeWidth={2.8} />
            </View>
          </TouchableOpacity>
          <Text style={styles.title}>Nutrition</Text>
        </View>

        {/* Day strip */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayRow} style={{ marginBottom: 16 }}>
          {WEEK.labels.map((d, i) => {
            const on = day === i;
            return (
              <TouchableOpacity
                key={i}
                activeOpacity={0.8}
                onPress={() => setDay(i)}
                style={[styles.dayChip, on && styles.dayChipOn]}
              >
                <Text style={[styles.dayChipDay, on && { color: '#fff' }]}>{d}</Text>
                <Text style={[styles.dayChipDate, on && { color: Colors.lime }]}>{WEEK.dates[i]}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {isLoading && <ActivityIndicator color={Colors.forest} style={{ marginTop: 24 }} />}

        {!isLoading && !n && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No plan logged</Text>
            <Text style={styles.emptyBody}>Nothing tracked for {active.name} on this day.</Text>
          </View>
        )}

        {n && (
          <>
            {/* Calories + macros */}
            <View style={[styles.card, { padding: 18, flexDirection: 'row', alignItems: 'center', gap: 18 }]}>
              <Ring pct={kcalPct} size={96} stroke={10} color={Colors.forest} track={Colors.line}>
                <Text style={styles.kcalNum}>{n.kcal.toLocaleString('en-US')}</Text>
                <Text style={styles.kcalSub}>of {n.kcalTarget.toLocaleString('en-US')} kcal</Text>
              </Ring>
              <View style={{ flex: 1, gap: 13 }}>
                {n.macros.map((m, i) => {
                  const pct = m.target ? Math.min(100, Math.round((m.val / m.target) * 100)) : 0;
                  return (
                    <View key={i}>
                      <View style={styles.macroHead}>
                        <Text style={styles.macroKey}>{m.key.toUpperCase()}</Text>
                        <Text style={styles.macroVal}>
                          {m.val}<Text style={styles.macroTarget}> / {m.target}{m.unit}</Text>
                        </Text>
                      </View>
                      <ProgressBar pct={pct} color={MACRO_COLORS[m.key] ?? Colors.forest} height={6} />
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Week adherence */}
            <View style={[styles.card, { padding: 16, marginTop: 12, marginBottom: 4 }]}>
              <View style={styles.panelHead}>
                <Text style={styles.panelTitle}>ADHERENCE</Text>
                <Text style={styles.panelStat}>{n.adherence}%</Text>
              </View>
              <BarsChart
                values={data?.weekAdherence ?? [0, 0, 0, 0, 0, 0, 0]}
                labels={WEEK.labels.map((d) => d[0])}
                height={70}
                color="#dfe6e0"
                activeColor={Colors.forest}
                activeIndex={day}
                labelColor={Colors.ink3}
              />
            </View>

            {/* Meal plan */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>MEAL PLAN</Text>
              <Text style={styles.sectionLink}>{n.meals.length} meals</Text>
            </View>

            {n.meals.map((meal, i) => {
              const isOpen = open === i;
              return (
                <View key={i} style={[styles.card, { marginBottom: 10 }]}>
                  <TouchableOpacity
                    style={styles.mealHead}
                    onPress={() => setOpen(isOpen ? -1 : i)}
                    activeOpacity={0.85}
                  >
                    <View style={styles.mealIcon}>
                      <Icon name="nutrition" size={19} color={Colors.forest} strokeWidth={1.9} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.mealName}>{meal.name}</Text>
                      <Text style={styles.mealMeta}>{meal.time} · {meal.items.length} ITEMS</Text>
                    </View>
                    <Text style={styles.mealKcal}>
                      {meal.kcal}<Text style={styles.mealKcalUnit}> kcal</Text>
                    </Text>
                    <View style={{ transform: [{ rotate: isOpen ? '90deg' : '0deg' }] }}>
                      <Icon name="arrow" size={16} color={Colors.ink3} strokeWidth={2.2} />
                    </View>
                  </TouchableOpacity>
                  {isOpen && (
                    <View style={{ paddingHorizontal: 15, paddingBottom: 6 }}>
                      {meal.items.map((it, j) => (
                        <View key={j} style={styles.mealItem}>
                          <View style={styles.mealItemDot} />
                          <Text style={styles.mealItemFood}>{it.f}</Text>
                          <Text style={styles.mealItemMacro}>{it.m}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}
          </>
        )}
      </ScrollView>

      <ClientPicker open={picker} onClose={() => setPicker(false)} selectedSlug={active.slug} onSelect={setSlug} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  center: { alignItems: 'center', justifyContent: 'center' },
  selectorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  caret: { transform: [{ rotate: '90deg' }] },
  eyebrow: { fontFamily: font(800), fontSize: 11, letterSpacing: 1.54, color: Colors.ink3 },
  title: { fontFamily: font(800), fontSize: 28, letterSpacing: -0.7, color: Colors.ink, marginTop: 4 },

  dayRow: { gap: 7, paddingRight: 4 },
  dayChip: {
    minWidth: 46,
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  dayChipOn: { backgroundColor: Colors.forest, borderColor: Colors.forest },
  dayChipDay: { fontFamily: font(800), fontSize: 13, color: Colors.ink2 },
  dayChipDate: { fontFamily: font(700), fontSize: 10, color: Colors.ink3, marginTop: 1 },

  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  kcalNum: { fontFamily: font(800), fontSize: 23, letterSpacing: -0.69, color: Colors.ink },
  kcalSub: { fontFamily: font(800), fontSize: 10, letterSpacing: 0.4, color: Colors.ink3, marginTop: 3 },
  macroHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 5 },
  macroKey: { fontFamily: font(800), fontSize: 11.5, letterSpacing: 0.46, color: Colors.ink2 },
  macroVal: { fontFamily: font(800), fontSize: 12.5, color: Colors.ink },
  macroTarget: { fontFamily: font(700), color: Colors.ink3 },

  panelHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  panelTitle: { fontFamily: font(800), fontSize: 12, letterSpacing: 1.2, color: Colors.ink },
  panelStat: { fontFamily: font(800), fontSize: 18, letterSpacing: -0.36, color: Colors.forest },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: { fontFamily: font(800), fontSize: 13, letterSpacing: 1.3, color: Colors.ink },
  sectionLink: { fontFamily: font(800), fontSize: 12, letterSpacing: 0.48, textTransform: 'uppercase', color: Colors.ink3 },

  mealHead: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 15, paddingVertical: 14 },
  mealIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: Colors.foresttint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealName: { fontFamily: font(800), fontSize: 15.5, letterSpacing: -0.15, color: Colors.ink },
  mealMeta: { fontFamily: font(700), fontSize: 11.5, letterSpacing: 0.46, color: Colors.ink3, marginTop: 1 },
  mealKcal: { fontFamily: font(800), fontSize: 15, letterSpacing: -0.3, color: Colors.ink },
  mealKcalUnit: { fontFamily: font(700), fontSize: 11, color: Colors.ink3 },
  mealItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, borderTopWidth: 1, borderTopColor: Colors.line },
  mealItemDot: { width: 7, height: 7, borderRadius: 2, backgroundColor: Colors.lime },
  mealItemFood: { flex: 1, fontFamily: font(700), fontSize: 14, color: Colors.ink },
  mealItemMacro: { fontFamily: font(700), fontSize: 11.5, color: Colors.ink3 },

  emptyCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.lg,
    paddingVertical: 36,
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  emptyTitle: { fontFamily: font(800), fontSize: 16, color: Colors.ink, marginBottom: 4 },
  emptyBody: { fontFamily: font(600), fontSize: 13.5, color: Colors.ink2, textAlign: 'center' },
});
