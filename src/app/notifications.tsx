import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dayKey, Note, NoteKind, useStore } from '@/lib/store';
import { Art } from '@/ui/art';
import { AlertOctagonLine, FireLine, MailboxLine, NotificationLine } from '@/ui/icons';
import { BackPill } from '@/ui/primitives';
import { c, f, t } from '@/ui/theme';

const kinds: Record<NoteKind, { bg: string; icon: (color: string) => React.ReactNode; fg: string }> = {
  opening: { bg: '#DCF4E4', fg: '#16A34A', icon: (fg) => <Art name="navJobs" width={24} height={24} color={fg} /> },
  roadmap: { bg: '#DEECFF', fg: '#2563EB', icon: (fg) => <Art name="navRoad" width={24} height={24} color={fg} /> },
  info: { bg: '#F0E8FF', fg: c.accent500, icon: (fg) => <MailboxLine size={24} color={fg} /> },
  streak: { bg: '#FFECD6', fg: '#EA580C', icon: (fg) => <FireLine size={24} color={fg} /> },
};
// Kept for withdrawn-resource notes once resources ship.
export const warnKind = { bg: '#FFF3CD', fg: '#CA8A04', icon: (fg: string) => <AlertOctagonLine size={24} color={fg} /> };

function ago(iso: string, now = new Date()) {
  const d = new Date(iso);
  const mins = Math.round((now.getTime() - d.getTime()) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m`;
  if (dayKey(d) === dayKey(now)) return `${Math.round(mins / 60)}h`;
  const days = Math.round((new Date(dayKey(now)).getTime() - new Date(dayKey(d)).getTime()) / 86400000);
  return days === 1 ? 'Yesterday' : `${days} days ago`;
}

/** Consecutive active days ending yesterday (today not done yet). */
function streakBeforeToday(activity: string[]) {
  let n = 0;
  const d = new Date();
  for (;;) {
    d.setDate(d.getDate() - 1);
    if (!activity.includes(dayKey(d))) return n;
    n += 1;
  }
}

// Figma "M · Notifications · all / unread / all caught up" (2300:43896, 2300:43969, 2300:44015).
export default function Notifications() {
  const insets = useSafeAreaInsets();
  const { notes, activity, pathway, readNote, readAllNotes } = useStore();
  const [tab, setTab] = useState<'all' | 'unread'>('all');

  const list = useMemo(() => {
    const out: Note[] = [...notes];
    const streak = streakBeforeToday(activity);
    if (pathway && streak >= 2 && !activity.includes(dayKey())) {
      out.unshift({
        id: 'streak',
        kind: 'streak',
        title: 'Keep your streak going',
        body: `You are on a ${streak}-day streak. One step keeps it alive.`,
        at: new Date().toISOString(),
        read: true,
        href: '/roadmap',
      });
    }
    return tab === 'unread' ? out.filter((n) => !n.read) : out;
  }, [notes, activity, pathway, tab]);

  const today = list.filter((n) => dayKey(new Date(n.at)) === dayKey());
  const earlier = list.filter((n) => dayKey(new Date(n.at)) !== dayKey());
  const unread = notes.some((n) => !n.read);

  const open = (n: Note) => {
    if (n.id !== 'streak') readNote(n.id);
    if (n.href) router.push(n.href as Href);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.white }}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: insets.bottom + 24, gap: 16, flexGrow: 1 }}>
      <BackPill onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text accessibilityRole="header" style={s.h}>
          Notifications
        </Text>
        {unread ? (
          <Text accessibilityRole="button" onPress={readAllNotes} style={[t.sm, { color: c.accent600 }]}>
            Mark all read
          </Text>
        ) : null}
      </View>

      <View style={s.segments} accessibilityRole="tablist">
        {(['all', 'unread'] as const).map((k) => {
          const on = tab === k;
          return (
            <Pressable
              key={k}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => setTab(k)}
              style={[s.segment, on && s.segmentOn]}>
              <Text style={[t.sm, { color: on ? c.grey900 : c.grey600 }]}>{k === 'all' ? 'All' : 'Unread'}</Text>
            </Pressable>
          );
        })}
      </View>

      {list.length ? (
        <>
          {[
            ['Today', today],
            ['Earlier', earlier],
          ].map(([label, items]) =>
            (items as Note[]).length ? (
              <View key={label as string} style={s.group}>
                <Text style={s.groupLabel}>{label as string}</Text>
                {(items as Note[]).map((n) => {
                  const k = kinds[n.kind];
                  return (
                    <Pressable
                      key={n.id}
                      accessibilityRole="button"
                      accessibilityLabel={`${n.read ? '' : 'Unread. '}${n.title}. ${n.body}`}
                      onPress={() => open(n)}
                      style={({ pressed }) => [s.row, !n.read && { backgroundColor: '#FAF6FF' }, pressed && { opacity: 0.7 }]}>
                      <View style={[s.icon, { backgroundColor: k.bg }]}>{k.icon(k.fg)}</View>
                      <View style={{ flex: 1, gap: 6 }}>
                        <View style={{ gap: 2 }}>
                          <Text style={s.title}>{n.title}</Text>
                          <Text style={t.smRegular}>{n.body}</Text>
                        </View>
                        <Text style={[t.xsRegular, { color: c.grey600 }]}>{ago(n.at)}</Text>
                      </View>
                      {!n.read ? <View style={s.dot} /> : null}
                    </Pressable>
                  );
                })}
              </View>
            ) : null,
          )}
        </>
      ) : (
        <View style={s.empty}>
          <View style={s.bell}>
            <NotificationLine size={24} color={c.accent500} />
          </View>
          <Text style={[t.lg, { textAlign: 'center' }]}>You are all caught up</Text>
          <Text style={[t.smRegular, { textAlign: 'center', maxWidth: 280 }]}>
            New openings, roadmap changes and replies to your feedback show up here.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  h: { flex: 1, fontFamily: f.heading, fontSize: 24, lineHeight: 30, color: c.grey900 },
  segments: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 12, backgroundColor: c.grey50 },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 8 },
  segmentOn: { backgroundColor: c.white, boxShadow: '0px 1px 1.5px rgba(0,0,0,0.08)' },
  group: { borderWidth: 1, borderColor: c.grey100, borderRadius: 16, overflow: 'hidden' },
  groupLabel: { fontFamily: f.medium, fontSize: 13, lineHeight: 18, color: c.grey600, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: f.medium, fontSize: 15, lineHeight: 20, color: c.grey900 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: c.accent500, marginTop: 6 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingBottom: 80 },
  bell: { width: 64, height: 64, borderRadius: 16, backgroundColor: c.accent50, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
});
