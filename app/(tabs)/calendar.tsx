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
import { Colors, Radius, font } from '@/constants/theme';
import { addDays, currentWeek, formatClockUTC, toDateStr } from '@/lib/datetime';
import { useClients } from '@/hooks/use-clients';
import { useWeekSchedule } from '@/hooks/use-schedule';
import { useCreateSession } from '@/hooks/use-session-mutations';

const WEEK = currentWeek();

// 24h slots offered when booking; stored/shown as UTC wall-clock.
const TIME_SLOTS = ['06:00', '07:00', '08:00', '09:00', '12:00', '17:00', '18:00', '19:00'];
const TYPE_PRESETS = ['Strength · Upper', 'Strength · Lower', 'Conditioning', 'Mobility', 'Assessment'];

/** "18:00" -> "6:00 PM" */
function fmtSlot(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function railColor(st: 'done' | 'next' | 'soon') {
  return st === 'done' ? Colors.forest2 : st === 'next' ? Colors.lime : Colors.forest;
}

export default function CalendarScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const router = useRouter();
  const [day, setDay] = useState(WEEK.todayIndex);

  const { data } = useWeekSchedule();
  const sessions = data?.byDay[day] ?? [];

  // Booking form.
  const { data: clients } = useClients();
  const create = useCreateSession();
  const [open, setOpen] = useState(false);
  const [clientId, setClientId] = useState<string | null>(null);
  const [type, setType] = useState('');
  const [time, setTime] = useState('18:00');
  const [formError, setFormError] = useState<string | null>(null);

  const targetDate = toDateStr(addDays(WEEK.monday, day));
  const dayLabel = day === WEEK.todayIndex ? 'Today' : `${WEEK.labels[day]}, Jun ${WEEK.dates[day]}`;

  const openSheet = () => {
    setFormError(null);
    setOpen(true);
  };

  const submit = () => {
    setFormError(null);
    if (!clientId) {
      setFormError('Pick a client.');
      return;
    }
    if (!type.trim()) {
      setFormError('Add a session type.');
      return;
    }
    create.mutate(
      { clientId, date: targetDate, time, type },
      {
        onSuccess: () => {
          setOpen(false);
          setClientId(null);
          setType('');
          setTime('18:00');
        },
        onError: (e) => setFormError(e instanceof Error ? e.message : 'Could not book the session.'),
      },
    );
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: top + 8, paddingBottom: 72 + bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>{data?.monthLabel ?? ''}</Text>
            <Text style={styles.title}>Schedule</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} activeOpacity={0.8} onPress={openSheet}>
            <Icon name="plus" size={22} color={Colors.forest} strokeWidth={2.4} />
          </TouchableOpacity>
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
          <TouchableOpacity style={styles.emptyCard} activeOpacity={0.85} onPress={openSheet}>
            <View style={styles.emptyIcon}>
              <Icon name="calendar" size={23} color={Colors.forest} strokeWidth={1.8} />
            </View>
            <Text style={styles.emptyTitle}>No sessions booked</Text>
            <Text style={styles.emptyBody}>A clear day — tap to book a slot.</Text>
          </TouchableOpacity>
        ) : (
          sessions.map((ss) => {
            const { time, ampm } = formatClockUTC(ss.starts_at);
            return (
              <TouchableOpacity
                key={ss.id}
                style={styles.sessionRow}
                onPress={() => ss.client?.slug && router.push(`/client/${ss.client.slug}`)}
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

      {/* Book a session */}
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Book a session">
        <View style={styles.bookDay}>
          <Icon name="calendar" size={15} color={Colors.forest} strokeWidth={2} />
          <Text style={styles.bookDayText}>{dayLabel}</Text>
        </View>

        <Text style={styles.formLabel}>CLIENT</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.clientRow}>
          {(clients ?? []).map((c) => {
            const on = c.id === clientId;
            return (
              <TouchableOpacity
                key={c.id}
                activeOpacity={0.8}
                onPress={() => setClientId(c.id)}
                style={[styles.clientChip, on && styles.clientChipOn]}
              >
                <Avatar init={c.initials} size={30} radius={9} variant={on ? 'lime' : 'tint'} />
                <Text style={[styles.clientChipText, on && { color: '#fff' }]} numberOfLines={1}>
                  {c.name.split(' ')[0]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Text style={[styles.formLabel, { marginTop: 14 }]}>TYPE</Text>
        <TextInput
          value={type}
          onChangeText={setType}
          placeholder="Strength · Upper"
          placeholderTextColor={Colors.ink3}
          style={styles.formInput}
        />
        <View style={styles.presetRow}>
          {TYPE_PRESETS.map((p) => (
            <TouchableOpacity key={p} activeOpacity={0.8} onPress={() => setType(p)} style={styles.preset}>
              <Text style={styles.presetText}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.formLabel, { marginTop: 14 }]}>TIME</Text>
        <View style={styles.presetRow}>
          {TIME_SLOTS.map((t) => {
            const on = t === time;
            return (
              <TouchableOpacity
                key={t}
                activeOpacity={0.8}
                onPress={() => setTime(t)}
                style={[styles.slot, on && styles.slotOn]}
              >
                <Text style={[styles.slotText, on && styles.slotTextOn]}>{fmtSlot(t)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {formError && <Text style={styles.formErr}>{formError}</Text>}

        <TouchableOpacity
          style={[styles.bookBtn, create.isPending && { opacity: 0.6 }]}
          onPress={submit}
          disabled={create.isPending}
          activeOpacity={0.85}
        >
          {create.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.bookBtnText}>Book session</Text>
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
  eyebrow: { fontFamily: font(800), fontSize: 11, letterSpacing: 1.54, color: Colors.ink3 },
  title: { fontFamily: font(800), fontSize: 28, letterSpacing: -0.7, color: Colors.ink, marginTop: 4 },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: Colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },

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

  // Booking sheet
  bookDay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    backgroundColor: Colors.foresttint,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 16,
  },
  bookDayText: { fontFamily: font(800), fontSize: 12.5, letterSpacing: -0.1, color: Colors.forest },
  formLabel: { fontFamily: font(800), fontSize: 10.5, letterSpacing: 1, color: Colors.ink3, marginBottom: 8 },
  clientRow: { gap: 8, paddingRight: 4 },
  clientChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 12,
    paddingLeft: 6,
    paddingRight: 13,
    paddingVertical: 6,
  },
  clientChipOn: { backgroundColor: Colors.forest, borderColor: Colors.forest },
  clientChipText: { fontFamily: font(800), fontSize: 13.5, color: Colors.ink, maxWidth: 90 },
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
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 9 },
  preset: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  presetText: { fontFamily: font(700), fontSize: 12.5, color: Colors.ink2 },
  slot: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  slotOn: { backgroundColor: Colors.forest, borderColor: Colors.forest },
  slotText: { fontFamily: font(800), fontSize: 12.5, color: Colors.ink2 },
  slotTextOn: { color: '#fff' },
  formErr: { fontFamily: font(600), fontSize: 13, color: Colors.bad.text, marginTop: 12 },
  bookBtn: {
    backgroundColor: Colors.forest,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  bookBtnText: { fontFamily: font(800), fontSize: 15, color: '#fff' },
});
