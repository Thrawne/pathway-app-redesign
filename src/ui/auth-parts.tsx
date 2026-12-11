import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Art } from './art';
import { c, f, t } from './theme';

export function OrDivider() {
  return (
    <View style={s.or}>
      <View style={s.rule} />
      <Text style={[t.md, { color: c.grey500 }]}>OR</Text>
      <View style={s.rule} />
    </View>
  );
}

export function GoogleButton() {
  return (
    <Pressable
      accessibilityRole="button"
      // Stub until a real auth provider is chosen.
      onPress={() => Alert.alert('Not connected yet', 'Google sign-in will work once accounts are set up. Use email for now.')}
      style={({ pressed }) => [s.google, pressed && { borderBottomWidth: 2, transform: [{ translateY: 2 }] }]}>
      <Art name="google" width={20} height={20} />
      <Text style={[t.md, { color: c.grey700 }]}>Continue with Google</Text>
    </Pressable>
  );
}

export function Terms() {
  return (
    <Text style={s.foot}>
      By signing in to Pathway, you agree to our <Text style={{ color: c.grey700, fontFamily: f.medium }}>Terms and Privacy Policy.</Text>
    </Text>
  );
}

export const authStyles = StyleSheet.create({
  title: { ...t.h6, textAlign: 'center', padding: 12 },
  foot: { fontFamily: f.regular, fontSize: 14, lineHeight: 20, letterSpacing: 0.14, color: c.grey500, textAlign: 'center' },
});

const s = StyleSheet.create({
  or: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  rule: { flex: 1, height: 2, borderRadius: 100, backgroundColor: c.grey50 },
  google: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 4,
    borderColor: c.grey100,
    backgroundColor: c.white,
  },
  foot: authStyles.foot,
});
