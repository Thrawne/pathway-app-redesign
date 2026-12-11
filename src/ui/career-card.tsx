import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Career, Level } from '@/lib/careers';
import { useGate } from '@/lib/gate';
import { useStore } from '@/lib/store';
import { Art } from './art';
import { ArrowRightLine, CheckboxFill, HeartFill, HeartLine, SquareLine } from './icons';
import { Dot, Tag } from './primitives';
import { c, f } from './theme';

export const levelTone: Record<Level, 'green' | 'amber' | 'red'> = {
  Beginner: 'green',
  Intermediate: 'amber',
  Advanced: 'red',
};

/**
 * Figma "Explore · careers" card. With `onSelect` it becomes the "Compare · pick careers" card:
 * tapping selects it and a checkbox replaces the heart.
 */
export function CareerCard({ career, selected, onSelect }: { career: Career; selected?: boolean; onSelect?: () => void }) {
  const { saved, toggleSave } = useStore();
  const gate = useGate();
  const isSaved = saved.includes(career.id);
  const open = () => router.push({ pathname: '/explore/[id]', params: { id: career.id } });

  // The heart is a sibling of the card's press area (not inside it): a button can't contain a button.
  return (
    <View style={[s.card, selected && { borderColor: c.accent500, borderWidth: 2, padding: 15 }]}>
      <Pressable
        accessibilityRole={onSelect ? 'checkbox' : 'button'}
        accessibilityState={onSelect ? { checked: !!selected } : undefined}
        accessibilityLabel={onSelect ? `Compare ${career.name}` : `${career.name}. ${career.blurb}. Open pathway`}
        onPress={onSelect ?? open}
        style={({ pressed }) => [StyleSheet.absoluteFill, { borderRadius: 20 }, pressed && { backgroundColor: c.surface }]}
      />
      <View pointerEvents="none" style={{ gap: 12 }}>
        <View style={s.row}>
          <Tag label={career.level} tone={levelTone[career.level]} />
        </View>
        <View style={[s.row, { alignItems: 'flex-start', gap: 12 }]}>
          <Art name={career.icon} width={44} height={44} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={s.name}>{career.name}</Text>
            <Text style={s.blurb}>{career.blurb}</Text>
          </View>
        </View>
        <View style={s.rule} />
        <View style={s.row}>
          <View style={[s.row, { flex: 1, gap: 6 }]}>
            <Text style={s.tag}>{career.tags[0]}</Text>
            <Dot />
            <Text style={s.tag}>{career.tags[1]}</Text>
          </View>
          {onSelect ? null : (
            <View style={[s.row, { gap: 4 }]}>
              <Text style={s.open}>Open Pathway</Text>
              <ArrowRightLine size={20} color={c.accent600} />
            </View>
          )}
        </View>
      </View>
      {onSelect ? (
        <View pointerEvents="none" style={s.heart}>
          {selected ? <CheckboxFill size={24} color={c.accent500} /> : <SquareLine size={24} color={c.grey300} />}
        </View>
      ) : (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isSaved ? `Remove ${career.name} from saved` : `Save ${career.name}`}
        hitSlop={10}
        onPress={() => gate('save', () => toggleSave(career.id))}
        style={s.heart}>
        {isSaved ? <HeartFill size={24} color={c.accent500} /> : <HeartLine size={24} color={c.grey500} />}
      </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: c.white, borderWidth: 1, borderColor: c.grey100, borderRadius: 20, padding: 16 },
  heart: { position: 'absolute', top: 16, right: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontFamily: f.medium, fontSize: 16, lineHeight: 24, color: c.grey900 },
  blurb: { fontFamily: f.regular, fontSize: 14, lineHeight: 20, color: c.grey600 },
  rule: { height: 1, backgroundColor: c.divider },
  tag: { fontFamily: f.regular, fontSize: 12, lineHeight: 18, color: c.grey700 },
  open: { fontFamily: f.medium, fontSize: 14, lineHeight: 20, color: c.accent600 },
});
