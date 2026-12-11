import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Career, careerById } from '@/lib/careers';
import { useGate } from '@/lib/gate';
import { pathFor } from '@/lib/paths';
import { useStore } from '@/lib/store';
import { Art } from '@/ui/art';
import { DownLine, UpLine } from '@/ui/icons';
import { BackPill, Button } from '@/ui/primitives';
import { Screen } from '@/ui/screen';
import { c, f, t } from '@/ui/theme';

// Figma "Compare · side by side" (2880:5837).

type Row = { label: string; a: string; b: string };

export default function Compare() {
  const { a, b } = useLocalSearchParams<{ a: string; b: string }>();
  const ca = careerById(a);
  const cb = careerById(b);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/explore'));
  const [open, setOpen] = useState<Record<string, boolean>>({ role: true });

  if (!ca || !cb) {
    return (
      <Screen>
        <BackPill onPress={back} />
        <Text style={t.lg}>Pick two careers to compare.</Text>
      </Screen>
    );
  }

  const fa = pathFor(ca.id)!.facts;
  const fb = pathFor(cb.id)!.facts;
  const groups: { key: string; title: string; rows: Row[] }[] = [
    {
      key: 'role',
      title: 'The role',
      rows: [
        { label: 'What you do', a: fa.what, b: fb.what },
        { label: 'Role focus', a: fa.focus, b: fb.focus },
        { label: 'Typical projects', a: fa.projects, b: fb.projects },
        { label: 'A good fit if…', a: fa.fit, b: fb.fit },
      ],
    },
    {
      key: 'pay',
      title: 'Pay and outlook',
      rows: [
        // Figma has a "salary or outlook unavailable" state; we use it until reviewed figures exist.
        { label: 'Starting pay', a: 'Not available yet', b: 'Not available yet' },
        { label: 'Job outlook', a: 'Not available yet', b: 'Not available yet' },
      ],
    },
    {
      key: 'skills',
      title: 'Skills and first step',
      rows: [
        { label: 'Key skills', a: ca.skills.slice(0, 4).join(', '), b: cb.skills.slice(0, 4).join(', ') },
        { label: 'Starting level', a: ca.level, b: cb.level },
        { label: 'First step', a: fa.firstStep, b: fb.firstStep },
      ],
    },
  ];

  return (
    <Screen>
      <BackPill onPress={back} />
      <View style={{ gap: 4 }}>
        <Text accessibilityRole="header" style={[t.h5, { lineHeight: 34 }]}>
          Compare careers side by side
        </Text>
        <Text style={[t.smRegular, { color: c.grey500 }]}>Facts for each career, see where they differ.</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Head career={ca} group={fa.group} onChange={back} />
        <Head career={cb} group={fb.group} onChange={back} />
      </View>

      <View style={s.table}>
        {groups.map((g) => {
          const isOpen = !!open[g.key];
          return (
            <View key={g.key}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
                onPress={() => setOpen((o) => ({ ...o, [g.key]: !isOpen }))}
                style={s.groupHead}>
                <Text style={{ fontFamily: f.medium, fontSize: 16, color: '#121212' }}>{g.title}</Text>
                {isOpen ? <UpLine size={20} color={c.accent500} /> : <DownLine size={20} color={c.accent500} />}
              </Pressable>
              {isOpen
                ? g.rows.map((r) => (
                    <View key={r.label} style={s.row}>
                      <Text style={s.rowLabel}>{r.label}</Text>
                      <View style={{ flexDirection: 'row', gap: 14 }}>
                        <Text style={[s.cell, r.a.startsWith('Not available') && { color: c.grey300 }]}>{r.a}</Text>
                        <Text style={[s.cell, r.b.startsWith('Not available') && { color: c.grey300 }]}>{r.b}</Text>
                      </View>
                    </View>
                  ))
                : null}
            </View>
          );
        })}
        <View style={{ flexDirection: 'row', gap: 8, padding: 14 }}>
          <StartButton career={ca} />
          <StartButton career={cb} />
        </View>
      </View>
    </Screen>
  );
}

function Head({ career, group, onChange }: { career: Career; group: string; onChange: () => void }) {
  return (
    <View style={s.head}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={s.group}>
          <Text style={{ fontFamily: f.medium, fontSize: 12, lineHeight: 17, color: c.grey600 }}>{group}</Text>
        </View>
        <View style={{ flex: 1 }} />
        <Text accessibilityRole="button" onPress={onChange} style={{ fontFamily: f.medium, fontSize: 13, lineHeight: 18, color: c.accent600 }}>
          Change
        </Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Art name={career.icon} width={40} height={40} />
        <Text style={{ flex: 1, fontFamily: f.medium, fontSize: 16, lineHeight: 18, color: c.grey900 }}>{career.name}</Text>
      </View>
    </View>
  );
}

function StartButton({ career }: { career: Career }) {
  const gate = useGate();
  const { pathway } = useStore();
  const short = career.name.split(' ').slice(-1)[0];
  return (
    <Button
      label={pathway?.careerId === career.id ? 'Your pathway' : `Start ${short}`}
      size="md"
      onPress={() =>
        gate('pathway', () =>
          pathway?.careerId === career.id
            ? router.navigate('/roadmap')
            : router.push({ pathname: '/skill-check', params: { career: career.id } }),
        )
      }
      style={{ flex: 1, paddingHorizontal: 8 }}
    />
  );
}

const s = StyleSheet.create({
  head: { flex: 1, borderWidth: 1, borderColor: c.grey100, borderRadius: 20, padding: 12, gap: 12 },
  group: { backgroundColor: c.grey100, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  table: { borderWidth: 1, borderColor: c.grey100, borderRadius: 20, overflow: 'hidden' },
  groupHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F8F8',
    borderBottomWidth: 1,
    borderColor: c.grey100,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  row: { padding: 14, gap: 8, borderBottomWidth: 1, borderColor: c.divider },
  rowLabel: { fontFamily: f.medium, fontSize: 12, lineHeight: 18, color: c.grey700 },
  cell: { flex: 1, fontFamily: f.regular, fontSize: 14, lineHeight: 20, color: c.grey600 },
});
