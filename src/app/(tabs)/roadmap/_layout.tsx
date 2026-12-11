import { Stack } from 'expo-router';

import { c } from '@/ui/theme';

// Steps and the skill check open inside the Pathway tab so the tab bar stays visible.
export default function RoadmapStack() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.white } }} />;
}
