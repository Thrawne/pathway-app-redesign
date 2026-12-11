import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { careerById, stageLabel } from '@/lib/careers';
import { useGate } from '@/lib/gate';
import { useStore } from '@/lib/store';
import { Art } from '@/ui/art';
import { levelTone } from '@/ui/career-card';
import { ProjectionSection, RequirementsSection } from '@/ui/career-sections';
import { ArrowRightLine, HeartFill, HeartLine } from '@/ui/icons';
import { BackPill, Button, Pills, Tag } from '@/ui/primitives';
import { Gradient, Screen } from '@/ui/screen';
import { c, f, t } from '@/ui/theme';

type Section = 'overview' | 'projection' | 'requirements';

// Figma "Career detail · overview" (2880:6050).
export default function CareerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const career = careerById(id);
  const { markViewed, saved, toggleSave, pathway } = useStore();
  const gate = useGate();
  const [section, setSection] = useState<Section>('overview');

  useEffect(() => {
    if (career) markViewed(career.id);
  }, [career, markViewed]);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/explore'));

  if (!career) {
    return (
      <Screen>
        <BackPill onPress={back} />
        <Text style={t.lg}>We couldn’t find that career.</Text>
      </Screen>
    );
  }

  const isSaved = saved.includes(career.id);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BackPill onPress={back} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isSaved ? 'Remove from saved' : 'Save career'}
          hitSlop={10}
          onPress={() => gate('save', () => toggleSave(career.id))}>
          {isSaved ? <HeartFill size={24} color={c.accent500} /> : <HeartLine size={24} color={c.grey500} />}
        </Pressable>
      </View>

      <View style={s.hero}>
        <Gradient id={`hero-${career.id}`} stops={[[c.white, 0.45], [career.tint, 0.726], [career.tint, 0.835]]} />
        <Art name={career.icon} width={180} height={180} style={{ position: 'absolute', right: -36, bottom: -78, opacity: 0.95 }} />
        <Tag label={`Great for ${stageLabel[career.bestFor[0]].toLowerCase()}s`} tone="amber" />
        <Text accessibilityRole="header" style={s.title}>
          {career.name}
        </Text>
        <Button
          label={pathway?.careerId === career.id ? 'View roadmap' : 'Start this pathway'}
          size="md"
          onPress={() =>
            gate('pathway', () =>
              pathway?.careerId === career.id
                ? router.navigate('/roadmap')
                : router.push({ pathname: '/skill-check', params: { career: career.id } }),
            )
          }
          iconRight={<ArrowRightLine size={20} color={c.white} />}
          style={{ alignSelf: 'flex-start', paddingLeft: 16, paddingRight: 12, gap: 4 }}
        />
      </View>

      <Pills<Section>
        small
        value={section}
        onChange={setSection}
        items={[
          { key: 'overview', label: 'Overview' },
          { key: 'projection', label: 'Career projection' },
          { key: 'requirements', label: 'Requirements' },
        ]}
      />

      {section === 'overview' ? (
        <>
          <View style={s.card}>
            <View style={{ gap: 8 }}>
              <Text style={s.cardTitle}>What the role involves</Text>
              <Text style={t.smRegular}>{career.overview}</Text>
            </View>
            <View style={s.rule} />
            <Text style={s.subTitle}>Example work activities</Text>
            {career.activities.map((a) => (
              <View key={a.title} style={s.activity}>
                <Tag label={a.level} tone={levelTone[a.level]} />
                <Text style={s.subTitle}>{a.title}</Text>
                <Text style={t.smRegular}>{a.body}</Text>
                <Text style={s.tools}>{a.tools}</Text>
                <View style={s.rule} />
                <Text style={s.tracks}>{a.tracks}</Text>
              </View>
            ))}
          </View>
          <View style={[s.card, { gap: 12 }]}>
            <Text style={s.cardTitle}>Skills you’ll need</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {career.skills.map((sk) => (
                <View key={sk} style={s.skill}>
                  <Text style={s.skillText}>{sk}</Text>
                </View>
              ))}
            </View>
          </View>
        </>
      ) : section === 'projection' ? (
        <ProjectionSection careerName={career.name} />
      ) : (
        <RequirementsSection careerId={career.id} />
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { borderWidth: 1, borderColor: c.grey100, borderRadius: 16, padding: 20, gap: 4, overflow: 'hidden' },
  title: { fontFamily: f.heading, fontSize: 24, lineHeight: 39, letterSpacing: -0.48, color: c.ink, maxWidth: 260 },
  card: { backgroundColor: c.white, borderWidth: 1, borderColor: c.grey100, borderRadius: 20, padding: 16, gap: 14 },
  cardTitle: { fontFamily: f.medium, fontSize: 18, lineHeight: 25, color: c.grey900 },
  subTitle: { fontFamily: f.medium, fontSize: 16, lineHeight: 22, color: c.grey900 },
  rule: { height: 1, backgroundColor: c.divider },
  activity: { borderWidth: 1, borderColor: c.grey100, borderRadius: 14, padding: 14, gap: 6 },
  tools: { fontFamily: f.regular, fontSize: 12, lineHeight: 17, color: '#8A8A8A' },
  tracks: { fontFamily: f.regular, fontSize: 13, lineHeight: 18, color: c.grey700 },
  skill: { backgroundColor: c.grey50, borderWidth: 1, borderColor: c.grey100, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  skillText: { fontFamily: f.regular, fontSize: 13, lineHeight: 18, color: c.grey700 },
});
