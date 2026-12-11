import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { useStore } from '@/lib/store';
import { AuthShell } from '@/ui/auth-shell';
import { authStyles, GoogleButton, OrDivider, Terms } from '@/ui/auth-parts';
import { Button, Field } from '@/ui/primitives';
import { c, f } from '@/ui/theme';

const emailOk = (e: string) => /^\S+@\S+\.\S+$/.test(e.trim());

export default function CreateAccount() {
  const { signUp, continueAsGuest } = useStore();
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tried, setTried] = useState(false);

  const errors = {
    first: first.trim() ? undefined : 'Enter your first name',
    last: last.trim() ? undefined : 'Enter your last name',
    email: emailOk(email) ? undefined : 'Enter a valid email address',
    password: password.length >= 8 ? undefined : 'Use at least 8 characters',
  };
  const valid = !Object.values(errors).some(Boolean);

  const submit = () => {
    setTried(true);
    if (!valid) return;
    signUp({ firstName: first.trim(), lastName: last.trim(), email: email.trim() });
    // Email verification comes in once there is a backend to send codes.
    router.replace('/onboarding');
  };

  const browse = () => {
    continueAsGuest();
    router.replace('/(tabs)/explore');
  };

  return (
    <AuthShell>
      <View style={{ gap: 12 }}>
        <Text accessibilityRole="header" style={authStyles.title}>
          Create an account
        </Text>
        <View style={{ gap: 24 }}>
          <View style={{ gap: 16 }}>
            <Field placeholder="First name" value={first} onChangeText={setFirst} autoComplete="given-name" textContentType="givenName" error={tried ? errors.first : undefined} />
            <Field placeholder="Last name" value={last} onChangeText={setLast} autoComplete="family-name" textContentType="familyName" error={tried ? errors.last : undefined} />
            <Field
              placeholder="Email address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              error={tried ? errors.email : undefined}
            />
            <Field
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secure
              autoComplete="new-password"
              textContentType="newPassword"
              onSubmitEditing={submit}
              error={tried ? errors.password : undefined}
            />
          </View>
          <Button label="Create account" onPress={submit} />
          <OrDivider />
          <GoogleButton />
          <View style={{ gap: 16 }}>
            <Text style={authStyles.foot}>
              Already have an account?{' '}
              <Text onPress={() => router.replace('/auth/login')} style={{ color: c.accent500, fontFamily: f.medium }}>
                Sign in
              </Text>
            </Text>
            <Terms />
            <Text style={authStyles.foot}>
              Just looking?{' '}
              <Text accessibilityRole="link" onPress={browse} style={{ color: c.accent500, fontFamily: f.medium }}>
                Browse careers first
              </Text>
            </Text>
          </View>
        </View>
      </View>
    </AuthShell>
  );
}
