import { router } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { Alert, BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Onboarding, Stage, useStore } from '@/lib/store';
import { Art } from '@/ui/art';
import { CheckCircleFill, CloseMediumLine } from '@/ui/icons';
import { Button, focusRing, Select, useFocus } from '@/ui/primitives';
import { c, f, t } from '@/ui/theme';

// Figma "Onboarding 17–22". 17/20 = stage, 18 = student details, 21 = professional details, 19/22 = goals.

const stages: { key: Stage; title: string; sub: string }[] = [
  // Figma repeats the first subtitle on all three cards; the other two are written here.
  { key: 'student', title: 'University student', sub: 'Currently studying and exploring options' },
  { key: 'graduate', title: 'Recent graduate', sub: 'Finished studying in the last few years' },
  { key: 'professional', title: 'Early-career Professional', sub: 'Working, and looking to grow or switch' },
];

const degrees = ['BSc', 'BA', 'BEng', 'HND', 'OND', 'MSc', 'Other'];
const fields = ['Engineering', 'Computer Science', 'Business', 'Design', 'Economics', 'Sciences', 'Arts and Humanities', 'Other'];
const years = ['None yet', 'Less than 1 year', '1–2 years', '3–5 years', '5+ years'];
const internships = ['None', '1', '2', '3 or more'];
const goals = ['Get my first job', 'Get an internship', 'Switch careers', 'Grow in my current role', 'Just exploring'];
const commitments = ['1–3 hours a week', '4–6 hours a week', '7–10 hours a week', 'More than 10 hours a week'];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { finishOnboarding } = useStore();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<Onboarding>({ stage: 'student', skills: [], interests: [] });
  const set = (patch: Partial<Onboarding>) => setData((d) => ({ ...d, ...patch }));

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step > 1) {
        setStep(step - 1);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [step]);

  const finish = (save: boolean) => {
    finishOnboarding(save ? data : { stage: data.stage, skills: [], interests: [] });
    router.replace('/(tabs)/explore');
  };

  const isPro = data.stage === 'professional';

  return (
    <View style={s.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[s.sheet, { marginTop: Math.max(insets.top, 20) + 2 }]}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: 63, paddingHorizontal: 24, paddingBottom: 24 }}>
            {step === 1 ? (
              <>
                <Header step={1} title="Where are you in your career?" sub="We’ll put the most relevant careers first. You can change this any time." />
                <View style={{ gap: 8, marginTop: 24 }} accessibilityRole="radiogroup">
                  {stages.map((o) => (
                    <StageCard key={o.key} title={o.title} sub={o.sub} on={data.stage === o.key} onPress={() => set({ stage: o.key })} />
                  ))}
                </View>
              </>
            ) : step === 2 ? (
              <>
                <Header step={2} title="Tell us a bit more..." sub="Add any of these to see careers that fit you best, or skip to browse everything." padded />
                <View style={{ gap: 16, marginTop: 12 }}>
                  {isPro ? (
                    <Group label="Profession">
                      <PlainInput placeholder="Your role, e.g. Sales associate" value={data.profession ?? ''} onChangeText={(v) => set({ profession: v })} />
                    </Group>
                  ) : (
                    <Group label="Education">
                      <View style={{ flexDirection: 'row', gap: 4 }}>
                        <Select placeholder="Degree" value={data.degree} options={degrees} onChange={(v) => set({ degree: v })} style={{ width: 151 }} />
                        <Select placeholder="Field of study, e.g, Engineering" value={data.field} options={fields} onChange={(v) => set({ field: v })} style={{ flex: 1, width: 'auto' }} />
                      </View>
                    </Group>
                  )}
                  {isPro ? <ExperienceGroup data={data} set={set} /> : null}
                  <Group label="Skills">
                    <ChipInput values={data.skills} onChange={(v) => set({ skills: v })} placeholder="Add a skill" />
                  </Group>
                  <Group label="Career interests" hint="Optional">
                    <ChipInput values={data.interests} onChange={(v) => set({ interests: v })} placeholder="Add interests" large />
                  </Group>
                  {isPro ? null : <ExperienceGroup data={data} set={set} />}
                </View>
              </>
            ) : (
              <>
                <Header step={3} title="Tell us a bit more..." sub="Add any of these to see careers that fit you best, or skip to browse everything." padded />
                <View style={{ gap: 16, marginTop: 12 }}>
                  <Group label="Goals" hint="(Optional)">
                    <Select placeholder="Select possible goals for career interests" value={data.goal} options={goals} onChange={(v) => set({ goal: v })} />
                  </Group>
                  <Group label="Roadmap" hint="(Optional)">
                    <Select placeholder="Select time commitment to your pathway" value={data.commitment} options={commitments} onChange={(v) => set({ commitment: v })} />
                  </Group>
                </View>
              </>
            )}
          </ScrollView>
          <View style={[s.actions, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
            {step === 1 ? (
              <Button label="Next" onPress={() => setStep(2)} style={{ flex: 1 }} />
            ) : (
              <>
                <Button label="Skip for now" variant="secondary" onPress={() => finish(false)} style={{ flex: 1 }} />
                <Button label={step === 2 ? 'Next' : 'Show careers'} onPress={() => (step === 2 ? setStep(3) : finish(true))} style={{ flex: 1 }} />
              </>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function Header({ step, title, sub, padded }: { step: number; title: string; sub: string; padded?: boolean }) {
  return (
    <View style={[{ gap: 16 }, padded && { paddingTop: 10, paddingBottom: 15 }]}>
      <Art name="docIcon" width={48} height={48} />
      <View style={{ gap: 8 }}>
        <Text style={s.step}>{step}/3</Text>
        <Text accessibilityRole="header" style={t.h6}>
          {title}
        </Text>
        <Text style={t.sm}>{sub}</Text>
      </View>
    </View>
  );
}

function StageCard({ title, sub, on, onPress }: { title: string; sub: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={[s.card, on ? s.cardOn : s.cardOff]}>
      <Art name={on ? 'keyOn' : 'keyOff'} width={36} height={36} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[t.lg, { color: on ? c.accent900 : c.grey800 }]}>{title}</Text>
        <Text style={[t.sm, { color: on ? c.accent700 : c.grey500 }]}>{sub}</Text>
      </View>
      {on ? <CheckCircleFill size={20} color={c.accent500} /> : <View style={s.radio} />}
    </Pressable>
  );
}

function Group({ label, hint, action, children }: { label: string; hint?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
        <Text style={[t.md, { letterSpacing: 0 }]}>{label}</Text>
        {hint ? <Text style={[t.xs, { color: c.grey300 }]}>{hint}</Text> : null}
        {action}
      </View>
      {children}
    </View>
  );
}

function ExperienceGroup({ data, set }: { data: Onboarding; set: (p: Partial<Onboarding>) => void }) {
  return (
    <Group
      label="Experience"
      action={
        <Text
          accessibilityRole="button"
          onPress={() => Alert.alert('Coming soon', 'CV import is not built yet. Add your details by hand for now.')}
          style={[t.xs, { color: c.accent400 }]}>
          Import cv
        </Text>
      }>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        <Select placeholder="Years of work" value={data.years} options={years} onChange={(v) => set({ years: v })} style={{ flex: 1, width: 'auto' }} />
        <Select placeholder="Internships" value={data.internships} options={internships} onChange={(v) => set({ internships: v })} style={{ flex: 1, width: 'auto' }} />
      </View>
    </Group>
  );
}

function PlainInput(props: { placeholder: string; value: string; onChangeText: (v: string) => void }) {
  const { focused, handlers } = useFocus();
  return <TextInput {...props} {...handlers} placeholderTextColor={c.grey300} style={[s.plain, focused && focusRing]} />;
}

/** Field holding removable chips (Figma "Skills"): type and press return to add. */
function ChipInput({ values, onChange, placeholder, large }: { values: string[]; onChange: (v: string[]) => void; placeholder: string; large?: boolean }) {
  const [draft, setDraft] = useState('');
  const { focused, handlers } = useFocus();
  const add = () => {
    const v = draft.trim();
    if (v && !values.some((x) => x.toLowerCase() === v.toLowerCase())) onChange([...values, v]);
    setDraft('');
  };
  return (
    <View style={[s.chipBox, focused && focusRing]}>
      {values.map((v) => (
        <View key={v} style={s.chip}>
          <Text numberOfLines={1} style={[t.sm, { color: c.accent600 }]}>
            {v}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${v}`} hitSlop={8} onPress={() => onChange(values.filter((x) => x !== v))}>
            <CloseMediumLine size={16} color={c.accent600} />
          </Pressable>
        </View>
      ))}
      <TextInput
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={add}
        onFocus={handlers.onFocus}
        onBlur={(e) => {
          add();
          handlers.onBlur(e);
        }}
        submitBehavior="submit"
        returnKeyType="done"
        placeholder={values.length ? '' : placeholder}
        placeholderTextColor={c.grey300}
        style={[s.chipInput, large && !values.length && { fontSize: 16, paddingHorizontal: 8 }]}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.accent50 },
  sheet: {
    flex: 1,
    backgroundColor: c.white,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    borderWidth: 1,
    borderColor: c.grey50,
    boxShadow: '0px 4px 8px rgba(0,0,0,0.04)',
    overflow: 'hidden',
  },
  step: { fontFamily: f.medium, fontSize: 16, lineHeight: 20, color: c.accent600 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 24 },
  cardOn: { backgroundColor: c.accent50, borderBottomWidth: 4, borderColor: c.accent400 },
  cardOff: { backgroundColor: c.white, borderWidth: 1, borderBottomWidth: 4, borderColor: c.grey50 },
  radio: { width: 17, height: 17, borderRadius: 9, borderWidth: 1.5, borderColor: c.grey300, margin: 1.5 },
  actions: { flexDirection: 'row', gap: 8, paddingHorizontal: 24, paddingTop: 12 },
  plain: {
    borderWidth: 1.33,
    borderColor: c.grey50,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: f.medium,
    fontSize: 14,
    lineHeight: 20,
    color: c.grey900,
  },
  chipBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
    padding: 6,
    minHeight: 42.66,
    borderWidth: 1.33,
    borderColor: c.grey50,
    borderRadius: 12,
    backgroundColor: c.white,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 28,
    paddingLeft: 8,
    paddingRight: 4,
    borderRadius: 4,
    backgroundColor: c.accent100,
    maxWidth: '100%',
  },
  chipInput: { flexGrow: 1, minWidth: 80, fontFamily: f.medium, fontSize: 14, color: c.grey900, paddingVertical: 4, paddingHorizontal: 4, outlineWidth: 0 },
});
