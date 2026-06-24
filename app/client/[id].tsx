import { useLocalSearchParams, useRouter } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/avatar';
import { BarsChart } from '@/components/bars-chart';
import { BottomSheet } from '@/components/bottom-sheet';
import { Icon } from '@/components/icon';
import { TrendChart } from '@/components/trend-chart';
import { Colors, Radius, font } from '@/constants/theme';
import { useClient, useClientSeries } from '@/hooks/use-client';

export default function ClientDetailScreen() {
  // The route param is the client's slug (e.g. "maya").
  const { id: slug } = useLocalSearchParams<{ id: string }>();
  const { top, bottom } = useSafeAreaInsets();
  const router = useRouter();
  const [sheet, setSheet] = useState(false);

  const { data: client, isLoading } = useClient(slug);
  const { data: series } = useClientSeries(client?.id);

  // Return to whatever opened this screen (dashboard or roster); fall back to
  // the roster when there is no history (e.g. a cold deep link).
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/clients'));

  if (isLoading) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={Colors.forest} />
      </View>
    );
  }
  if (!client) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.missing}>Client not found.</Text>
        <TouchableOpacity onPress={goBack} activeOpacity={0.8}>
          <Text style={styles.missingLink}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const firstName = client.name.split(' ')[0];
  const metrics = [
    { label: 'Workouts', value: String(client.workouts_done ?? 0), unit: `/ ${client.workouts_total ?? 0}` },
    { label: 'Avg session', value: String(client.avg_session_min ?? 0), unit: 'min' },
    { label: 'Streak', value: String(client.streak_days ?? 0), unit: 'days' },
  ];

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 72 + bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={[styles.hero, { paddingTop: top + 6 }]}>
          <View style={styles.heroTop}>
            <TouchableOpacity style={styles.glassBtn} onPress={goBack} activeOpacity={0.8}>
              <Icon name="back" size={20} color="#fff" strokeWidth={2.2} />
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity style={styles.glassBtn} onPress={() => setSheet(true)} activeOpacity={0.8}>
                <Icon name="chat" size={19} color="#fff" strokeWidth={1.9} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.glassBtn} onPress={() => router.push(`/plans?client=${client.slug}`)} activeOpacity={0.8}>
                <Icon name="edit" size={19} color="#fff" strokeWidth={1.9} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.heroId}>
            <Avatar init={client.initials} size={52} radius={15} variant="lime" />
            <View style={{ minWidth: 0, flex: 1 }}>
              <Text style={styles.heroName}>{client.name}</Text>
              <Text style={styles.heroSub}>
                {(client.program_label ?? '').toUpperCase()}
                {client.phase ? ` — ${client.phase.toUpperCase()}` : ''}
              </Text>
            </View>
          </View>

          <View style={styles.heroStats}>
            <View>
              <Text style={styles.bigPct}>
                {client.adherence}<Text style={styles.bigPctUnit}>%</Text>
              </Text>
              <Text style={styles.bigPctLabel}>PROGRAM ADHERENCE</Text>
            </View>
            <View style={styles.metricGroup}>
              {metrics.map((m, i) => (
                <View key={i} style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.metricVal}>
                    {m.value}<Text style={styles.metricUnit}> {m.unit}</Text>
                  </Text>
                  <Text style={styles.metricLabel}>{m.label.toUpperCase()}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Body */}
        <View style={styles.pad}>
          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionPrimary} onPress={() => router.push(`/plans?client=${client.slug}`)} activeOpacity={0.85}>
              <Icon name="dumbbell" size={19} color={Colors.lime} strokeWidth={2} />
              <Text style={styles.actionPrimaryText}>View program</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionSecondary} onPress={() => router.push(`/fuel?client=${client.slug}`)} activeOpacity={0.85}>
              <Icon name="nutrition" size={19} color={Colors.forest} strokeWidth={2} />
              <Text style={styles.actionSecondaryText}>Nutrition</Text>
            </TouchableOpacity>
          </View>

          <Panel
            title="Bodyweight"
            right={series?.weightDelta ? <Text style={styles.panelStat}>{series.weightDelta}</Text> : null}
          >
            {series && series.weight.length > 0 ? (
              <>
                <TrendChart values={series.weight} height={74} stroke={Colors.forest} fill={Colors.forest} fillOpacity={0.1} strokeWidth={3} />
                <View style={styles.trendFooter}>
                  <Text style={styles.trendFootText}>{series.weightStart} KG START</Text>
                  <Text style={styles.trendFootText}>{series.weightNow} KG NOW</Text>
                </View>
              </>
            ) : (
              <Text style={styles.panelEmpty}>No bodyweight logged yet.</Text>
            )}
          </Panel>

          <Panel
            title="Weekly volume"
            right={<Text style={styles.trendFootText}>SETS / WK</Text>}
          >
            {series && series.volume.length > 0 ? (
              <BarsChart values={series.volume} height={66} color="#dfe6e0" activeColor={Colors.forest} />
            ) : (
              <Text style={styles.panelEmpty}>No volume logged yet.</Text>
            )}
          </Panel>

          <Panel
            title="Recent PRs"
            right={<Icon name="trophy" size={18} color={Colors.ink3} strokeWidth={1.8} />}
          >
            {series && series.prs.length > 0 ? (
              series.prs.map((p, i) => (
                <View key={i} style={[styles.prRow, i > 0 && styles.prRowDivider]}>
                  <Text style={styles.prLift}>{p.lift}</Text>
                  <Text style={styles.prVal}>{p.value}</Text>
                  {p.delta && (
                    <View style={styles.prDelta}>
                      <Text style={styles.prDeltaText}>+{p.delta}</Text>
                    </View>
                  )}
                </View>
              ))
            ) : (
              <Text style={styles.panelEmpty}>No PRs yet.</Text>
            )}
          </Panel>
        </View>
      </ScrollView>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title={`Message ${firstName}`}>
        <View style={styles.sheetCard}>
          <View style={styles.sheetIcon}>
            <Icon name="chat" size={24} color={Colors.lime} strokeWidth={1.9} />
          </View>
          <Text style={styles.sheetTitle}>In-app messaging is coming soon</Text>
          <Text style={styles.sheetBody}>
            Coach ↔ client chat ships in a later phase. For now this is a placeholder.
          </Text>
        </View>
      </BottomSheet>
    </View>
  );
}

function Panel({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <View style={styles.panel}>
      <View style={styles.panelHead}>
        <Text style={styles.panelTitle}>{title.toUpperCase()}</Text>
        {right}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  center: { alignItems: 'center', justifyContent: 'center', gap: 10 },
  missing: { fontFamily: font(800), fontSize: 16, color: Colors.ink },
  missingLink: { fontFamily: font(800), fontSize: 14, color: Colors.forest },

  // Hero
  hero: {
    backgroundColor: Colors.forest,
    paddingHorizontal: 22,
    paddingBottom: 22,
    borderBottomLeftRadius: Radius.hero,
    borderBottomRightRadius: Radius.hero,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  glassBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroId: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroName: {
    fontFamily: font(800),
    fontSize: 23,
    letterSpacing: -0.46,
    color: '#fff',
  },
  heroSub: {
    fontFamily: font(800),
    fontSize: 11,
    letterSpacing: 0.66,
    color: Colors.lime,
    marginTop: 6,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  bigPct: {
    fontFamily: font(800),
    fontSize: 52,
    letterSpacing: -2,
    color: Colors.lime,
    lineHeight: 52,
  },
  bigPctUnit: { fontSize: 24 },
  bigPctLabel: {
    fontFamily: font(800),
    fontSize: 10,
    letterSpacing: 0.8,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 8,
  },
  metricGroup: {
    marginLeft: 'auto',
    flexDirection: 'row',
    gap: 16,
  },
  metricVal: {
    fontFamily: font(800),
    fontSize: 18,
    letterSpacing: -0.36,
    color: '#fff',
  },
  metricUnit: {
    fontFamily: font(700),
    fontSize: 11,
    color: 'rgba(255,255,255,0.55)',
  },
  metricLabel: {
    fontFamily: font(800),
    fontSize: 9,
    letterSpacing: 0.63,
    color: 'rgba(255,255,255,0.55)',
    marginTop: 3,
  },

  // Body
  pad: { paddingHorizontal: 20, paddingTop: 16 },
  actions: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  actionPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: Colors.forest,
    borderRadius: Radius.lg,
    paddingVertical: 13,
  },
  actionPrimaryText: { fontFamily: font(800), fontSize: 14, color: '#fff' },
  actionSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.lg,
    paddingVertical: 13,
  },
  actionSecondaryText: { fontFamily: font(800), fontSize: 14, color: Colors.ink },

  // Panels
  panel: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 12,
  },
  panelHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  panelTitle: {
    fontFamily: font(800),
    fontSize: 12,
    letterSpacing: 1.2,
    color: Colors.ink,
  },
  panelStat: {
    fontFamily: font(800),
    fontSize: 18,
    letterSpacing: -0.36,
    color: Colors.forest,
  },
  panelEmpty: { fontFamily: font(600), fontSize: 13, color: Colors.ink3, paddingVertical: 6 },
  trendFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  trendFootText: {
    fontFamily: font(800),
    fontSize: 10,
    letterSpacing: 0.6,
    color: Colors.ink3,
  },
  prRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 11,
  },
  prRowDivider: { borderTopWidth: 1, borderTopColor: Colors.line },
  prLift: { flex: 1, fontFamily: font(800), fontSize: 15, color: Colors.ink },
  prVal: { fontFamily: font(800), fontSize: 16, letterSpacing: -0.32, color: Colors.ink },
  prDelta: {
    backgroundColor: Colors.lime,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  prDeltaText: { fontFamily: font(800), fontSize: 11, color: Colors.forest },

  // Sheet
  sheetCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
  },
  sheetIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  sheetTitle: {
    fontFamily: font(800),
    fontSize: 16,
    color: Colors.ink,
    marginBottom: 4,
    textAlign: 'center',
  },
  sheetBody: {
    fontFamily: font(600),
    fontSize: 13.5,
    color: Colors.ink2,
    lineHeight: 20,
    textAlign: 'center',
  },
});
