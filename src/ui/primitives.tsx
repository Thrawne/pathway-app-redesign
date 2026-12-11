import { ReactNode, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowsLeftLine, DownFill, Eye2Line, Eye2OffLine, CheckCircleFill, SearchLine } from './icons';
import { c, f, t } from './theme';

/* ---------- Button ----------
   Figma "Button": 4px darker bottom edge. Pressing sinks it by 2px, nothing more. */
type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary';
  /** 'lg' = 16 radius / 12 vertical padding (forms), 'md' = 12 radius / 48 high (cards). */
  size?: 'lg' | 'md';
  icon?: ReactNode;
  iconRight?: ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  icon,
  iconRight,
  disabled,
  style,
}: ButtonProps) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        size === 'lg' ? s.btnLg : s.btnMd,
        primary ? s.btnPrimary : s.btnSecondary,
        pressed && { borderBottomWidth: 2, transform: [{ translateY: 2 }] },
        disabled && { opacity: 0.5 },
        style,
      ]}>
      {icon}
      <Text numberOfLines={1} style={[s.btnLabel, { color: primary ? c.white : c.grey700 }]}>
        {label}
      </Text>
      {iconRight}
    </Pressable>
  );
}

/* ---------- Text link ---------- */
export function Link({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<TextStyle> }) {
  return (
    <Text accessibilityRole="link" onPress={onPress} style={[t.sm, { color: c.accent500, letterSpacing: 0.14 }, style]}>
      {label}
    </Text>
  );
}

/* ---------- Focus ring: same treatment as the error state, in accent purple ---------- */
export const focusRing: ViewStyle = { borderColor: c.accent500 };

/** Tracks focus for a TextInput while keeping any onFocus/onBlur the caller passed. */
export function useFocus(props: Pick<TextInputProps, 'onFocus' | 'onBlur'> = {}) {
  const [focused, setFocused] = useState(false);
  return {
    focused,
    handlers: {
      onFocus: (e: Parameters<NonNullable<TextInputProps['onFocus']>>[0]) => {
        setFocused(true);
        props.onFocus?.(e);
      },
      onBlur: (e: Parameters<NonNullable<TextInputProps['onBlur']>>[0]) => {
        setFocused(false);
        props.onBlur?.(e);
      },
    },
  };
}

/* ---------- Field ---------- */
export function Field({
  error,
  secure,
  style,
  onFocus,
  onBlur,
  ...rest
}: TextInputProps & { error?: string; secure?: boolean }) {
  const [hidden, setHidden] = useState(true);
  const { focused, handlers } = useFocus({ onFocus, onBlur });
  return (
    <View style={{ gap: 4, width: '100%' }}>
      <View style={[s.input, focused && focusRing, error ? { borderColor: c.redFg } : null]}>
        <TextInput
          placeholderTextColor={c.grey300}
          secureTextEntry={secure && hidden}
          style={[s.inputText, style]}
          {...rest}
          {...handlers}
        />
        {secure ? (
          <Pressable
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden((h) => !h)}>
            {hidden ? <Eye2Line size={20} color={c.grey300} /> : <Eye2OffLine size={20} color={c.grey300} />}
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={[t.xs, { color: c.redFg }]}>{error}</Text> : null}
    </View>
  );
}

/* ---------- Search field (Explore, Opportunities) ---------- */
export function SearchField({
  style,
  ...rest
}: Omit<TextInputProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  const { focused, handlers } = useFocus(rest);
  return (
    <View style={[s.search, focused && focusRing, style]}>
      <SearchLine size={20} color={focused ? c.accent500 : c.grey500} />
      <TextInput placeholderTextColor={c.grey500} returnKeyType="search" style={s.searchInput} {...rest} {...handlers} />
    </View>
  );
}

/* ---------- Select: a field that opens a sheet of options ---------- */
export function Select({
  placeholder,
  value,
  options,
  onChange,
  style,
}: {
  placeholder: string;
  value?: string;
  options: string[];
  onChange: (v: string) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value ? `${placeholder}: ${value}` : placeholder}
        onPress={() => setOpen(true)}
        style={[s.input, style]}>
        <Text numberOfLines={1} style={[s.selectText, value ? { color: c.grey900 } : null]}>
          {value ?? placeholder}
        </Text>
        <DownFill size={20} color={c.grey300} />
      </Pressable>
      <Sheet visible={open} onClose={() => setOpen(false)} title={placeholder}>
        <ScrollView style={{ maxHeight: 360 }} contentContainerStyle={{ gap: 4 }}>
          {options.map((o) => {
            const on = o === value;
            return (
              <Pressable
                key={o}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => {
                  onChange(o);
                  setOpen(false);
                }}
                style={({ pressed }) => [s.option, on && { backgroundColor: c.accent50 }, pressed && { opacity: 0.7 }]}>
                <Text style={[t.md, { flex: 1, color: on ? c.accent900 : c.grey800 }]}>{o}</Text>
                {on ? <CheckCircleFill size={20} color={c.accent500} /> : null}
              </Pressable>
            );
          })}
        </ScrollView>
      </Sheet>
    </>
  );
}

/* ---------- Tag (level chips etc.) ---------- */
const tagTones = {
  green: [c.greenBg, c.greenFg],
  amber: [c.amberBg, c.amberFg],
  red: [c.redBg, c.redFg],
  accent: [c.accent50, c.accent600],
  blue: ['#D7EFFF', '#0B6AA8'],
  grey: [c.grey50, c.grey700],
} as const;

export function Tag({ label, tone = 'green' }: { label: string; tone?: keyof typeof tagTones }) {
  const [bg, fg] = tagTones[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start' }}>
      <Text style={{ fontFamily: f.medium, fontSize: 12, lineHeight: 17, color: fg }}>{label}</Text>
    </View>
  );
}

/* ---------- Segmented pills (Careers / Compare, Overview / Requirements ...) ---------- */
export function Pills<T extends string>({
  items,
  value,
  onChange,
  small,
}: {
  items: { key: T; label: string }[];
  value: T;
  onChange: (k: T) => void;
  small?: boolean;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: small ? 6 : 8 }}>
      {items.map((it) => {
        const on = it.key === value;
        return (
          <Pressable
            key={it.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(it.key)}
            style={[
              s.pill,
              small && { paddingHorizontal: 12 },
              on
                ? { backgroundColor: c.accent50, borderColor: c.accent100 }
                : { backgroundColor: small ? c.white : c.surface, borderColor: small ? c.grey100 : c.grey50 },
            ]}>
            <Text
              style={{
                fontFamily: f.medium,
                fontSize: small ? 13 : 14,
                lineHeight: small ? 18 : 20,
                color: on ? c.accent600 : c.grey600,
              }}>
              {it.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/* ---------- Bottom sheet (Figma "Sheet": inset 8, radius 32, grabber, 40% scrim) ---------- */
export function Sheet({
  visible,
  onClose,
  title,
  body,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  body?: string;
  children?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable accessibilityLabel="Close" style={s.scrim} onPress={onClose} />
      <View style={[s.sheet, { bottom: Math.max(insets.bottom, 8) }]}>
        <View style={s.grabber} />
        {title || body ? (
          <View style={{ gap: 12, width: '100%' }}>
            {title ? <Text style={s.sheetTitle}>{title}</Text> : null}
            {body ? <Text style={s.sheetBody}>{body}</Text> : null}
          </View>
        ) : null}
        <View style={{ width: '100%' }}>{children}</View>
      </View>
    </Modal>
  );
}

/* ---------- Card shell used on Home ---------- */
export function Panel({ title, children, style }: { title: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[s.panel, style]}>
      <Text style={s.panelTitle}>{title}</Text>
      {children}
    </View>
  );
}

/** Grey "Back" chip used at the top of pushed screens. */
export function BackPill({ onPress, label = 'Back' }: { onPress: () => void; label?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [s.back, pressed && { opacity: 0.7 }]}>
      <ArrowsLeftLine size={20} color={c.grey600} />
      <Text style={{ fontFamily: f.medium, fontSize: 14, lineHeight: 20, color: c.grey600 }}>{label}</Text>
    </Pressable>
  );
}

/** 8px progress bar. `value` is 0..1. */
export function Bar({ value, color = c.accent500, track = c.divider }: { value: number; color?: string; track?: string }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      style={{ height: 8, borderRadius: 4, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${Math.min(1, Math.max(0, value)) * 100}%`, height: 8, borderRadius: 4, backgroundColor: color }} />
    </View>
  );
}

export function Dot() {
  return <View style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: c.grey300 }} />;
}

const s = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 4,
  },
  btnLg: { borderRadius: 16, paddingVertical: 12 },
  btnMd: { borderRadius: 12, height: 48 },
  btnPrimary: { backgroundColor: c.accent500, borderColor: c.accent600 },
  btnSecondary: { backgroundColor: c.white, borderColor: c.grey100, borderWidth: 1, borderBottomWidth: 4 },
  btnLabel: { fontFamily: f.medium, fontSize: 16, lineHeight: 20, letterSpacing: 0.16 },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    backgroundColor: c.white,
    borderWidth: 1.33,
    borderColor: c.grey50,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 42,
  },
  inputText: {
    flex: 1,
    fontFamily: f.regular,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0.16,
    color: c.grey900,
    paddingVertical: 10,
  },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: c.grey100,
    borderRadius: 12,
    backgroundColor: c.white,
  },
  searchInput: { flex: 1, fontFamily: f.regular, fontSize: 15, color: c.grey900, height: '100%' },
  selectText: { flex: 1, fontFamily: f.medium, fontSize: 14, lineHeight: 24, letterSpacing: -0.14, color: c.grey300 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 12, borderRadius: 12 },
  pill: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: c.grey50,
    borderRadius: 8,
    paddingLeft: 8,
    paddingRight: 12,
    paddingVertical: 6,
  },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: c.scrim },
  sheet: {
    position: 'absolute',
    left: 8,
    right: 8,
    backgroundColor: c.white,
    borderRadius: 32,
    paddingTop: 12,
    paddingBottom: 24,
    paddingHorizontal: 20,
    gap: 14,
    alignItems: 'center',
  },
  grabber: { width: 36, height: 5, borderRadius: 3, backgroundColor: '#D9D9D9' },
  sheetTitle: { fontFamily: f.medium, fontSize: 20, lineHeight: 28, color: c.grey900 },
  sheetBody: { fontFamily: f.regular, fontSize: 14, lineHeight: 18, color: c.grey600 },
  panel: { borderWidth: 1, borderColor: c.grey100, borderRadius: 20, padding: 12, gap: 8 },
  panelTitle: { fontFamily: f.medium, fontSize: 14, lineHeight: 16, color: c.grey500, paddingVertical: 4 },
});
