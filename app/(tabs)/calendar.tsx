import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/avatar';
import { Icon } from '@/components/icon';
import { Colors, Radius, font } from '@/constants/theme';
import { currentWeek, formatClockUTC } from '@/lib/datetime';
import { useWeekSchedule } from '@/hooks/use-schedule';

const WEEK = currentWeek();

function railColor(st: 'done' | 'next' | 'soon') {
  return st === 'done' ? Colors.forest2 : st === 'next' ? Colors.lime : Colors.forest;
}

export default function CalendarScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const router = useRouter();
  const [day, setDay] = useState(WEEK.todayIndex);

  const { data } = useWeekSchedule();
  const sessions = data?.byDay[day] ?? [];

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: top + 8, paddingBottom: 72 + bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ marginBottom: 16 }}>
          <Text style={styles.eyebrow}>{data?.monthLabel ?? ''}</Text>
          <Text style={styles.title}>Schedule</Text>
        </View>

        {/* Week strip */}
        <View style={styles.weekStrip}>
          {WEEK.labels.map((d, i) => {
            const on = day === i;
            const isToday = i === WEEK.todayIndex;
            return (
              <TouchableOpacity
                key={i}
                activeOpacity={0.8}
                onPress={() => setDay(i)}
                style={[styles.weekCell, on ? styles.weekCellOn : styles.weekCellOff]}
              >
                <Text style={[styles.weekDow, { color: on ? 'rgba(255,255,255,0.6)' : Colors.ink3 }]}>{d[0]}</Text>
                <Text style={[styles.weekDate, { color: on ? '#fff' : Colors.ink }]}>{WEEK.dates[i]}</Text>
                <View
                  style={[
                    styles.weekDot,
                    { backgroundColor: isToday ? (on ? Colors.lime : Colors.forest) : 'transparent' },
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Day heading */}
        <View style={styles.dayHead}>
          <Text style={styles.dayHeadText}>
            {day === WEEK.todayIndex ? 'Today' : WEEK.labels[day]}, Jun {WEEK.dates[day]}
          </Text>
          <View style={styles.countBadge}>
            <View style={styles.countDot} />
            <Text style={styles.countText}>{sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}</Text>
          </View>
        </View>

        {sessions.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Icon name="calendar" size={23} color={Colors.forest} strokeWidth={1.8} />
            </View>
            <Text style={styles.emptyTitle}>No sessions booked</Text>
            <Text style={styles.emptyBody}>A clear day — tap + to open a slot.</Text>
          </View>
        ) : (
          sessions.map((ss) => {
            const { time, ampm } = formatClockUTC(ss.starts_at);
            return (
              <TouchableOpacity
                key={ss.id}
                style={styles.sessionRow}
                onPress={() => ss.client?.slug && router.push(`/clients/${ss.client.slug}`)}
                activeOpacity={0.85}
              >
                <View style={styles.sessionTime}>
                  <Text style={styles.sessionTimeNum}>{time}</Text>
                  <Text style={styles.sessionAmpm}>{ampm}</Text>
                </View>
                <View style={[styles.sessionRail, { backgroundColor: railColor(ss.status) }]} />
                <View style={styles.sessionCard}>
                  <Avatar init={ss.client?.initials ?? '?'} size={36} radius={10} variant="tint" />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.sessionClient}>{ss.client?.name ?? 'Unknown'}</Text>
                    <Text style={styles.sessionType}>{ss.type.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.sessionDur}>50m</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  eyebrow: { fontFamily: font(800), fontSize: 11, letterSpacing: 1.54, color: Colors.ink3 },
  title: { fontFamily: font(800), fontSize: 28, letterSpacing: -0.7, color: Colors.ink, marginTop: 4 },

  weekStrip: { flexDirection: 'row', gap: 6, marginBottom: 18 },
  weekCell: { flex: 1, alignItems: 'center', paddingTop: 10, paddingBottom: 9, borderRadius: 13, gap: 5, borderWidth: 1 },
  weekCellOn: { backgroundColor: Colors.forest, borderColor: Colors.forest },
  weekCellOff: { backgroundColor: Colors.card, borderColor: Colors.line },
  weekDow: { fontFamily: font(800), fontSize: 10.5, letterSpacing: 0.4, textTransform: 'uppercase' },
  weekDate: { fontFamily: font(800), fontSize: 16, letterSpacing: -0.32 },
  weekDot: { width: 5, height: 5, borderRadius: 3 },

  dayHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 },
  dayHeadText: { fontFamily: font(800), fontSize: 17, letterSpacing: -0.17, color: Colors.ink },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.foresttint,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  countDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.forest },
  countText: { fontFamily: font(800), fontSize: 10, letterSpacing: 0.5, textTransform: 'uppercase', color: Colors.forest },

  emptyCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.lg,
    paddingVertical: 36,
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: Colors.foresttint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },
  emptyTitle: { fontFamily: font(800), fontSize: 16, color: Colors.ink, marginBottom: 4 },
  emptyBody: { fontFamily: font(600), fontSize: 13.5, color: Colors.ink2, textAlign: 'center' },

  sessionRow: { flexDirection: 'row', alignItems: 'stretch', gap: 13, marginBottom: 12 },
  sessionTime: { width: 52, alignItems: 'flex-end', paddingTop: 4 },
  sessionTimeNum: { fontFamily: font(800), fontSize: 16, letterSpacing: -0.32, color: Colors.ink },
  sessionAmpm: { fontFamily: font(800), fontSize: 9.5, letterSpacing: 0.57, color: Colors.ink3, marginTop: 1 },
  sessionRail: { width: 4, borderRadius: 3 },
  sessionCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    minWidth: 0,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  sessionClient: { fontFamily: font(800), fontSize: 15, letterSpacing: -0.15, color: Colors.ink },
  sessionType: { fontFamily: font(700), fontSize: 11.5, letterSpacing: 0.35, color: Colors.ink2, marginTop: 1 },
  sessionDur: { fontFamily: font(800), fontSize: 11, color: Colors.ink3 },
});
