import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { useStore } from '@/lib/store';
import { Logo } from '@/ui/art';
import { c } from '@/ui/theme';

// Desk props: one 3x export of Figma frame 2302:45983 as it sits in "Splash screen" (2302:45965),
// so each shadow follows its object. The export covers y 145-852 of the 393x852 frame; we pin it to the bottom.
const PROPS = require('../../assets/images/splash-props.png');
const PROPS_RATIO = 2121 / 1179;

export default function Splash() {
  const { width, height } = useWindowDimensions();
  const { mode, onboarded } = useStore();

  useEffect(() => {
    const id = setTimeout(() => {
      if (mode === 'member') router.replace(onboarded ? '/home' : '/onboarding');
      else if (mode === 'guest') router.replace('/(tabs)/explore');
      else router.replace('/auth/create');
    }, 1400);
    return () => clearTimeout(id);
  }, [mode, onboarded]);

  return (
    <View style={s.root} accessibilityLabel="Pathway">
      <Image
        source={PROPS}
        style={{ position: 'absolute', left: 0, bottom: 0, width, height: width * PROPS_RATIO }}
        contentFit="cover"
        pointerEvents="none"
      />
      <View style={[s.logo, { top: height / 2 - 40 - 18 }]}>
        <Logo width={187.5} color={c.accent500} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.accent50, overflow: 'hidden' },
  logo: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
