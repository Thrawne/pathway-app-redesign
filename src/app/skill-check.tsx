import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { careerById } from '@/lib/careers';
import { allSteps, pathFor } from '@/lib/paths';
import { Answer, useStore } from '@/lib/store';
import { ArrowRightLine, InfoLine, LeftLine, RightLine } from '@/ui/icons';
import { BackPill, Button, Tag } from '@/ui/primitives';
import { c, f, t } from '@/ui/theme';

// Figma "Mobile · Skill check": B2 Explainer, B3 Mark each skill, B5 Result and suggested starting point.

const options: { key: Answer; label: string; bg: string; fg: string }[] = [
  { key: 'have', label: 'Have', bg: c.greenBg, fg: '#007739' },
  { key: 'notyet', label: 'Not yet', bg: c.amberBg, fg: '#CC9A06' },
  { key: 'notsure', label: 'Not sure', bg: '#D4EEFE', fg: '#196796' },
];

export default function SkillCheck() {
  const { career: careerId } = useLocalSearchParams<{ career: string }>();
  const insets = useSafeAreaInsets();
  const career = careerById(careerId);
  const path = pathFor(careerId);
  const { skillChecks, saveSkillCheck, startPathway, pathway } = useStore();

  const [phase, setPhase] = useState<'intro' | 'mark' | 'result'>('intro');
  const [group, setGroup] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>(skillChecks[careerId] ?? {});

  const close = () => (router.canGoBack() ? router.back() : router.replace('/roadmap'));

  const result = useMemo(() => {
    if (!path) return null;
    const skills = path.skills.flatMap((g) => g.skills);
    const count = (a: Answer) => skills.filter((sk) => (answers[sk.name] ?? 'notsure') === a).length;
    const gaps = skills.filter((sk) => answers[sk.name] !== 'have').sort((a, b) => a.step - b.step);
    const steps = allSteps(path);
    const start = gaps.length ? gaps[0].step : Math.min(steps.length, Math.max(...skills.map((sk) => sk.step)) + 1);
    const covered = skills.filter((sk) => answers[sk.name] === 'have' && sk.step < start).map((sk) => sk.name);
    return { have: count('have'), notyet: count('notyet'), notsure: count('notsure'), gaps, start, startStep: steps[start - 1], covered };
  }, [answers, path]);

  if (!career || !path || !result) {
    return (
      <View style={[s.root, { paddingTop: insets.top + 18, paddingHorizontal: 16 }]}>
        <BackPill onPress={close} />
        <Text style={[t.lg, { marginTop: 16 }]}>There’s no reviewed skill list for this career yet.</Text>
      </View>
    );
  }

  const begin = (step: number) => {
    saveSkillCheck(career.id, answers);
    startPathway(career.id, step);
    router.dismissTo('/roadmap');
  };

  const replacing = pathway && pathway.careerId !== career.id ? careerById(pathway.careerId)?.name : undefined;

  /* ---------- B2 Explainer ---------- */
  if (phase === 'intro') {
    return (
      <View style={s.root}>
        <ScrollView contentContainerStyle={[s.body, { paddingTop: insets.top + 18 }]}>
          <BackPill onPress={close} />
          <View style={{ gap: 4 }}>
            <Text style={s.kicker}>{career.name}</Text>
            <Text accessibilityRole="header" style={t.h5}>
              Check your skills
            </Text>
            <Text style={s.lead}>
              Mark what you can already do. We’ll suggest where to start on the roadmap, so you can skip what you know.
            </Text>
          </View>
          <View style={s.facts}>
            {[
              `${path.skills.flatMap((g) => g.skills).length} skills, about 2 minutes`,
              'Self-reported. It is not a test or a certification.',
              'You can change your answers any time.',
            ].map((line) => (
              <View key={line} style={{ flexDirection: 'row', gap: 10 }}>
                <View style={s.bullet} />
                <Text style={[t.smRegular, { flex: 1, color: c.grey700 }]}>{line}</Text>
              </View>
            ))}
          </View>
          {replacing ? (
            <View style={s.hint}>
              <InfoLine size={20} color={c.grey500} />
              <Text style={[s.lead, { flex: 1 }]}>
                Starting this pathway replaces your current one, {replacing}. Its progress is cleared.
              </Text>
            </View>
          ) : null}
        </ScrollView>
        <View style={[s.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Button label="Skip, start at step 1" variant="secondary" size="md" onPress={() => begin(1)} style={{ flex: 1 }} />
            <Button label="Start" size="md" onPress={() => setPhase('mark')} style={{ flex: 1 }} iconRight={<ArrowRightLine size={20} color={c.white} />} />
          </View>
        </View>
      </View>
    );
  }

  /* ---------- B3 Mark each skill ---------- */
  if (phase === 'mark') {
    const g = path.skills[group];
    const last = group === path.skills.length - 1;
    return (
      <View style={s.root}>
        <ScrollView contentContainerStyle={[s.body, { paddingTop: insets.top + 18 }]}>
          <BackPill onPress={() => (group > 0 ? setGroup(group - 1) : setPhase('intro'))} />
          <View style={{ gap: 4 }}>
            <Text style={s.kicker}>{career.name}</Text>
            <Text accessibilityRole="header" style={t.h5}>
              {g.title}
            </Text>
            <Text style={s.lead}>Choose what you can do. Not sure is a fine answer.</Text>
          </View>
          <View style={s.skills}>
            {g.skills.map((sk, i) => (
              <View key={sk.name}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: c.grey100 }} /> : null}
                <View style={{ padding: 12, gap: 12 }}>
                  <View style={{ gap: 4 }}>
                    <Text style={[t.md, { color: c.grey900, letterSpacing: 0 }]}>{sk.name}</Text>
                    <Text style={t.smRegular}>{sk.desc}</Text>
                  </View>
                  <View style={s.seg} accessibilityRole="radiogroup" accessibilityLabel={sk.name}>
                    {options.map((o) => {
                      const on = answers[sk.name] === o.key;
                      return (
                        <Pressable
                          key={o.key}
                          accessibilityRole="radio"
                          accessibilityState={{ checked: on }}
                          accessibilityLabel={o.label}
                          onPress={() => setAnswers((a) => ({ ...a, [sk.name]: o.key }))}
                          style={[s.segOpt, on && { backgroundColor: o.bg }]}>
                          <Text style={[s.segText, on && { color: o.fg }]}>{o.label}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>
            ))}
          </View>
          <View style={s.hint}>
            <InfoLine size={20} color={c.grey500} />
            <Text style={[s.lead, { flex: 1 }]}>
              Have means you could do it on a real project without looking everything up. Not yet means you are still learning. Not sure is fine too.
            </Text>
          </View>
        </ScrollView>
        <View style={[s.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={s.pager}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous group"
              disabled={group === 0}
              onPress={() => setGroup(group - 1)}
              style={[s.pagerBtn, group === 0 && { opacity: 0.4 }]}>
              <LeftLine size={24} color={c.grey800} />
            </Pressable>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <Text style={[t.md, { color: c.grey900, letterSpacing: 0 }]}>{g.title}</Text>
              <Text style={[t.xs, { color: '#919191' }]}>
                {group + 1} of {path.skills.length}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next group"
              disabled={last}
              onPress={() => setGroup(group + 1)}
              style={[s.pagerBtn, last && { opacity: 0.4 }]}>
              <RightLine size={24} color={c.grey800} />
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Button
              label="Save and exit"
              variant="secondary"
              size="md"
              onPress={() => {
                saveSkillCheck(career.id, answers);
                close();
              }}
              style={{ flex: 1 }}
            />
            <Button
              label={last ? 'See result' : 'Continue'}
              size="md"
              onPress={() => (last ? setPhase('result') : setGroup(group + 1))}
              iconRight={<ArrowRightLine size={20} color={c.white} />}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    );
  }

  /* ---------- B5 Result and suggested starting point ---------- */
  const { start, startStep, gaps, covered } = result;
  return (
    <View style={s.root}>
      <ScrollView contentContainerStyle={[s.body, { paddingTop: insets.top + 18, paddingBottom: insets.bottom + 32 }]}>
        <BackPill onPress={() => setPhase('mark')} />
        <View style={{ gap: 4 }}>
          <Text style={s.kicker}>{career.name}</Text>
          <Text accessibilityRole="header" style={t.h5}>
            Your current proficiency...
          </Text>
          <Text style={s.lead}>Based on what you told us. Self-reported, not a test or a certification.</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(
            [
              ['Have', result.have, c.greenBg, '#009E4D'],
              ['Not yet', result.notyet, c.amberBg, '#CC9A06'],
              ['Not sure', result.notsure, c.grey100, c.grey600],
            ] as const
          ).map(([label, n, bg, fg]) => (
            <View key={label} style={s.count} accessibilityLabel={`${label}: ${n}`}>
              <View style={{ backgroundColor: bg, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 4, alignSelf: 'flex-start' }}>
                <Text style={{ fontFamily: f.medium, fontSize: 12, lineHeight: 16, color: fg }}>{label}</Text>
              </View>
              <Text style={s.countNum}>{n}</Text>
            </View>
          ))}
        </View>

        {gaps.length ? (
          <>
            <View style={{ gap: 2 }}>
              <Text style={s.sectionTitle}>Skill gaps, in roadmap order</Text>
              <Text style={[t.xsRegular, { color: c.grey500, fontSize: 13, lineHeight: 18 }]}>
                Each gap links to the step where you’ll learn it.
              </Text>
            </View>
            {gaps.map((sk, i) => {
              const st = allSteps(path)[sk.step - 1];
              const a = answers[sk.name] ?? 'notsure';
              return (
                <View key={sk.name} style={s.gap}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={s.gapNum}>
                      <Text style={{ fontFamily: f.medium, fontSize: 14, color: c.accent500 }}>{i + 1}</Text>
                    </View>
                    <Text style={[t.md, { flex: 1, color: c.grey900, letterSpacing: 0, lineHeight: 22 }]}>{sk.name}</Text>
                    <Tag label={a === 'notyet' ? 'Not yet' : 'Not sure'} tone={a === 'notyet' ? 'grey' : 'amber'} />
                  </View>
                  <Text style={t.smRegular}>{sk.why}</Text>
                  <Text style={[t.sm, { color: c.accent600 }]}>
                    Step {st.n} · {st.title} →
                  </Text>
                </View>
              );
            })}
          </>
        ) : (
          <View style={s.gap}>
            <Text style={s.sectionTitle}>No gaps in this list</Text>
            <Text style={t.smRegular}>You marked every skill as Have. The later steps still help you build a portfolio.</Text>
          </View>
        )}

        <View style={[s.gap, { backgroundColor: c.surface, borderRadius: 20, gap: 12 }]}>
          <Tag label="Suggestion based on your answers" tone="accent" />
          <Text style={s.sectionTitle}>
            Start at step {start}, {startStep.title}
          </Text>
          <Text style={t.smRegular}>
            {start === 1
              ? 'Why: the first steps cover skills you marked Not yet or Not sure.'
              : `Why: you marked ${list(covered)} as Have, and step${start > 2 ? 's' : ''} ${start > 2 ? `1 to ${start - 1} cover` : '1 covers'} ${covered.length > 1 ? 'those' : 'that'}.`}
          </Text>
          <Button label={`Start at step ${start}`} size="md" onPress={() => begin(start)} />
          {start > 1 ? <Button label="Start at step 1" variant="secondary" size="md" onPress={() => begin(1)} /> : null}
          {start > 1 ? (
            <Text style={[t.xsRegular, { color: c.grey500, fontSize: 13, lineHeight: 18 }]}>
              Earlier steps stay open and marked incomplete. Nothing is marked done for you.
            </Text>
          ) : null}
        </View>
        <Button label="Edit my answers" variant="secondary" size="md" onPress={() => { setGroup(0); setPhase('mark'); }} />
      </ScrollView>
    </View>
  );
}

const list = (xs: string[]) => (xs.length <= 1 ? xs[0] ?? 'nothing' : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.white },
  body: { paddingHorizontal: 16, paddingBottom: 24, gap: 16 },
  kicker: { fontFamily: f.medium, fontSize: 14, lineHeight: 16, letterSpacing: 0.14, color: c.accent500 },
  lead: { fontFamily: f.regular, fontSize: 14, lineHeight: 20, letterSpacing: 0.14, color: c.grey500 },
  facts: { borderWidth: 1, borderColor: c.grey100, borderRadius: 16, padding: 16, gap: 12 },
  bullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: c.accent400, marginTop: 7 },
  skills: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.grey100, borderRadius: 12, overflow: 'hidden' },
  seg: { flexDirection: 'row', gap: 2, padding: 3, backgroundColor: c.white, borderWidth: 1, borderColor: c.grey100, borderRadius: 11 },
  segOpt: { flex: 1, alignItems: 'center', paddingVertical: 7, borderRadius: 8 },
  segText: { fontFamily: f.medium, fontSize: 14, lineHeight: 20, color: c.grey500 },
  hint: { flexDirection: 'row', gap: 8, padding: 12, borderRadius: 12, backgroundColor: c.grey50, borderWidth: 1, borderColor: c.grey100 },
  footer: { paddingHorizontal: 16, paddingTop: 8, gap: 8, backgroundColor: c.white },
  pager: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.grey50,
    backgroundColor: c.white,
    boxShadow: '0px 10px 16px 1px rgba(0,0,0,0.12)',
  },
  pagerBtn: { padding: 8, borderRadius: 60, backgroundColor: c.surface, borderWidth: 1, borderColor: '#E7E8E9' },
  count: { flex: 1, borderWidth: 1, borderColor: c.grey100, borderRadius: 16, padding: 12, gap: 32 },
  countNum: { fontFamily: f.medium, fontSize: 24, lineHeight: 28, letterSpacing: -0.24, color: c.ink },
  sectionTitle: { fontFamily: f.medium, fontSize: 18, lineHeight: 25, color: c.grey900 },
  gap: { borderWidth: 1, borderColor: c.grey100, borderRadius: 16, padding: 16, gap: 8 },
  gapNum: { width: 26, height: 26, borderRadius: 8, borderWidth: 1, borderColor: c.accent200, backgroundColor: c.accent100, alignItems: 'center', justifyContent: 'center' },
});
