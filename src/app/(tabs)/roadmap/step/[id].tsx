import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { pathFor, progressOf } from '@/lib/paths';
import { useStore } from '@/lib/store';
import { CheckCircleFill } from '@/ui/icons';
import { BackPill, Button, Tag } from '@/ui/primitives';
import { Screen } from '@/ui/screen';
import { c, f, t } from '@/ui/theme';

// Simplified from Figma "M · 5 · Practice task brief" and "M · 6 · Step complete".
// Reviewed resources (Figma "M · 2 · Resources") are not in the app yet.

export default function StepScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { pathway, toggleStep } = useStore();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/roadmap'));

  const path = pathway ? pathFor(pathway.careerId) : undefined;
  const stage = path?.stages.find((st) => st.steps.some((x) => x.id === id));
  const step = stage?.steps.find((x) => x.id === id);

  if (!pathway || !path || !stage || !step) {
    return (
      <Screen>
        <BackPill onPress={back} />
        <Text style={t.lg}>This step isn’t on your current pathway.</Text>
      </Screen>
    );
  }

  const isDone = pathway.done.includes(step.id);
  const p = progressOf(path, pathway.done, pathway.startStep);
  const after = p.steps.find((x) => x.n > step.n && !pathway.done.includes(x.id));

  return (
    <Screen>
      <BackPill onPress={back} label="Roadmap" />
      <View style={{ gap: 6 }}>
        <Text style={s.kicker}>
          {stage.title} · Step {step.n} of {p.total}
        </Text>
        <Text accessibilityRole="header" style={t.h5}>
          {step.title}
        </Text>
        <Text style={t.smRegular}>{step.summary}</Text>
      </View>

      <View style={s.card}>
        <Tag label="Practice task" tone="accent" />
        <Text style={s.task}>{step.task}</Text>
        <Text style={[t.xsRegular, { color: c.grey500 }]}>
          Do it in your own time. Mark the step complete when you’re happy with what you made.
        </Text>
      </View>

      <View style={[s.card, { backgroundColor: c.surface, borderColor: c.grey50 }]}>
        <Text style={[t.md, { color: c.grey900, letterSpacing: 0 }]}>Resources</Text>
        <Text style={t.smRegular}>Reviewed courses and articles for this step are being added.</Text>
      </View>

      {isDone ? (
        <View style={s.doneBox}>
          <CheckCircleFill size={22} color={c.green500} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[t.md, { color: c.greenFg, letterSpacing: 0 }]}>Step complete</Text>
            <Text style={[t.xsRegular, { color: c.greenFg }]}>Marked complete by you</Text>
          </View>
        </View>
      ) : null}

      <View style={{ gap: 8 }}>
        {isDone ? (
          after ? (
            <Button
              label={`Go to step ${after.n}`}
              size="md"
              onPress={() => router.replace({ pathname: '/roadmap/step/[id]', params: { id: after.id } })}
            />
          ) : (
            <Button label="Back to roadmap" size="md" onPress={back} />
          )
        ) : (
          <Button label="Mark step complete" size="md" onPress={() => toggleStep(step.id)} />
        )}
        {isDone ? <Button label="Mark as not done" variant="secondary" size="md" onPress={() => toggleStep(step.id)} /> : null}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  kicker: { fontFamily: f.medium, fontSize: 14, lineHeight: 16, letterSpacing: 0.14, color: c.accent500 },
  card: { borderWidth: 1, borderColor: c.grey100, borderRadius: 20, padding: 16, gap: 10 },
  task: { fontFamily: f.medium, fontSize: 18, lineHeight: 25, color: c.grey900 },
  doneBox: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: c.greenBg, borderRadius: 16, padding: 14 },
});
