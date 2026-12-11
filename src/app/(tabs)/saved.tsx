import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { careers } from '@/lib/careers';
import { useStore } from '@/lib/store';
import { CareerCard } from '@/ui/career-card';
import { HeartLine } from '@/ui/icons';
import { Button } from '@/ui/primitives';
import { Screen } from '@/ui/screen';
import { c, t } from '@/ui/theme';

export default function Saved() {
  const { saved, mode } = useStore();
  const list = careers.filter((cr) => saved.includes(cr.id));

  return (
    <Screen>
      <Text accessibilityRole="header" style={t.h5}>
        Saved careers
      </Text>
      {list.length ? (
        list.map((cr) => <CareerCard key={cr.id} career={cr} />)
      ) : (
        <View style={{ alignItems: 'center', gap: 8, paddingVertical: 48 }}>
          <HeartLine size={32} color={c.accent400} />
          <Text style={t.lg}>Nothing saved yet</Text>
          <Text style={[t.sm, { textAlign: 'center', maxWidth: 280 }]}>
            {mode === 'member'
              ? 'Tap the heart on any career to keep it here and compare later.'
              : 'Create an account, then tap the heart on any career to keep it here.'}
          </Text>
          <Button label="Explore careers" variant="secondary" size="md" onPress={() => router.navigate('/explore')} style={{ marginTop: 8 }} />
        </View>
      )}
    </Screen>
  );
}
