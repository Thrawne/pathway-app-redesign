import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { careerById } from '@/lib/careers';
import { pathFor, progressOf } from '@/lib/paths';
import { dayKey, useStore } from '@/lib/store';
import { Art } from '@/ui/art';
import { ArrowRightLine, CheckFill, FolderOpenFill, TrophyLine } from '@/ui/icons';
import { Bar, Button, Panel, Sheet } from '@/ui/primitives';
import { Screen } from '@/ui/screen';
import { c, f, t } from '@/ui/theme';

// Figma "Dashboard - new user" (2315:48092) + "analytics notice (first visit)" (2315:48774).
// Once a pathway is started it becomes the active "Dashboard" (2315:47392).

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
}

export default function Home() {
  const store = useStore();
  const { mode, profile, saved, viewed, analyticsAsked, setAnalytics, signOut, pathway, skillChecks, activity, notes } = store;
  const unreadNotes = notes.filter((n) => !n.read).length;
  const [account, setAccount] = useState(false);

  if (mode !== 'member') return <GuestHome />;

  const career = pathway ? careerById(pathway.careerId) : undefined;
  const path = pathway ? pathFor(pathway.careerId) : undefined;
  const prog = pathway && path ? progressOf(path, pathway.done, pathway.startStep) : undefined;
  const checked = Object.keys(skillChecks).length > 0;
  const workedToday = activity.includes(dayKey());
  const openStep = (id: string) => router.push({ pathname: '/roadmap/step/[id]', params: { id } });

  const goals = prog?.next
    ? [
        { label: 'Make progress on your pathway', xp: 30, done: workedToday, go: () => openStep(prog.next!.id) },
        { label: 'Check your skills', xp: 30, done: checked, go: () => router.push({ pathname: '/skill-check', params: { career: pathway!.careerId } }) },
        { label: 'Save a career to compare', xp: 10, done: saved.length > 0, go: () => router.navigate('/explore') },
      ]
    : [
        { label: 'Explore a pathway', xp: 30, done: viewed.length > 0, go: () => router.navigate('/explore') },
        { label: 'Take a skill check', xp: 30, done: checked, go: () => router.navigate('/roadmap') },
        { label: 'Save a career to compare', xp: 10, done: saved.length > 0, go: () => router.navigate('/explore') },
      ];

  const trophies = [
    { name: 'Skill check taken', art: 'trophyGreen', won: checked },
    { name: 'First step complete', art: 'trophyPurple', won: (prog?.doneCount ?? 0) >= 1 },
    { name: 'First stage complete', art: 'trophyYellow', won: !!prog?.stages.some((st) => st.status === 'done') },
    { name: 'Five steps complete', art: 'trophyOrange', won: (prog?.doneCount ?? 0) >= 5 },
    { name: 'Pathway complete', art: 'trophyPurple', won: !!prog && prog.doneCount === prog.total },
  ] as const;

  return (
    <Screen gap={0}>
      <View style={s.header}>
        <Text accessibilityRole="header" style={s.greeting}>
          {greeting()},{'\n'}
          {profile?.firstName ?? 'there'}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            accessibilityHint={unreadNotes ? `${unreadNotes} unread` : undefined}
            onPress={() => router.push('/notifications')}
            style={s.bell}>
            <Art name="bell" width={20} height={20} />
            {unreadNotes ? <View style={s.bellDot} /> : null}
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Account" onPress={() => setAccount(true)}>
            <Art name="avatar" width={40} height={40} />
          </Pressable>
        </View>
      </View>

      <View style={{ gap: 12, marginTop: 20 }}>
        <View style={{ gap: 8 }}>
          {prog ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Current progress ${Math.round(prog.ratio * 100)} percent. Open roadmap`}
              onPress={() => router.navigate('/roadmap')}
              style={s.progress}>
              <Art name="cubesProgress" width={142} height={172} style={{ position: 'absolute', right: 0, top: 0 }} />
              <View style={{ gap: 4 }}>
                <Text style={[t.sm, { color: c.grey600 }]}>Current progress</Text>
                <Text style={s.pct}>{Math.round(prog.ratio * 100)}%</Text>
              </View>
              <View style={{ gap: 12, maxWidth: 200 }}>
                <Bar value={prog.ratio} track={c.white} />
                {prog.next ? (
                  <Pressable accessibilityRole="link" onPress={() => openStep(prog.next!.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Text style={[t.sm, { color: c.accent600 }]} numberOfLines={1}>
                      Continue with step {prog.next.n}
                    </Text>
                    <ArrowRightLine size={18} color={c.accent600} />
                  </Pressable>
                ) : (
                  <Text style={[t.sm, { color: c.accent600 }]}>Every step marked complete</Text>
                )}
              </View>
            </Pressable>
          ) : (
            <View style={s.progress}>
              <Art name="cubesProgress" width={142} height={172} style={{ position: 'absolute', right: 0, top: 0 }} />
              <Text style={s.progressTitle}>Your pathway{'\n'}starts here!</Text>
              <Button
                label="Build my pathway"
                size="md"
                onPress={() => router.navigate('/roadmap')}
                style={{ alignSelf: 'flex-start', height: 40, borderRadius: 12 }}
              />
            </View>
          )}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Stat label="Pathways" value={pathway ? 1 : 0} bg="#FFF8EB" border="#FFE3AF" art="statPathways" />
            <Stat label="Lanes Completed" value={prog?.stages.filter((st) => st.status === 'done').length ?? 0} bg="#FFEAF4" border="#FFD5FC" art="statLanes" />
          </View>
        </View>

        <Panel title="Today’s Goals">
          <View style={s.inner}>
            <Week activity={activity} />
            <View style={{ gap: 4 }}>
              {goals.map((g) => (
                <Pressable
                  key={g.label}
                  accessibilityRole="button"
                  accessibilityState={{ checked: g.done }}
                  onPress={g.go}
                  style={({ pressed }) => [s.goal, pressed && { opacity: 0.7 }]}>
                  {g.done ? (
                    <View style={s.checkDone}>
                      <View style={s.checkDot} />
                    </View>
                  ) : (
                    <View style={s.checkTodo} />
                  )}
                  <Text
                    numberOfLines={1}
                    style={[t.sm, { flex: 1, color: c.grey900, letterSpacing: 0.14 }, g.done && { color: c.grey500, textDecorationLine: 'line-through' }]}>
                    {g.label}
                  </Text>
                  <View style={s.xp}>
                    <Text style={s.xpText}>+{g.xp} XP</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        </Panel>

        <Panel title="Current Projects">
          {prog?.next && career ? (
            <View style={[s.inner, { gap: 12 }]}>
              <View style={{ gap: 4 }}>
                <Text style={[t.md, { color: c.grey900, letterSpacing: 0 }]}>{prog.next.title}</Text>
                <Text style={t.smRegular}>{prog.next.task}</Text>
              </View>
              <View style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={[t.xs, { color: c.grey500 }]}>{career.name} pathway</Text>
                  <Text style={[t.xs, { color: c.grey500 }]}>{Math.round(prog.ratio * 100)}%</Text>
                </View>
                <Bar value={prog.ratio} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Button label="Continue" size="md" onPress={() => openStep(prog.next!.id)} style={{ height: 40, flex: 1 }} />
                {prog.total - prog.doneCount > 1 ? (
                  <Text style={[t.sm, { color: c.grey500 }]}>+{prog.total - prog.doneCount - 1} more</Text>
                ) : null}
              </View>
            </View>
          ) : (
          <View style={[s.inner, { alignItems: 'center', gap: 8, paddingVertical: 24 }]}>
            <FolderOpenFill size={32} color={c.accent400} />
            <Text style={[t.md, { letterSpacing: 0 }]}>No projects yet</Text>
            <Text style={[t.sm, { textAlign: 'center' }]}>Your current projects, progress, and feedback will show up here.</Text>
            <Button label="Explore careers" variant="secondary" size="md" onPress={() => router.navigate('/explore')} style={{ height: 40, marginTop: 8 }} />
          </View>
          )}
        </Panel>

        <Panel title="Activity">
          <Heatmap activity={activity} />
        </Panel>

        <Panel title="Trophies">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <TrophyLine size={24} color="#FFC107" />
            <Text style={{ fontFamily: f.medium, fontSize: 24, lineHeight: 28, letterSpacing: -0.24, color: c.ink }}>
              {trophies.filter((tr) => tr.won).length}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {trophies.map((tr) => (
              <View key={tr.name} style={s.badge} accessibilityLabel={`${tr.name}${tr.won ? '' : ', locked'}`}>
                <Art name={tr.won ? tr.art : 'trophyLocked'} width={47} height={47} />
              </View>
            ))}
          </View>
        </Panel>
      </View>

      <Sheet
        visible={!analyticsAsked}
        onClose={() => setAnalytics(true)}
        title="Help us improve Pathway"
        body="We count which screens people open and which buttons they use, without your name or anything you type. It tells us what to fix first.">
        <View style={{ gap: 12 }}>
          <Text style={[t.xs, { color: c.grey500 }]}>You can change this any time in Settings, Privacy and data.</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="Turn it off" variant="secondary" size="md" onPress={() => setAnalytics(false)} style={{ flex: 1 }} />
            <Button label="Keep it on" size="md" onPress={() => setAnalytics(true)} style={{ flex: 1 }} />
          </View>
        </View>
      </Sheet>

      <Sheet visible={account} onClose={() => setAccount(false)} title={`${profile?.firstName ?? ''} ${profile?.lastName ?? ''}`.trim()} body={profile?.email}>
        <Button
          label="Sign out"
          variant="secondary"
          size="md"
          onPress={() => {
            setAccount(false);
            signOut();
            router.replace('/auth/login');
          }}
        />
      </Sheet>
    </Screen>
  );
}

function Stat({ label, value, bg, border, art }: { label: string; value: number; bg: string; border: string; art: 'statPathways' | 'statLanes' }) {
  return (
    <View style={[s.stat, { backgroundColor: bg, borderColor: border }]}>
      <Art name={art} width={97} height={78} style={{ position: 'absolute', left: 79, top: 41 }} />
      <Text style={[t.sm, { color: c.grey500 }]}>{label}</Text>
      <Text style={s.statValue}>{value}</Text>
    </View>
  );
}

function Week({ activity }: { activity: string[] }) {
  const now = new Date();
  const today = (now.getDay() + 6) % 7; // Monday = 0
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {DAYS.map((d, i) => {
        const isToday = i === today;
        const date = new Date(now);
        date.setDate(now.getDate() - today + i);
        const done = activity.includes(dayKey(date));
        return (
          <View key={d} style={{ alignItems: 'center', gap: 6 }} accessibilityLabel={`${d}${isToday ? ', today' : ''}`}>
            <View style={[s.day, done ? s.dayDone : isToday ? s.dayToday : null]}>
              {done ? <CheckFill size={16} color={c.white} /> : null}
            </View>
            <Text style={[s.dayLabel, isToday && { color: c.accent700 }]}>{d}</Text>
          </View>
        );
      })}
    </View>
  );
}

/** 7-row contribution grid for the last 20 weeks with month labels underneath. */
function Heatmap({ activity }: { activity: string[] }) {
  const weeks = 20;
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7) - (weeks - 1) * 7);
  const cellDay = (w: number, d: number) => {
    const x = new Date(monday);
    x.setDate(monday.getDate() + w * 7 + d);
    return x;
  };
  const active = activity.length;
  const months = useMemo(() => {
    const out: { label: string; col: number }[] = [];
    const now = new Date();
    for (let w = 0; w < weeks; w++) {
      const d = new Date(now);
      d.setDate(now.getDate() - (weeks - 1 - w) * 7);
      const label = d.toLocaleString('en', { month: 'short' });
      if (!out.length || out[out.length - 1].label !== label) out.push({ label, col: w });
    }
    return out;
  }, []);
  return (
    <View style={{ gap: 8 }} accessibilityLabel={`Activity for the last 20 weeks. ${active ? `${active} active days.` : 'No activity yet.'}`}>
      <View style={{ flexDirection: 'row', gap: 3 }}>
        {Array.from({ length: weeks }, (_, w) => (
          <View key={w} style={{ flex: 1, gap: 3 }}>
            {Array.from({ length: 7 }, (_, d) => {
              const day = cellDay(w, d);
              const on = activity.includes(dayKey(day));
              return <View key={d} style={[s.cell, on && { backgroundColor: c.accent400 }, day > now && { opacity: 0 }]} />;
            })}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {months.slice(-5).map((m) => (
          <Text key={m.label} style={[t.xs, { color: c.grey500 }]}>
            {m.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

function GuestHome() {
  return (
    <Screen>
      <Text accessibilityRole="header" style={s.greeting}>
        Welcome to{'\n'}Pathway
      </Text>
      <View style={s.progress}>
        <Art name="cubesProgress" width={142} height={172} style={{ position: 'absolute', right: 0, top: 0 }} />
        <Text style={s.progressTitle}>Your pathway{'\n'}starts here!</Text>
        <Text style={[t.sm, { maxWidth: 200 }]}>Create an account to get a roadmap, daily goals and trophies.</Text>
      </View>
      <View style={{ gap: 8 }}>
        <Button label="Create account" size="md" onPress={() => router.push('/auth/create')} />
        <Button label="Sign in" variant="secondary" size="md" onPress={() => router.push('/auth/login')} />
      </View>
      <Text style={[t.sm, { textAlign: 'center' }]}>
        Browsing careers stays open to everyone.{' '}
        <Text onPress={() => router.navigate('/explore')} style={{ color: c.accent500 }}>
          Explore careers
        </Text>
      </Text>
    </Screen>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting: { fontFamily: f.heading, fontSize: 24, lineHeight: 26, letterSpacing: -0.48, color: c.ink, flex: 1 },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 200,
    borderWidth: 1,
    borderColor: c.grey200,
    backgroundColor: c.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: { position: 'absolute', top: 8, right: 9, width: 8, height: 8, borderRadius: 4, backgroundColor: c.accent500, borderWidth: 1.5, borderColor: c.white },
  progress: { backgroundColor: c.accent50, borderRadius: 20, padding: 16, minHeight: 172, justifyContent: 'space-between', overflow: 'hidden', gap: 12 },
  pct: { fontFamily: f.medium, fontSize: 40, lineHeight: 44, letterSpacing: -0.8, color: c.ink },
  progressTitle: { fontFamily: f.medium, fontSize: 24, lineHeight: 28, letterSpacing: -0.24, color: c.ink },
  stat: { flex: 1, height: 120, borderWidth: 1, borderRadius: 16, padding: 16, justifyContent: 'space-between', overflow: 'hidden' },
  statValue: { fontFamily: f.medium, fontSize: 24, lineHeight: 28, letterSpacing: -0.24, color: c.ink },
  inner: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.grey50, borderRadius: 8, padding: 12, gap: 16 },
  day: { width: 32, height: 32, borderRadius: 18, backgroundColor: c.grey100, alignItems: 'center', justifyContent: 'center' },
  dayDone: { backgroundColor: c.accent500 },
  dayToday: { backgroundColor: c.accent100, borderWidth: 2, borderColor: c.accent500 },
  dayLabel: { fontFamily: f.medium, fontSize: 12, letterSpacing: -0.12, color: c.grey300 },
  goal: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.white, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 12 },
  checkTodo: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderStyle: 'dashed', borderColor: c.grey100 },
  checkDone: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: c.accent500, alignItems: 'center', justifyContent: 'center' },
  checkDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: c.accent500 },
  xp: { backgroundColor: c.accent50, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  xpText: { fontFamily: f.medium, fontSize: 13, letterSpacing: -0.13, color: c.accent500 },
  cell: { aspectRatio: 1, borderRadius: 2, backgroundColor: c.grey50 },
  badge: { flex: 1, aspectRatio: 1, borderRadius: 999, backgroundColor: '#F3F3F3', alignItems: 'center', justifyContent: 'center' },
});
