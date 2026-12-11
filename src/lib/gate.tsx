import { router } from 'expo-router';
import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { View } from 'react-native';

import { Button, Sheet } from '@/ui/primitives';
import { useStore } from './store';

/**
 * Guests can browse careers freely. Anything saved to an account goes through `gate()`,
 * which shows the Figma "Sign in to …" sheet instead of running the action.
 */

export type GateReason = 'save' | 'skills' | 'pathway' | 'home';

const copy: Record<GateReason, { title: string; body: string }> = {
  save: {
    title: 'Sign in to save careers',
    body: 'Saved careers live in your account, so you need one. Browsing careers stays open to everyone.',
  },
  skills: {
    title: 'Sign in to check your skills',
    body: 'Your result is saved to your pathway, so you need an account. Browsing careers stays open to everyone.',
  },
  pathway: {
    title: 'Sign in to start this pathway',
    body: 'Your roadmap and progress are saved to your account, so you need one. Browsing careers stays open to everyone.',
  },
  home: {
    title: 'Sign in to see your progress',
    body: 'Goals, projects and trophies are saved to your account. Browsing careers stays open to everyone.',
  },
};

type Gate = (reason: GateReason, action?: () => void) => void;
const Ctx = createContext<Gate>(() => {});

export function GateProvider({ children }: { children: ReactNode }) {
  const { mode } = useStore();
  const [reason, setReason] = useState<GateReason | null>(null);

  const gate = useCallback<Gate>(
    (r, action) => {
      if (mode === 'member') action?.();
      else setReason(r);
    },
    [mode],
  );

  const go = (path: '/auth/create' | '/auth/login') => {
    setReason(null);
    router.push(path);
  };

  const value = useMemo(() => gate, [gate]);
  const c = reason ? copy[reason] : null;

  return (
    <Ctx.Provider value={value}>
      {children}
      <Sheet visible={!!reason} onClose={() => setReason(null)} title={c?.title} body={c?.body}>
        <View style={{ gap: 8 }}>
          <Button label="Create account" size="md" onPress={() => go('/auth/create')} />
          <Button label="Sign in" size="md" variant="secondary" onPress={() => go('/auth/login')} />
        </View>
      </Sheet>
    </Ctx.Provider>
  );
}

export const useGate = () => useContext(Ctx);
