import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { careers, Level, stageLabel } from '@/lib/careers';
import { Stage, useStore } from '@/lib/store';
import { Art } from '@/ui/art';
import { CareerCard } from '@/ui/career-card';
import { FilterLine } from '@/ui/icons';
import { Button, Pills, SearchField, Sheet } from '@/ui/primitives';
import { Gradient, Screen } from '@/ui/screen';
import { c, f, t } from '@/ui/theme';

type StageFilter = 'all' | Stage;
const stageFilters: { key: StageFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'student', label: stageLabel.student },
  { key: 'graduate', label: stageLabel.graduate },
  { key: 'professional', label: stageLabel.professional },
];
const levels: ('Any' | Level)[] = ['Any', 'Beginner', 'Intermediate', 'Advanced'];

export default function Explore() {
  const { onboarding } = useStore();
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState<StageFilter>('all');
  const [level, setLevel] = useState<'Any' | Level>('Any');
  const [filterOpen, setFilterOpen] = useState(false);
  const [mode, setMode] = useState<'careers' | 'compare'>('careers');
  const [picked, setPicked] = useState<string[]>([]);
  const [limitHit, setLimitHit] = useState(false);

  const pick = (id: string) => {
    if (picked.includes(id)) {
      setPicked(picked.filter((x) => x !== id));
      setLimitHit(false);
    } else if (picked.length >= 2) {
      setLimitHit(true);
    } else {
      setPicked([...picked, id]);
    }
  };
  const compare = () => {
    if (picked.length === 2) router.push({ pathname: '/explore/compare', params: { a: picked[0], b: picked[1] } });
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const mine = onboarding?.stage;
    return careers
      .filter((cr) => stage === 'all' || cr.bestFor.includes(stage))
      .filter((cr) => level === 'Any' || cr.level === level)
      .filter((cr) => !q || [cr.name, cr.blurb, ...cr.tags].join(' ').toLowerCase().includes(q))
      // Onboarding promise: "We'll put the most relevant careers first."
      .sort((a, b) => Number(!!mine && b.bestFor.includes(mine)) - Number(!!mine && a.bestFor.includes(mine)));
  }, [query, stage, level, onboarding?.stage]);

  return (
    <Screen>
      <Pills
        items={[
          { key: 'careers', label: 'Careers' },
          { key: 'compare', label: 'Compare' },
        ]}
        value={mode}
        onChange={(k) => {
          setMode(k);
          setLimitHit(false);
        }}
      />

      <View style={s.hero}>
        <Gradient id="exploreHero" stops={[[c.white, 0.45], ['#F0EAFA', 0.705], [c.accent200, 0.835]]} />
        <Art name="cubesExplore" width={221} height={120} style={{ position: 'absolute', left: 140, top: 21 }} />
        <Text accessibilityRole="header" style={s.heroTitle}>
          {mode === 'compare' ? 'Compare Careers' : 'Discover Pathways'}
        </Text>
        <Button
          label={mode === 'compare' ? (picked.length === 2 ? 'Compare 2 careers' : `Pick ${2 - picked.length} more`) : 'Compare careers'}
          size="md"
          disabled={mode === 'compare' && picked.length < 2}
          onPress={mode === 'compare' ? compare : () => setMode('compare')}
          style={{ alignSelf: 'flex-start', borderRadius: 12, paddingHorizontal: 12 }}
        />
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Search careers..." accessibilityLabel="Search careers" />
        <Button
          label="Filter"
          size="md"
          onPress={() => setFilterOpen(true)}
          icon={<FilterLine size={20} color={c.white} />}
          style={{ paddingLeft: 14 }}
        />
      </View>

      <Chips value={stage} onChange={setStage} />

      {mode === 'compare' ? (
        <Text style={[t.smRegular, limitHit && { color: c.redFg }]} accessibilityLiveRegion="polite">
          {limitHit ? 'You can compare two careers at a time. Unselect one to pick another.' : 'Pick two careers to see them side by side.'}
        </Text>
      ) : null}

      {list.length ? (
        list.map((cr) =>
          mode === 'compare' ? (
            <CareerCard key={cr.id} career={cr} selected={picked.includes(cr.id)} onSelect={() => pick(cr.id)} />
          ) : (
            <CareerCard key={cr.id} career={cr} />
          ),
        )
      ) : (
        <View style={s.empty}>
          <Text style={[t.lg, { textAlign: 'center' }]}>No careers match</Text>
          <Text style={[t.smRegular, { textAlign: 'center' }]}>Try a different search or clear your filters.</Text>
          <Button
            label="Clear filters"
            variant="secondary"
            size="md"
            onPress={() => {
              setQuery('');
              setStage('all');
              setLevel('Any');
            }}
            style={{ alignSelf: 'center', marginTop: 8 }}
          />
        </View>
      )}

      <Sheet visible={filterOpen} onClose={() => setFilterOpen(false)} title="Filter careers" body="Show careers by starting level.">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {levels.map((l) => {
            const on = l === level;
            return (
              <Pressable
                key={l}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => {
                  setLevel(l);
                  setFilterOpen(false);
                }}
                style={[s.chip, on && s.chipOn]}>
                <Text style={[s.chipText, on && { color: c.accent600 }]}>{l}</Text>
              </Pressable>
            );
          })}
        </View>
      </Sheet>
    </Screen>
  );
}

function Chips({ value, onChange }: { value: StageFilter; onChange: (v: StageFilter) => void }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -16 }}
      contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
      {stageFilters.map((it) => {
        const on = it.key === value;
        return (
          <Pressable
            key={it.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(it.key)}
            style={[s.chip, on && s.chipOn]}>
            <Text style={[s.chipText, on && { color: c.accent600 }]}>{it.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: {
    borderWidth: 1,
    borderColor: c.grey100,
    borderRadius: 16,
    padding: 20,
    gap: 12,
    overflow: 'hidden',
  },
  heroTitle: { fontFamily: f.heading, fontSize: 24, lineHeight: 39, letterSpacing: -0.48, color: c.ink, maxWidth: 321 },
  chip: { borderWidth: 1, borderColor: c.grey100, backgroundColor: c.white, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  chipOn: { backgroundColor: c.accent100, borderColor: c.accent100 },
  chipText: { fontFamily: f.medium, fontSize: 14, lineHeight: 18, color: c.grey700 },
  empty: { paddingVertical: 32, gap: 4 },
});
