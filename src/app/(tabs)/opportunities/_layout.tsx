import { Stack } from 'expo-router';

import { c } from '@/ui/theme';

export default function OpportunitiesLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.white } }} />;
}
