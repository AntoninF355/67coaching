import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/avatar';
import { BarsChart } from '@/components/bars-chart';
import { Icon } from '@/components/icon';
import { DATA, nameToId, type SessionStatus } from '@/constants/data';
import { Colors, Radius, font } from '@/constants/theme';

const statusSidebarColor: Record<SessionStatus, string> = {
  done: Colors.forest2,
  next: Colors.lime,
  soon: Colors.line,
};

const statusBadgeStyle: Record<SessionStatus, { bg: string; fg: string; label: string }> = {
  done: { bg: Colors.foresttint, fg: Colors.forest, label: 'Done' },
  next: { bg: Colors.forest,     fg: Colors.lime,   label: 'Next' },
  soon: { bg: '#eef0ed',         fg: Colors.ink2,   label: 'Booked' },
};

export default function TodayScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const router = useRouter();
  const open = (name: string) => {
    const id = nameToId[name];
    if (id) router.push(`/clients/${id}`);
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 72 + bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ─────────────────────────────────────────── */}
        <View style={[styles.hero, { paddingTop: top + 6 }]}>
          {/* Header row */}
          <View style={styles.htop}>
            <View>
              <Text style={styles.eyebrow}>THU · JUN 4</Text>
              <Text style={styles.htitle}>Let's go, Alex.</Text>
            </View>
            <Avatar init="AM" size={44} radius={13} variant="lime" />
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            {[
              { n: '24', label: 'Active',    hi: false },
              { n: String(DATA.stats.sessionsToday), label: 'Sessions', hi: true },
              { n: String(DATA.stats.pendingCheckins), label: 'To review', hi: false },
            ].map((s, i) => (
              <View
                key={i}
                style={[
                  styles.statCell,
                  i < 2 && styles.statCellDivider,
                ]}
              >
                <Text style={[styles.statNum, s.hi && { color: Colors.lime }]}>{s.n}</Text>
                <Text style={styles.statLabel}>{s.label.toUpperCase()}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Content ──────────────────────────────────────── */}
        <View style={styles.pad}>
          {/* Today's lineup */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>TODAY'S LINEUP</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>5 booked</Text>
            </View>
          </View>

          {DATA.schedule.map((s, i) => {
            const badge = statusBadgeStyle[s.status];
            return (
              <TouchableOpacity
                key={i}
                activeOpacity={0.85}
                onPress={() => open(s.client)}
                style={[
                  styles.card,
                  styles.sessionCard,
                  s.status === 'next' && { borderColor: Colors.forest },
                ]}
              >
                <View style={[styles.sessionSidebar, { backgroundColor: statusSidebarColor[s.status] }]} />
                <View style={styles.sessionInner}>
                  <View style={styles.sessionTime}>
                    <Text style={styles.sessionTimeNum}>{s.time}</Text>
                    <Text style={styles.sessionAmpm}>{s.ampm}</Text>
                  </View>
                  <View style={styles.dividerV} />
                  <Avatar init={s.init} size={34} radius={10} variant="tint" />
                  <View style={styles.sessionMeta}>
                    <Text style={styles.sessionClient}>{s.client}</Text>
                    <Text style={styles.sessionType}>{s.type.toUpperCase()}</Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.badgeText, { color: badge.fg }]}>{badge.label}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}

          {/* This week */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>THIS WEEK</Text>
            <Text style={styles.sectionLink}>73 sessions</Text>
          </View>

          <View style={[styles.card, { padding: 15 }]}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartLabel}>SESSIONS COMPLETED</Text>
              <Text style={styles.chartSubLabel}>Mon–Sun</Text>
            </View>
            <BarsChart
              values={DATA.week}
              labels={DATA.weekLabels}
              height={78}
              color="#dfe6e0"
              activeColor={Colors.forest}
              activeIndex={3}
              labelColor={Colors.ink3}
            />
          </View>

          {/* Needs you */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>NEEDS YOU</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>3</Text>
            </View>
          </View>

          {DATA.attention.map((a, i) => (
            <TouchableOpacity
              key={i}
              activeOpacity={0.85}
              onPress={() => open(a.who)}
              style={[styles.card, styles.attentionCard]}
            >
              <View style={styles.flameIcon}>
                <Icon name="flame" size={18} color={Colors.lime} strokeWidth={2} />
              </View>
              <View style={styles.attentionMeta}>
                <Text style={styles.attentionWho}>{a.who}</Text>
                <Text style={styles.attentionWhat}>{a.what.toUpperCase()}</Text>
              </View>
              <Text style={styles.attentionTag}>{a.tag.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.bg,
  },

  // ── Hero
  hero: {
    backgroundColor: Colors.forest,
    paddingHorizontal: 22,
    paddingBottom: 22,
    borderBottomLeftRadius: Radius.hero,
    borderBottomRightRadius: Radius.hero,
  },
  htop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 6,
  },
  eyebrow: {
    fontFamily: font(800),
    fontSize: 11,
    letterSpacing: 1.54,
    textTransform: 'uppercase',
    color: Colors.lime,
  },
  htitle: {
    fontFamily: font(800),
    fontSize: 27,
    letterSpacing: -0.54,
    lineHeight: 30,
    color: '#fff',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 20,
  },
  statCell: {
    flex: 1,
    paddingRight: 16,
    marginRight: 16,
  },
  statCellDivider: {
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.14)',
  },
  statNum: {
    fontFamily: font(800),
    fontSize: 30,
    letterSpacing: -0.9,
    lineHeight: 30,
    color: '#fff',
  },
  statLabel: {
    fontFamily: font(800),
    fontSize: 10.5,
    letterSpacing: 0.84,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.6)',
    marginTop: 6,
  },

  // ── Content
  pad: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 22,
  },
  sectionTitle: {
    fontFamily: font(800),
    fontSize: 13,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: Colors.ink,
  },
  sectionLink: {
    fontFamily: font(800),
    fontSize: 12,
    letterSpacing: 0.48,
    textTransform: 'uppercase',
    color: Colors.ink3,
  },
  countBadge: {
    backgroundColor: Colors.lime,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  countBadgeText: {
    fontFamily: font(800),
    fontSize: 11,
    letterSpacing: 0.44,
    color: Colors.forest,
  },

  // ── Cards
  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: 10,
  },
  sessionCard: {
    flexDirection: 'row',
    alignItems: 'stretch',
    padding: 0,
  },
  sessionSidebar: {
    width: 5,
  },
  sessionInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  sessionTime: {
    alignItems: 'center',
    minWidth: 36,
  },
  sessionTimeNum: {
    fontFamily: font(800),
    fontSize: 18,
    letterSpacing: -0.36,
    lineHeight: 18,
    color: Colors.ink,
  },
  sessionAmpm: {
    fontFamily: font(800),
    fontSize: 9.5,
    letterSpacing: 0.76,
    textTransform: 'uppercase',
    color: Colors.ink3,
    marginTop: 2,
  },
  dividerV: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: Colors.line,
  },
  sessionMeta: {
    flex: 1,
    minWidth: 0,
  },
  sessionClient: {
    fontFamily: font(800),
    fontSize: 15.5,
    letterSpacing: -0.155,
    color: Colors.ink,
  },
  sessionType: {
    fontFamily: font(600),
    fontSize: 12,
    letterSpacing: 0.36,
    textTransform: 'uppercase',
    color: Colors.ink2,
    marginTop: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontFamily: font(800),
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  // ── Bar chart card
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  chartLabel: {
    fontFamily: font(800),
    fontSize: 12,
    letterSpacing: 0.96,
    textTransform: 'uppercase',
    color: Colors.ink2,
  },
  chartSubLabel: {
    fontFamily: font(800),
    fontSize: 11,
    color: Colors.ink3,
  },

  // ── Attention cards
  attentionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  flameIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: Colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attentionMeta: {
    flex: 1,
    minWidth: 0,
  },
  attentionWho: {
    fontFamily: font(800),
    fontSize: 14.5,
    color: Colors.ink,
  },
  attentionWhat: {
    fontFamily: font(600),
    fontSize: 12,
    letterSpacing: 0.36,
    textTransform: 'uppercase',
    color: Colors.ink2,
    marginTop: 1,
  },
  attentionTag: {
    fontFamily: font(800),
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: Colors.ink3,
  },
});
