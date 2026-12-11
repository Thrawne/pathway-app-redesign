import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Art, Logo } from './art';
import { c } from './theme';

/** Lilac backdrop with the swirl, the logo, and a white sheet (Figma "Log in" / "Create an account"). */
export function AuthShell({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  // Figma frame: logo sits at y=77, sheet starts at y=117 on a 59pt status bar.
  const top = Math.max(insets.top, 20);
  return (
    <View style={s.root}>
      <Art name="authSwirl" width={393} height={272} style={s.swirl} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[s.logo, { marginTop: top + 18 }]}>
          <Logo />
        </View>
        <View style={s.sheet}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingTop: 56, paddingHorizontal: 24, paddingBottom: insets.bottom + 40 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.accent50 },
  swirl: { position: 'absolute', top: 0, left: 0 },
  logo: { alignItems: 'center', paddingVertical: 16 },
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
});
