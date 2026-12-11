import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { useStore } from '@/lib/store';
import { AuthShell } from '@/ui/auth-shell';
import { authStyles, GoogleButton, OrDivider, Terms } from '@/ui/auth-parts';
import { Button, Field, Link } from '@/ui/primitives';
import { c, f } from '@/ui/theme';

export default function LogIn() {
  const { logIn, onboarded } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | undefined>();

  const submit = () => {
    if (!email.trim() || !password) {
      setError('Enter your email and password');
      return;
    }
    const err = logIn(email);
    if (err) return setError(err);
    router.replace(onboarded ? '/home' : '/onboarding');
  };

  return (
    <AuthShell>
      <View style={{ gap: 16 }}>
        <Text accessibilityRole="header" style={[authStyles.title, { padding: 0, lineHeight: 28 }]}>
          Log in
        </Text>
        <View style={{ gap: 12 }}>
          <Field
            placeholder="Email address"
            value={email}
            onChangeText={(v) => {
              setEmail(v);
              setError(undefined);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            error={error}
          />
          <Field placeholder="Password" value={password} onChangeText={setPassword} secure autoComplete="current-password" textContentType="password" onSubmitEditing={submit} />
          <Link
            label="Forgot password?"
            onPress={() => Alert.alert('Not connected yet', 'Password reset arrives with real accounts.')}
            style={{ alignSelf: 'flex-start' }}
          />
        </View>
        <Button label="Log in" onPress={submit} />
        <OrDivider />
        <GoogleButton />
        <Text style={authStyles.foot}>
          Don’t have an account?{' '}
          <Text onPress={() => router.replace('/auth/create')} style={{ color: c.accent500, fontFamily: f.medium }}>
            Create one
          </Text>
        </Text>
        <Terms />
      </View>
    </AuthShell>
  );
}
