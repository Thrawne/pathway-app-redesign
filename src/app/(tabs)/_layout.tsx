import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Tabs, useSegments } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Art } from '@/ui/art';
import type { ArtName } from '@/ui/art-data';
import { c, f } from '@/ui/theme';

// Liquid glass tab bar. The active tab is wider and shows its label beside the icon (Figma),
// and everything is driven by one animated value `sel`, so tabs resize smoothly instead of reflowing.
// Hold and drag lifts a large glass lens that follows the finger (iOS 26 style).
const items: Record<string, { label: string; icon: ArtName }> = {
  home: { label: 'Home', icon: 'navHome' },
  explore: { label: 'Explore', icon: 'navExplore' },
  roadmap: { label: 'Pathway', icon: 'navRoad' },
  opportunities: { label: 'Jobs', icon: 'navJobs' },
  saved: { label: 'Saved', icon: 'navSaved' },
};

const PAD = 8;
const SLOT_H = 48;
const LENS_GROW = 1.4; // lens width vs the active tab while dragging
const LENS_H = 76;
const glide = { duration: 320, easing: Easing.out(Easing.cubic) };
const settle = { duration: 240, easing: Easing.out(Easing.cubic) };
const glass = Platform.OS === 'ios' && isLiquidGlassAvailable();

/** Width of the active tab for a given inner bar width. */
function activeW(inner: number) {
  'worklet';
  return Math.min(136, inner * 0.4);
}

/** The bar surface. Children go inside the glass view so iOS draws them above the material. */
function Shell({ children, onLayout }: { children: React.ReactNode; onLayout: (e: LayoutChangeEvent) => void }) {
  if (glass) {
    return (
      <GlassView glassEffectStyle="regular" tintColor="rgba(255,255,255,0.35)" style={s.bar} onLayout={onLayout} accessibilityRole="tablist">
        {children}
      </GlassView>
    );
  }
  return (
    <View style={s.bar} onLayout={onLayout} accessibilityRole="tablist">
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.round, { overflow: 'hidden' }]}>
        <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.72)' }]} />
      </View>
      {children}
    </View>
  );
}

function Slot({
  index,
  label,
  icon,
  on,
  lit,
  sel,
  inner,
  n,
  onPress,
}: {
  index: number;
  label: string;
  icon: ArtName;
  on: boolean;
  lit: boolean;
  sel: SharedValue<number>;
  inner: SharedValue<number>;
  n: number;
  onPress: () => void;
}) {
  // How "selected" this slot is right now, 0..1.
  const box = useAnimatedStyle(() => {
    // Always return the same keys: a stale `flex` from a first pass would override the width.
    const B = inner.get();
    if (!B) return { width: 0 };
    const A = activeW(B);
    const small = (B - A) / (n - 1);
    const k = Math.max(0, 1 - Math.abs(sel.get() - index));
    return { width: small + (A - small) * k };
  });
  const text = useAnimatedStyle(() => {
    const k = Math.max(0, 1 - Math.abs(sel.get() - index));
    return { maxWidth: 96 * k, opacity: k * k, marginLeft: 6 * k };
  });
  return (
    <Animated.View style={[s.slot, box]}>
      <Pressable
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: on }}
        delayLongPress={200}
        onLongPress={() => {}}
        onPress={onPress}
        style={({ pressed }) => [s.slotInner, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
        <Art name={icon} width={24} height={24} color={lit ? c.accent500 : c.grey900} />
        <Animated.View style={[s.labelBox, text]}>
          <Text numberOfLines={1} ellipsizeMode="clip" style={[s.label, { color: c.accent600 }]}>
            {label}
          </Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const segments = useSegments() as string[];
  const routes = state.routes.filter((r) => items[r.name]);
  const n = routes.length;
  const active = routes.findIndex((r) => r.key === state.routes[state.index].key);
  const [hover, setHover] = useState<number | null>(null);

  const inner = useSharedValue(0); // bar width minus padding
  const sel = useSharedValue(active); // animated selected index, fractional while moving
  const fx = useSharedValue(0); // finger x while dragging
  const lift = useSharedValue(0); // 0 resting, 1 lens lifted
  const dragging = useSharedValue(false);
  const lastHover = useSharedValue(-1);
  const measured = useRef(false);

  useEffect(() => {
    if (!measured.current || dragging.get()) return;
    sel.set(withTiming(active, glide));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const onLayout = (e: LayoutChangeEvent) => {
    inner.set(e.nativeEvent.layout.width - PAD * 2);
    if (!measured.current) sel.set(active);
    measured.current = true;
  };

  const go = (i: number) => {
    setHover(null);
    if (i !== active && routes[i]) navigateToTab(routes[i].key);
    else sel.set(withTiming(active, settle));
  };
  const tick = (i: number) => {
    setHover(i);
    if (Platform.OS !== 'web') Haptics.selectionAsync();
  };

  const indexAt = (x: number) => {
    'worklet';
    const B = inner.get();
    return Math.min(n - 1, Math.max(0, (x - PAD) / (B / n) - 0.5));
  };

  const pan = usePanGesture({
    activateAfterLongPress: 220,
    onActivate: (e) => {
      'worklet';
      dragging.set(true);
      lastHover.set(-1);
      fx.set(e.x);
      lift.set(withTiming(1, { duration: 200, easing: Easing.out(Easing.cubic) }));
      sel.set(withTiming(indexAt(e.x), { duration: 140 }));
    },
    onUpdate: (e) => {
      'worklet';
      fx.set(e.x);
      const f = indexAt(e.x);
      sel.set(f);
      const i = Math.round(f);
      if (i !== lastHover.get()) {
        lastHover.set(i);
        scheduleOnRN(tick, i);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      const i = Math.round(indexAt(e.x));
      dragging.set(false);
      lift.set(withTiming(0, settle));
      sel.set(withTiming(i, settle));
      scheduleOnRN(go, i);
    },
    onFinalize: () => {
      'worklet';
      if (dragging.get()) {
        dragging.set(false);
        lift.set(withTiming(0, settle));
      }
    },
  });

  // Lavender highlight behind the active tab.
  const pill = useAnimatedStyle(() => {
    const B = inner.get();
    const A = activeW(B);
    const small = (B - A) / (n - 1);
    return {
      opacity: B ? 1 - lift.get() : 0,
      width: A,
      transform: [{ translateX: PAD + sel.get() * small }],
    };
  });

  // Glass lens that lifts out of the bar and follows the finger.
  const lens = useAnimatedStyle(() => {
    const B = inner.get();
    const A = activeW(B);
    const l = lift.get();
    const small = (B - A) / (n - 1);
    const restX = PAD + sel.get() * small + A / 2;
    const cx = restX + (fx.get() - restX) * l;
    const w = A * (1 + (LENS_GROW - 1) * l);
    const h = SLOT_H + (LENS_H - SLOT_H) * l;
    const minX = w / 2 - 6;
    const maxX = B + PAD * 2 - w / 2 + 6;
    return {
      opacity: l,
      width: w,
      height: h,
      top: PAD + SLOT_H / 2 - h / 2,
      transform: [{ translateX: Math.min(Math.max(cx, minX), maxX) - w / 2 }],
    };
  });

  // Listing detail has its own Save / Apply footer (Figma), so the bar steps aside.
  if (segments.includes('opportunities') && segments.at(-1) === '[id]') return null;

  return (
    <View pointerEvents="box-none" style={[s.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <GestureDetector gesture={pan}>
        <View style={s.box}>
          <Shell onLayout={onLayout}>
            <Animated.View pointerEvents="none" style={[s.pill, pill]} />
            {routes.map((route, i) => {
              const item = items[route.name];
              const on = active === i;
              return (
                <Slot
                  key={route.key}
                  index={i}
                  label={item.label}
                  icon={item.icon}
                  on={on}
                  lit={hover === null ? on : hover === i}
                  sel={sel}
                  inner={inner}
                  n={n}
                  onPress={() => {
                    if (on) return;
                    if (Platform.OS !== 'web') Haptics.selectionAsync();
                    navigateToTab(route.key);
                  }}
                />
              );
            })}
          </Shell>
          <Animated.View pointerEvents="none" style={[s.lens, lens]}>
            {glass ? (
              <GlassView glassEffectStyle="clear" style={[StyleSheet.absoluteFill, s.round]} />
            ) : (
              <View style={[StyleSheet.absoluteFill, s.round, s.lensFallback]} />
            )}
          </Animated.View>
        </View>
      </GestureDetector>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.white } }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="roadmap" />
      <Tabs.Screen name="opportunities" />
      <Tabs.Screen name="saved" />
    </Tabs>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 16 },
  box: { width: '100%', maxWidth: 420 },
  round: { borderRadius: 1000 },
  bar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: PAD,
    borderRadius: 1000,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(255,255,255,0.3)',
    boxShadow: '0px 16px 20px rgba(0,0,0,0.12)',
  },
  pill: { position: 'absolute', left: 0, top: PAD, height: SLOT_H, borderRadius: 1000, backgroundColor: 'rgba(236,225,253,0.95)' },
  lens: {
    position: 'absolute',
    left: 0,
    borderRadius: 1000,
    boxShadow: '0px 8px 24px rgba(0,0,0,0.16)',
  },
  lensFallback: { backgroundColor: 'rgba(255,255,255,0.28)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)' },
  slot: { height: SLOT_H, overflow: 'hidden' },
  slotInner: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  labelBox: { overflow: 'hidden' },
  label: { fontFamily: f.medium, fontSize: 14, lineHeight: 18 },
});
