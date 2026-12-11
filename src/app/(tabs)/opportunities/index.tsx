import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useGate } from '@/lib/gate';
import { isClosed, opportunities } from '@/lib/opportunities';
import { useStore } from '@/lib/store';
import { Art } from '@/ui/art';
import { Filter2Line } from '@/ui/icons';
import { OpportunityCard } from '@/ui/opportunity-card';
import { Button, Pills, SearchField, Sheet } from '@/ui/primitives';
import { Screen } from '@/ui/screen';
import { c, f, t } from '@/ui/theme';

type Chip = 'all' | 'mine' | 'Internship' | 'Fellowship' | 'Hackathon';

// Figma "M · Opportunities · board" (2314:46968) and "· empty" (2314:47057).
export default function Opportunities() {
  const { pathway, notifyRoles, setNotifyRoles } = useStore();
  const gate = useGate();
  const [query, setQuery] = useState('');
  const [chip, setChip] = useState<Chip>(pathway ? 'mine' : 'all');
  const [showClosed, setShowClosed] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return opportunities
      .filter((o) => showClosed || !isClosed(o))
      .filter((o) => (chip === 'all' ? true : chip === 'mine' ? o.careerId === pathway?.careerId : o.kind === chip))
      .filter((o) => !q || `${o.title} ${o.org} ${o.place} ${o.kind}`.toLowerCase().includes(q))
      .sort((a, b) => Number(isClosed(a)) - Number(isClosed(b)) || a.closes.localeCompare(b.closes));
  }, [query, chip, showClosed, pathway?.careerId]);

  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <Text accessibilityRole="header" style={s.h}>
          Opportunities
        </Text>
        <Text style={t.smRegular}>Openings that fit your path. Verified opportunities.</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Search openings" accessibilityLabel="Search openings" style={{ height: 44 }} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Filter openings"
          onPress={() => setFilterOpen(true)}
          style={({ pressed }) => [s.filter, pressed && { opacity: 0.85 }]}>
          <Filter2Line size={20} color={c.white} />
        </Pressable>
      </View>

      <Pills<Chip>
        value={chip}
        onChange={setChip}
        items={[
          { key: 'all', label: 'All' },
          { key: 'mine', label: 'Matches my pathway' },
          { key: 'Internship', label: 'Internships' },
          { key: 'Fellowship', label: 'Fellowships' },
          { key: 'Hackathon', label: 'Hackathons' },
        ]}
      />

      {list.length ? (
        <View style={{ gap: 12 }}>
          {list.map((o) => (
            <OpportunityCard key={o.id} o={o} />
          ))}
        </View>
      ) : (
        <View style={s.empty}>
          <Art name="trackData" width={64} height={64} />
          <View style={{ gap: 8, alignItems: 'center' }}>
            <Text style={s.emptyTitle}>
              {chip === 'mine' && !pathway ? 'Start a pathway to see matches' : 'No openings match your pathway yet'}
            </Text>
            <Text style={[t.smRegular, { textAlign: 'center' }]}>
              We add listings as employers confirm them. Finish a few more steps and we will show roles that fit.
            </Text>
          </View>
          <Button
            label={notifyRoles ? 'We will notify you' : 'Notify me about new roles'}
            size="md"
            variant={notifyRoles ? 'secondary' : 'primary'}
            onPress={() => gate('save', () => setNotifyRoles(!notifyRoles))}
            style={{ alignSelf: 'center', paddingHorizontal: 16 }}
          />
        </View>
      )}

      <Sheet visible={filterOpen} onClose={() => setFilterOpen(false)} title="Filter openings" body="Closed listings stay so you can see what employers asked for.">
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[false, true].map((v) => {
            const on = showClosed === v;
            return (
              <Pressable
                key={String(v)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => {
                  setShowClosed(v);
                  setFilterOpen(false);
                }}
                style={[s.opt, on && s.optOn]}>
                <Text style={[t.sm, { color: on ? c.accent600 : c.grey700 }]}>{v ? 'Include closed' : 'Open only'}</Text>
              </Pressable>
            );
          })}
        </View>
      </Sheet>
    </Screen>
  );
}

const s = StyleSheet.create({
  h: { fontFamily: f.heading, fontSize: 24, lineHeight: 30, color: c.grey900 },
  filter: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.accent500,
    borderBottomWidth: 3,
    borderColor: c.accent600,
  },
  empty: { alignItems: 'center', gap: 14, paddingTop: 36, paddingHorizontal: 20 },
  emptyTitle: { fontFamily: f.medium, fontSize: 18, lineHeight: 24, color: c.grey900, textAlign: 'center', maxWidth: 260 },
  opt: { borderWidth: 1, borderColor: c.grey100, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  optOn: { backgroundColor: c.accent50, borderColor: c.accent100 },
});
