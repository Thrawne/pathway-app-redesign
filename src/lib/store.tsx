import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { careerById } from './careers';
import { deadline, isClosed, opportunities } from './opportunities';
import { pathFor } from './paths';

/**
 * App state, kept on the device for now. There is no backend yet: "accounts" are local
 * profiles so the flows can be walked end to end. Swap these actions for real auth calls later.
 */

export type Stage = 'student' | 'graduate' | 'professional';

export type Onboarding = {
  stage: Stage;
  degree?: string;
  field?: string;
  profession?: string;
  skills: string[];
  interests: string[];
  years?: string;
  internships?: string;
  goal?: string;
  commitment?: string;
};

export type Profile = { firstName: string; lastName: string; email: string };

export type Answer = 'have' | 'notyet' | 'notsure';

export type Pathway = {
  careerId: string;
  /** Step number the user chose to start at (from the skill check, or 1). */
  startStep: number;
  /** Step ids the user marked complete. Self-reported. */
  done: string[];
  startedAt: string;
};

export type NoteKind = 'opening' | 'roadmap' | 'streak' | 'info';

/** An in-app notification. Made on this device from things the user did; no push yet. */
export type Note = {
  id: string;
  kind: NoteKind;
  title: string;
  body: string;
  at: string;
  read: boolean;
  /** Route to open when tapped. */
  href?: string;
};

const note = (kind: NoteKind, title: string, body: string, href?: string): Note => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  kind,
  title,
  body,
  at: new Date().toISOString(),
  read: false,
  href,
});

/** Notes for open listings that match a career, e.g. right after a pathway starts. */
function openingNotes(careerId: string): Note[] {
  return opportunities
    .filter((o) => o.careerId === careerId && !isClosed(o))
    .map((o) =>
      note('opening', 'New opening that fits your path', `${o.title} at ${o.org} ${deadline(o).label.toLowerCase()}.`, `/opportunities/${o.id}`),
    );
}

/** Local calendar day, e.g. 2026-12-11. */
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

type State = {
  mode: 'none' | 'guest' | 'member';
  profile?: Profile;
  onboarding?: Onboarding;
  onboarded: boolean;
  saved: string[];
  /** Career ids the user has opened (drives the "Explore a pathway" goal). */
  viewed: string[];
  analyticsAsked: boolean;
  analyticsOn: boolean;
  pathway?: Pathway;
  /** Skill check answers per career: careerId -> skill name -> answer. */
  skillChecks: Record<string, Record<string, Answer>>;
  /** Days the user did something on their pathway (drives week dots and the heatmap). */
  activity: string[];
  /** Opportunity ids the user saved. */
  savedOpps: string[];
  /** "Notify me about new roles" on the Opportunities empty state. */
  notifyRoles: boolean;
  notes: Note[];
};

const initial: State = {
  mode: 'none',
  onboarded: false,
  saved: [],
  viewed: [],
  analyticsAsked: false,
  analyticsOn: true,
  skillChecks: {},
  activity: [],
  savedOpps: [],
  notifyRoles: false,
  notes: [],
};

const KEY = 'pathway:v1';

type Store = State & {
  hydrated: boolean;
  continueAsGuest: () => void;
  signUp: (p: Profile) => void;
  /** Returns an error message, or null when it worked. */
  logIn: (email: string) => string | null;
  finishOnboarding: (o?: Onboarding) => void;
  toggleSave: (id: string) => void;
  markViewed: (id: string) => void;
  setAnalytics: (on: boolean) => void;
  saveSkillCheck: (careerId: string, answers: Record<string, Answer>) => void;
  startPathway: (careerId: string, startStep: number) => void;
  toggleStep: (stepId: string) => void;
  toggleSaveOpp: (id: string) => void;
  setNotifyRoles: (on: boolean) => void;
  readNote: (id: string) => void;
  readAllNotes: () => void;
  signOut: () => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...initial, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  const update = useCallback((patch: Partial<State> | ((s: State) => Partial<State>)) => {
    setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  }, []);

  const store = useMemo<Store>(
    () => ({
      ...state,
      hydrated,
      continueAsGuest: () => update({ mode: 'guest' }),
      signUp: (profile) => update({ mode: 'member', profile, onboarded: false }),
      logIn: (email) => {
        const known = state.profile?.email.trim().toLowerCase();
        if (!known || known !== email.trim().toLowerCase()) {
          return 'We don’t recognise that email. Check it, or create an account.';
        }
        update({ mode: 'member' });
        return null;
      },
      finishOnboarding: (onboarding) => update({ onboarding, onboarded: true }),
      toggleSave: (id) =>
        update((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] })),
      markViewed: (id) => update((s) => (s.viewed.includes(id) ? {} : { viewed: [...s.viewed, id] })),
      setAnalytics: (on) => update({ analyticsOn: on, analyticsAsked: true }),
      saveSkillCheck: (careerId, answers) =>
        update((s) => ({
          skillChecks: { ...s.skillChecks, [careerId]: answers },
          activity: s.activity.includes(dayKey()) ? s.activity : [...s.activity, dayKey()],
        })),
      startPathway: (careerId, startStep) =>
        update((s) => {
          if (s.pathway?.careerId === careerId) return { pathway: { ...s.pathway, startStep } };
          const name = careerById(careerId)?.name ?? 'Your pathway';
          return {
            pathway: { careerId, startStep, done: [], startedAt: new Date().toISOString() },
            notes: [
              ...openingNotes(careerId),
              note('roadmap', 'Your roadmap is ready', `${name} starts at step ${startStep}. Pick it up from the Pathway tab.`, '/roadmap'),
              ...s.notes,
            ],
          };
        }),
      toggleStep: (stepId) =>
        update((s) => {
          if (!s.pathway) return {};
          const isDone = s.pathway.done.includes(stepId);
          const done = isDone ? s.pathway.done.filter((x) => x !== stepId) : [...s.pathway.done, stepId];
          // Finishing the last step of a stage earns a note.
          const stage = pathFor(s.pathway.careerId)?.stages.find((st) => st.steps.some((x) => x.id === stepId));
          const finished = !isDone && stage && stage.steps.every((x) => done.includes(x.id));
          return {
            pathway: { ...s.pathway, done },
            activity: isDone || s.activity.includes(dayKey()) ? s.activity : [...s.activity, dayKey()],
            notes: finished
              ? [note('roadmap', `You finished ${stage.title}`, `All ${stage.steps.length} steps are marked complete.`, '/roadmap'), ...s.notes]
              : s.notes,
          };
        }),
      toggleSaveOpp: (id) =>
        update((s) => ({ savedOpps: s.savedOpps.includes(id) ? s.savedOpps.filter((x) => x !== id) : [...s.savedOpps, id] })),
      setNotifyRoles: (on) =>
        update((s) => ({
          notifyRoles: on,
          notes: on
            ? [note('info', 'We will tell you about new roles', 'You get a note here when a listing matches your pathway.', '/opportunities'), ...s.notes]
            : s.notes,
        })),
      readNote: (id) => update((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
      readAllNotes: () => update((s) => ({ notes: s.notes.map((n) => ({ ...n, read: true })) })),
      // Keeps the local profile so "Log in" works again on this device.
      signOut: () => update({ mode: 'none' }),
    }),
    [state, hydrated, update],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
