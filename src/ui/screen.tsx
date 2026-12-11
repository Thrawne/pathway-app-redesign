import { ReactNode } from 'react';
import { ScrollView, StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { c } from './theme';

/** Height of the floating tab bar plus its gap, so scroll content clears it. */
export const TAB_BAR_SPACE = 57 + 8 + 24;

/** Tab screen: content starts 18pt under the status bar (Figma y=77) in a 361pt column. */
export function Screen({ children, tabs = true, gap = 16 }: { children: ReactNode; tabs?: boolean; gap?: number }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.white }}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top, 20) + 18,
        paddingHorizontal: 16,
        paddingBottom: (tabs ? TAB_BAR_SPACE : 24) + insets.bottom,
        gap,
      }}>
      {children}
    </ScrollView>
  );
}

/** Diagonal gradient fill for hero cards (Figma: white 45% → tint 70% → stronger tint 84%). */
export function Gradient({ id, stops, style }: { id: string; stops: [string, number][]; style?: StyleProp<ViewStyle> }) {
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, style]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            {stops.map(([color, at]) => (
              <Stop key={at} offset={at} stopColor={color} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
