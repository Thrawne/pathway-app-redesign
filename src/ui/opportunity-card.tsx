import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useGate } from '@/lib/gate';
import { deadline, matchOf, Opportunity } from '@/lib/opportunities';
import { useStore } from '@/lib/store';

import { HeartFill, HeartLine } from './icons';
import { Tag } from './primitives';
import { c, f } from './theme';

export const kindTone = { Internship: 'accent', Fellowship: 'accent', Hackathon: 'accent' } as const;

/** Thin match bar from the Figma listing card (6pt, green). */
export function MatchBar({ value }: { value: number }) {
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: c.grey50, overflow: 'hidden' }}>
      <View style={{ width: `${Math.round(value * 100)}%`, height: 6, borderRadius: 3, backgroundColor: c.green500 }} />
    </View>
  );
}

/** One line on how the user matches, or a nudge to take the skill check first. */
export function useMatchLine(o: Opportunity) {
  const { skillChecks, pathway } = useStore();
  const known = !!skillChecks[o.careerId] || pathway?.careerId === o.careerId;
  const m = matchOf(o, skillChecks, pathway);
  return { known, ...m };
}

// Figma "Opportunity" card on "M · Opportunities · board" (2314:47013).
export function OpportunityCard({ o }: { o: Opportunity }) {
  const { savedOpps, toggleSaveOpp } = useStore();
  const gate = useGate();
  const d = deadline(o);
  const m = useMatchLine(o);
  const saved = savedOpps.includes(o.id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${o.title} at ${o.org}`}
      onPress={() => router.push({ pathname: '/opportunities/[id]', params: { id: o.id } })}
      style={({ pressed }) => [s.card, pressed && { backgroundColor: c.grey50 }]}>
      <View style={s.top}>
        <Tag label={o.kind} tone="accent" />
        <Text style={[s.when, d.urgent && { color: c.redFg }]}>{d.label}</Text>
        <Pressable
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Remove from saved' : 'Save opportunity'}
          onPress={() => gate('save', () => toggleSaveOpp(o.id))}>
          {saved ? <HeartFill size={24} color={c.accent500} /> : <HeartLine size={24} color={c.grey500} />}
        </Pressable>
      </View>
      <View style={{ gap: 2 }}>
        <Text style={s.title}>{o.title}</Text>
        <Text style={s.meta}>{[o.org, o.place, o.length].join(' · ')}</Text>
      </View>
      {m.known ? (
        <View style={{ gap: 6 }}>
          <Text style={s.match}>
            You have {m.have} of {m.total} skills they ask for
          </Text>
          <MatchBar value={m.have / m.total} />
        </View>
      ) : (
        <Text style={[s.match, { color: c.grey500 }]}>Take a skill check to see how you match</Text>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { borderWidth: 1, borderColor: c.grey100, borderRadius: 16, padding: 16, gap: 10, backgroundColor: c.white },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  when: { flex: 1, fontFamily: f.medium, fontSize: 12, lineHeight: 16, color: c.grey700 },
  title: { fontFamily: f.medium, fontSize: 16, lineHeight: 22, color: c.grey900 },
  meta: { fontFamily: f.regular, fontSize: 13, lineHeight: 18, color: c.grey500 },
  match: { fontFamily: f.medium, fontSize: 12, lineHeight: 16, color: c.grey800 },
});
