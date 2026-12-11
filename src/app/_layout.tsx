import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { GateProvider } from '@/lib/gate';
import { StoreProvider, useStore } from '@/lib/store';
import { c } from '@/ui/theme';

SplashScreen.preventAutoHideAsync();

function Root() {
  const { hydrated } = useStore();
  const [fontsLoaded] = useFonts({
    'Borscha-SemiBold': require('../../assets/fonts/Borscha-SemiBold.ttf'),
    'NeueMontreal-Regular': require('../../assets/fonts/neuemontreal-regular.otf'),
    'NeueMontreal-Medium': require('../../assets/fonts/neuemontreal-medium.otf'),
    'NeueMontreal-Bold': require('../../assets/fonts/neuemontreal-bold.otf'),
  });
  const ready = fontsLoaded && hydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <GateProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.white } }}>
        <Stack.Screen name="index" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="skill-check" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="notifications" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </GateProvider>
  );
}

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StoreProvider>
          <Root />
        </StoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
