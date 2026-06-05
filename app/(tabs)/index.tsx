import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';

import { Avatar } from '@/components/avatar';
import { BarsChart } from '@/components/bars-chart';
import { Icon } from '@/components/icon';
import { Colors, Radius, font } from '@/constants/theme';
import { useAuth } from '@/lib/auth';
import { useAttention } from '@/hooks/use-attention';
import { useClients } from '@/hooks/use-clients';
import { useProfile } from '@/hooks/use-profile';
import { useTodaySessions } from '@/hooks/use-today-sessions';
import { useWeekSessions } from '@/hooks/use-week-sessions';

type SessionStatus = 'done' | 'next' | 'soon';

const statusSidebarColor: Record<SessionStatus, string> = {
  done: Colors.forest2,
  next: Colors.lime,
  soon: Colors.line,
};

const statusBadgeStyle: Record<SessionStatus, { bg: string; fg: string; label: string }> = {
  done: { bg: Colors.foresttint, fg: Colors.forest, label: 'Done' },
  next: { bg: Colors.forest, fg: Colors.lime, label: 'Next' },
  soon: { bg: '#eef0ed', fg: Colors.ink2, label: 'Booked' },
};

// Sessions are seeded as wall-clock times (UTC). Format in UTC so what we show
// matches what was scheduled, regardless of the device's timezone.
function formatTime(iso: string): { time: string; ampm: string } {
  const d = new Date(iso);
  let h = d.getUTCHours();
  const m = d.getUTCMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return { time: `${h}:${String(m).padStart(2, '0')}`, ampm };
}

const todayEyebrow = new Date()
  .toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  .replace(',', ' ·')
  .toUpperCase();

export default function TodayScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { signOut } = useAuth();

  const profile = useProfile();
  const clients = useClients();
  const sessions = useTodaySessions();
  const attention = useAttention();
  const week = useWeekSessions();

  const onRefresh = useCallback(() => {
    queryClient.invalidateQueries();
  }, [queryClient]);

  const refreshing =
    sessions.isFetching || clients.isFetching || attention.isFetching || week.isFetching;

  const openClient = (slug?: string | null) => {
    if (slug) router.push(`/clients/${slug}`);
  };

  const firstName = profile.data?.name?.split(' ')[0] ?? 'coach';
  const initials = profile.data?.initials || 'AM';

  // First-load spinner (before any cached data exists).
  if (sessions.isLoading && clients.isLoading) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={Colors.forest} />
      </View>
    );
  }

  const error = sessions.error ?? clients.error ?? attention.error ?? week.error;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 72 + bottom + 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.forest} />
        }
      >
        {/* ── Hero ─────────────────────────────────────────── */}
        <View style={[styles.hero, { paddingTop: top + 6 }]}>
          <View style={styles.htop}>
            <View>
              <Text style={styles.eyebrow}>{todayEyebrow}</Text>
              <Text style={styles.htitle}>Let&apos;s go, {firstName}.</Text>
            </View>
            {/* Long-press to sign out (temporary, until a profile screen exists). */}
            <TouchableOpacity onLongPress={signOut} activeOpacity={0.8} delayLongPress={500}>
              <Avatar init={initials} size={44} radius={13} variant="lime" />
            </TouchableOpacity>
          </View>

          <View style={styles.statsRow}>
            {[
              { n: String(clients.data?.length ?? 0), label: 'Active', hi: false },
              { n: String(sessions.data?.length ?? 0), label: 'Sessions', hi: true },
              { n: String(attention.data?.length ?? 0), label: 'To review', hi: false },
            ].map((s, i) => (
              <View key={i} style={[styles.statCell, i < 2 && styles.statCellDivider]}>
                <Text style={[styles.statNum, s.hi && { color: Colors.lime }]}>{s.n}</Text>
                <Text style={styles.statLabel}>{s.label.toUpperCase()}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Content ──────────────────────────────────────── */}
        <View style={styles.pad}>
          {error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>Couldn&apos;t load your data. Pull to retry.</Text>
            </View>
          )}

          {/* Today's lineup */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>TODAY&apos;S LINEUP</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{sessions.data?.length ?? 0} booked</Text>
            </View>
          </View>

          {sessions.data?.length === 0 && (
            <Text style={styles.empty}>No sessions scheduled today.</Text>
          )}

          {sessions.data?.map((s) => {
            const badge = statusBadgeStyle[s.status];
            const { time, ampm } = formatTime(s.starts_at);
            return (
              <TouchableOpacity
                key={s.id}
                activeOpacity={0.85}
                onPress={() => openClient(s.client?.slug)}
                style={[
                  styles.card,
                  styles.sessionCard,
                  s.status === 'next' && { borderColor: Colors.forest },
                ]}
              >
                <View style={[styles.sessionSidebar, { backgroundColor: statusSidebarColor[s.status] }]} />
                <View style={styles.sessionInner}>
                  <View style={styles.sessionTime}>
                    <Text style={styles.sessionTimeNum}>{time}</Text>
                    <Text style={styles.sessionAmpm}>{ampm}</Text>
                  </View>
                  <View style={styles.dividerV} />
                  <Avatar init={s.client?.initials ?? '?'} size={34} radius={10} variant="tint" />
                  <View style={styles.sessionMeta}>
                    <Text style={styles.sessionClient}>{s.client?.name ?? 'Unknown'}</Text>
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
            <Text style={styles.sectionLink}>{week.data?.total ?? 0} sessions</Text>
          </View>

          <View style={[styles.card, { padding: 15 }]}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartLabel}>SESSIONS</Text>
              <Text style={styles.chartSubLabel}>Mon–Sun</Text>
            </View>
            <BarsChart
              values={week.data?.values ?? [0, 0, 0, 0, 0, 0, 0]}
              labels={week.data?.labels ?? ['M', 'T', 'W', 'T', 'F', 'S', 'S']}
              height={78}
              color="#dfe6e0"
              activeColor={Colors.forest}
              activeIndex={week.data?.todayIndex ?? 0}
              labelColor={Colors.ink3}
            />
          </View>

          {/* Needs you */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>NEEDS YOU</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{attention.data?.length ?? 0}</Text>
            </View>
          </View>

          {attention.data?.length === 0 && (
            <Text style={styles.empty}>You&apos;re all caught up. 🎉</Text>
          )}

          {attention.data?.map((a) => (
            <TouchableOpacity
              key={a.id}
              activeOpacity={0.85}
              onPress={() => openClient(a.client?.slug)}
              style={[styles.card, styles.attentionCard]}
            >
              <View style={styles.flameIcon}>
                <Icon name="flame" size={18} color={Colors.lime} strokeWidth={2} />
              </View>
              <View style={styles.attentionMeta}>
                <Text style={styles.attentionWho}>{a.client?.name ?? 'Client'}</Text>
                <Text style={styles.attentionWhat}>{a.what.toUpperCase()}</Text>
              </View>
              {a.tag && <Text style={styles.attentionTag}>{a.tag.toUpperCase()}</Text>}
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
  center: { alignItems: 'center', justifyContent: 'center' },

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
  errorBanner: {
    backgroundColor: Colors.bad.bg,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 14,
  },
  errorText: { fontFamily: font(700), fontSize: 13, color: Colors.bad.text },
  empty: {
    fontFamily: font(600),
    fontSize: 13.5,
    color: Colors.ink3,
    paddingVertical: 8,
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
