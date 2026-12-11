import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { careerById, careers } from '@/lib/careers';
import { useGate } from '@/lib/gate';
import { pathFor, progressOf } from '@/lib/paths';
import { useStore } from '@/lib/store';
import { Art } from '@/ui/art';
import { ArrowRightLine, CheckCircleFill } from '@/ui/icons';
import { Bar, Button, Tag } from '@/ui/primitives';
import { Screen } from '@/ui/screen';
import { c, f, t } from '@/ui/theme';

// Figma "M · 1 · Pathway overview" (2881:10576 nothing started, 2881:10719 in progress)
// and "B13 · Skill check · No active pathway (pick a career)".

type Tab = 'overview' | 'tasks' | 'progress';

export default function Roadmap() {
  const { mode, pathway } = useStore();
  if (mode !== 'member') return <SignedOut />;
  if (!pathway) return <PickCareer />;
  return <Overview />;
}

function Overview() {
  const { pathway, toggleStep, skillChecks } = useStore();
  const [tab, setTab] = useState<Tab>('overview');
  const career = careerById(pathway!.careerId)!;
  const path = pathFor(career.id)!;
  const p = progressOf(path, pathway!.done, pathway!.startStep);
  const check = skillChecks[career.id];
  const allDone = p.doneCount === p.total;
  const openStep = (id: string) => router.push({ pathname: '/roadmap/step/[id]', params: { id } });

  return (
    <Screen>
      <View style={[s.hero, { backgroundColor: '#FFF7F5', borderColor: '#FFE0D8' }]}>
        <View style={[s.heroIcon, { backgroundColor: career.tint }]}>
          <Art name={career.icon} width={56} height={56} />
        </View>
        <Text accessibilityRole="header" style={s.heroTitle} numberOfLines={2}>
          {career.name}
        </Text>
      </View>

      <View style={s.tabs} accessibilityRole="tablist">
        {(
          [
            ['overview', 'Overview'],
            ['tasks', 'Practice tasks'],
            ['progress', 'Progress'],
          ] as const
        ).map(([key, label]) => {
          const on = tab === key;
          return (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => setTab(key)}
              style={[s.tab, on && s.tabOn]}>
              <Text style={[s.tabText, on && { color: c.accent600 }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>

      {tab === 'overview' ? (
        <>
          {p.next && !allDone ? (
            <View style={s.upNext}>
              <Text style={s.upNextLabel}>{p.doneCount === 0 ? 'Start here' : 'Up next'}</Text>
              <View style={{ gap: 4 }}>
                <Text style={s.upNextTitle}>
                  Step {p.next.n} · {p.next.title}
                </Text>
                <Text style={t.smRegular}>
                  {path.stages.find((st) => st.steps.includes(p.next!))?.title} · 1 practice task
                </Text>
              </View>
              <Button
                label={p.doneCount === 0 ? `Start step ${p.next.n}` : `Continue step ${p.next.n}`}
                size="md"
                onPress={() => openStep(p.next!.id)}
              />
            </View>
          ) : (
            <View style={s.upNext}>
              <Text style={s.upNextLabel}>All steps done</Text>
              <Text style={s.upNextTitle}>You marked every step complete.</Text>
              <Text style={t.smRegular}>Keep your portfolio up to date, and check Opportunities for roles.</Text>
            </View>
          )}

          <View style={s.card}>
            <View style={{ padding: 16, gap: 4 }}>
              <Text style={s.cardTitle}>Your roadmap</Text>
              <Text style={[t.smRegular, { lineHeight: 18 }]}>
                Do the steps in order. Later steps build on earlier ones, but you can look ahead.
              </Text>
            </View>
            {p.stages.map(({ stage, done, total, status }, i) => {
              const current = status === 'progress';
              return (
                <View key={stage.title}>
                  <View style={s.rule} />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Stage ${i + 1}, ${stage.title}. ${done} of ${total} steps complete`}
                    onPress={() => openStep((stage.steps.find((st) => !pathway!.done.includes(st.id)) ?? stage.steps[0]).id)}
                    style={({ pressed }) => [s.stage, current && { backgroundColor: '#FAF7FF' }, pressed && { opacity: 0.7 }]}>
                    <View style={s.row}>
                      <View style={s.num}>
                        <Text style={s.numText}>{i + 1}</Text>
                      </View>
                      <Text style={s.stageTitle}>{stage.title}</Text>
                      <Tag
                        label={status === 'done' ? 'Done' : current ? 'In Progress' : 'Not started'}
                        tone={status === 'done' ? 'green' : current ? 'blue' : 'grey'}
                      />
                    </View>
                    <Text style={t.smRegular}>{stage.summary}</Text>
                    <Bar value={done / total} color={status === 'done' ? c.accent600 : c.accent500} />
                    <Text style={s.meta}>
                      {done} of {total} steps complete
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <OverallProgress done={p.doneCount} total={p.total} />
        </>
      ) : tab === 'tasks' ? (
        <View style={{ gap: 8 }}>
          {p.steps.map((st) => {
            const isDone = pathway!.done.includes(st.id);
            return (
              <Pressable
                key={st.id}
                accessibilityRole="button"
                onPress={() => openStep(st.id)}
                style={({ pressed }) => [s.task, pressed && { opacity: 0.7 }]}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={s.meta}>Step {st.n} · {st.title}</Text>
                  <Text style={[t.mdRegular, { color: c.grey900, lineHeight: 22 }]}>{st.task}</Text>
                </View>
                {isDone ? <CheckCircleFill size={22} color={c.green500} /> : <ArrowRightLine size={20} color={c.grey300} />}
              </Pressable>
            );
          })}
        </View>
      ) : (
        <>
          <OverallProgress done={p.doneCount} total={p.total} />
          <View style={[s.card, { padding: 16, gap: 10 }]}>
            <Text style={s.cardTitle}>Skill check</Text>
            {check ? (
              <Text style={t.smRegular}>
                You marked {Object.values(check).filter((a) => a === 'have').length} of {Object.keys(check).length} skills as Have.
                You chose to start at step {pathway!.startStep}.
              </Text>
            ) : (
              <Text style={t.smRegular}>You skipped the skill check and started at step 1.</Text>
            )}
            <Button
              label={check ? 'Retake skill check' : 'Take the skill check'}
              variant="secondary"
              size="md"
              onPress={() => router.push({ pathname: '/skill-check', params: { career: career.id } })}
            />
          </View>
          <View style={[s.card, { padding: 16, gap: 10 }]}>
            <Text style={s.cardTitle}>Completed steps</Text>
            {p.doneCount === 0 ? (
              <Text style={t.smRegular}>Nothing yet. Steps you mark complete show up here.</Text>
            ) : (
              p.steps
                .filter((st) => pathway!.done.includes(st.id))
                .map((st) => (
                  <View key={st.id} style={s.row}>
                    <CheckCircleFill size={18} color={c.green500} />
                    <Text style={[t.smRegular, { flex: 1, color: c.grey800 }]}>
                      Step {st.n} · {st.title}
                    </Text>
                    <Text
                      accessibilityRole="button"
                      onPress={() => toggleStep(st.id)}
                      style={[t.xs, { color: c.accent600 }]}>
                      Undo
                    </Text>
                  </View>
                ))
            )}
          </View>
          <Text
            accessibilityRole="button"
            onPress={() => router.navigate('/explore')}
            style={[t.sm, { color: c.accent600, textAlign: 'center', paddingVertical: 8 }]}>
            Switch to a different career
          </Text>
        </>
      )}
    </Screen>
  );
}

function OverallProgress({ done, total }: { done: number; total: number }) {
  return (
    <View style={[s.card, { padding: 16, gap: 10 }]}>
      <View style={s.row}>
        <Text style={s.stageTitle}>Overall progress</Text>
        <Tag label="Self-reported" tone="grey" />
      </View>
      <Text style={{ fontFamily: f.medium, fontSize: 20, lineHeight: 26, color: c.grey900 }}>
        {done} of {total} steps complete
      </Text>
      <Bar value={done / total} />
      <Text style={[t.xsRegular, { color: c.grey600 }]}>
        Progress counts the steps you mark complete. We do not check that you finished them.
      </Text>
    </View>
  );
}

/** B13: no active pathway yet, so the user picks a career to check against. */
function PickCareer() {
  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <Text accessibilityRole="header" style={t.h5}>
          Start a pathway
        </Text>
        <Text style={t.smRegular}>
          Pick a career. A short skill check suggests where to start, so you skip what you already know.
        </Text>
      </View>
      <View style={{ gap: 8 }}>
        {careers.map((cr) => (
          <Pressable
            key={cr.id}
            accessibilityRole="button"
            accessibilityLabel={`Check my skills for ${cr.name}`}
            onPress={() => router.push({ pathname: '/skill-check', params: { career: cr.id } })}
            style={({ pressed }) => [s.pick, pressed && { backgroundColor: c.surface }]}>
            <Art name={cr.icon} width={44} height={44} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[t.md, { color: c.grey900, letterSpacing: 0 }]}>{cr.name}</Text>
              <Text style={t.smRegular} numberOfLines={1}>
                {cr.blurb}
              </Text>
            </View>
            <ArrowRightLine size={20} color={c.accent600} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

function SignedOut() {
  const gate = useGate();
  return (
    <Screen>
      <Text accessibilityRole="header" style={t.h5}>
        Your pathway
      </Text>
      <View style={[s.upNext, { gap: 8 }]}>
        <Text style={s.upNextTitle}>A roadmap for the career you pick</Text>
        <Text style={t.smRegular}>
          Steps in order, a practice task for each, and progress you can come back to. Your roadmap is saved to your account.
        </Text>
        <Button label="Sign in to start" size="md" onPress={() => gate('pathway')} style={{ marginTop: 4 }} />
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { borderWidth: 1, borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroIcon: { width: 56, height: 56, borderRadius: 13.5, overflow: 'hidden' },
  heroTitle: { flex: 1, fontFamily: f.heading, fontSize: 22, lineHeight: 28, letterSpacing: -0.44, color: '#121212' },
  tabs: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: c.grey100 },
  tab: { paddingHorizontal: 2, paddingVertical: 11, borderBottomWidth: 2, borderColor: 'transparent', marginBottom: -1 },
  tabOn: { borderColor: c.accent500 },
  tabText: { fontFamily: f.medium, fontSize: 14, lineHeight: 20, color: '#5C5C5C' },
  upNext: { backgroundColor: c.accent50, borderWidth: 1, borderColor: c.accent100, borderRadius: 20, padding: 16, gap: 12 },
  upNextLabel: { fontFamily: f.medium, fontSize: 13, lineHeight: 18, color: c.accent600 },
  upNextTitle: { fontFamily: f.medium, fontSize: 18, lineHeight: 22, color: '#121212' },
  card: { backgroundColor: c.white, borderWidth: 1, borderColor: c.grey100, borderRadius: 20, overflow: 'hidden' },
  cardTitle: { fontFamily: f.medium, fontSize: 18, lineHeight: 24, color: '#121212' },
  rule: { height: 1, backgroundColor: c.divider },
  stage: { paddingHorizontal: 16, paddingVertical: 14, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  num: { width: 28, height: 28, borderRadius: 8, backgroundColor: c.accent50, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: f.medium, fontSize: 13, lineHeight: 16, color: c.accent600 },
  stageTitle: { fontFamily: f.medium, fontSize: 16, lineHeight: 22, color: '#121212', flexShrink: 1 },
  meta: { fontFamily: f.regular, fontSize: 13, lineHeight: 18, color: '#5C5C5C' },
  task: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: c.grey100, borderRadius: 16, padding: 14 },
  pick: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: c.grey100, borderRadius: 20, padding: 14 },
});
