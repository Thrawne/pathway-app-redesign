import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Button } from './primitives';
import { Screen } from './screen';
import { c, t } from './theme';

/** Honest placeholder for tabs whose screens are designed but not built yet. */
export function ComingNext({ title, body }: { title: string; body: string }) {
  return (
    <Screen>
      <Text accessibilityRole="header" style={t.h5}>
        {title}
      </Text>
      <View style={{ backgroundColor: c.accent50, borderRadius: 20, padding: 20, gap: 8 }}>
        <Text style={t.lg}>Coming in the next build</Text>
        <Text style={t.smRegular}>{body}</Text>
      </View>
      <Button label="Explore careers" variant="secondary" size="md" onPress={() => router.navigate('/explore')} />
    </Screen>
  );
}
