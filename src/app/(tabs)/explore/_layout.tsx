import { Stack } from 'expo-router';

import { c } from '@/ui/theme';

// Career detail is pushed inside the Explore tab so the tab bar stays visible (as in Figma).
export default function ExploreStack() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.white } }} />;
}
