import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { isEvening } from './time';
import { Animated, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Eliora design system: "night sky and lamplight". Eliora means "God is my light", and the
 * logo is a lamp, so the app is deep indigo with warm gold light. Night is the default for bedtime.
 */
const night = {
  bg: '#0E1230',
  bg2: '#151A44',
  card: '#1B2152',
  cardHi: '#252C66',
  text: '#F6EFE2',
  dim: '#B0AED0',
  faint: '#6F709C',
  accent: '#F4C25B',
  accentSoft: 'rgba(244,194,91,0.14)',
  accentText: '#2A1A00',
  border: 'rgba(255,255,255,0.08)',
  shadow: '#000',
};
const day: typeof night = {
  bg: '#FBF6EC',
  bg2: '#F2E8D6',
  card: '#FFFFFF',
  cardHi: '#FFF6E5',
  text: '#272246',
  dim: '#635F82',
  faint: '#A29EBA',
  accent: '#E09A2E',
  accentSoft: 'rgba(224,154,46,0.14)',
  accentText: '#2A1A00',
  border: 'rgba(39,34,70,0.08)',
  shadow: '#7A6A4A',
};
export type Palette = typeof night;

/** Nunito: rounded, friendly and very readable for parents reading aloud. */
export const F = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  heavy: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
};

export const R = { sm: 12, md: 18, lg: 24, xl: 32, pill: 999 };

const Ctx = createContext<{ c: Palette; isNight: boolean; toggle: () => void }>({ c: night, isNight: true, toggle: () => {} });

const THEME_KEY = 'eliora.theme.v1';
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Day colors in the daytime, night colors in the evening, unless the parent picked one.
  const [isNight, setNight] = useState(isEvening());
  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((v) => { if (v === 'night' || v === 'day') setNight(v === 'night'); }).catch(() => {});
  }, []);
  const toggle = () => setNight((v) => { AsyncStorage.setItem(THEME_KEY, v ? 'day' : 'night').catch(() => {}); return !v; });
  return <Ctx.Provider value={{ c: isNight ? night : day, isNight, toggle }}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);

/** Full-screen background: a soft night-sky gradient. */
export function Screen({ children, style, top }: { children: React.ReactNode; style?: ViewStyle; top?: boolean }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient colors={[c.bg2, c.bg, c.bg]} locations={[0, 0.45, 1]} style={[{ flex: 1, paddingTop: top ? insets.top : 0 }, style]}>
      {children}
    </LinearGradient>
  );
}

type TP = { children: React.ReactNode; style?: StyleProp<TextStyle>; color?: string; numberOfLines?: number; center?: boolean };
const mk = (size: number, family: string, line: number, dim = false) =>
  function T({ children, style, color, numberOfLines, center }: TP) {
    const { c } = useTheme();
    return (
      <Text numberOfLines={numberOfLines} style={[{ color: color ?? (dim ? c.dim : c.text), fontSize: size, lineHeight: line, fontFamily: family, textAlign: center ? 'center' : undefined }, style]}>
        {children}
      </Text>
    );
  };
export const Display = mk(34, F.black, 40);
export const Title = mk(26, F.heavy, 32);
export const Heading = mk(20, F.heavy, 26);
export const Body = mk(17, F.semibold, 25);
export const Small = mk(14, F.semibold, 19, true);
export const Label = mk(12, F.heavy, 16, true);

/** Gentle press feedback: cards and buttons give a little when touched. */
export function Tap({ children, onPress, disabled, style, label }: { children: React.ReactNode; onPress?: () => void; disabled?: boolean; style?: StyleProp<ViewStyle>; label?: string }) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.spring(scale, { toValue: v, useNativeDriver: Platform.OS !== 'web', speed: 40, bounciness: 6 }).start();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} disabled={disabled || !onPress} onPressIn={() => to(0.96)} onPressOut={() => to(1)}>
      <Animated.View style={[style, { transform: [{ scale }], opacity: disabled ? 0.45 : 1 }]}>{children}</Animated.View>
    </Pressable>
  );
}

type IconName = React.ComponentProps<typeof Ionicons>['name'];
export type { IconName };
export const Icon = ({ name, size = 22, color }: { name: IconName; size?: number; color?: string }) => {
  const { c } = useTheme();
  return <Ionicons name={name} size={size} color={color ?? c.text} />;
};

/** Pill button. kind: primary (gold), soft (card), ghost (outline). */
export function Button({ label, icon, onPress, kind = 'soft', disabled, sub, full = true }: {
  label: string; icon?: IconName; onPress?: () => void; kind?: 'primary' | 'soft' | 'ghost'; disabled?: boolean; sub?: string | null; full?: boolean;
}) {
  const { c } = useTheme();
  const bg = kind === 'primary' ? c.accent : kind === 'soft' ? c.card : 'transparent';
  const fg = kind === 'primary' ? c.accentText : c.text;
  return (
    <Tap onPress={onPress} disabled={disabled} label={label} style={[s.btn, { backgroundColor: bg, borderColor: kind === 'ghost' ? c.faint : c.border, alignSelf: full ? 'stretch' : 'flex-start' }]}>
      {icon ? <Ionicons name={icon} size={22} color={fg} style={{ marginRight: 10 }} /> : null}
      <View style={{ flexShrink: 1 }}>
        <Text style={{ color: fg, fontSize: 17, fontFamily: F.heavy }}>{label}</Text>
        {sub ? <Text style={{ color: kind === 'primary' ? 'rgba(42,26,0,0.7)' : c.dim, fontSize: 13, fontFamily: F.semibold, marginTop: 1 }}>{sub}</Text> : null}
      </View>
    </Tap>
  );
}

/** Round icon button with a label underneath: the story page's action row. */
export function ActionCircle({ icon, label, onPress, primary, disabled }: { icon: IconName; label: string; onPress?: () => void; primary?: boolean; disabled?: boolean }) {
  const { c } = useTheme();
  return (
    <Tap onPress={onPress} disabled={disabled} label={label} style={{ alignItems: 'center', width: 78 }}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: primary ? c.accent : c.card, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={28} color={primary ? c.accentText : c.text} />
      </View>
      <Text style={{ color: c.text, fontFamily: F.bold, fontSize: 13, marginTop: 6, textAlign: 'center' }} numberOfLines={2}>{label}</Text>
    </Tap>
  );
}

export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress: () => void; icon?: IconName }) {
  const { c } = useTheme();
  return (
    <Tap onPress={onPress} label={label} style={[s.chip, { backgroundColor: active ? c.accent : c.card, borderColor: active ? c.accent : c.border }]}>
      {icon ? <Ionicons name={icon} size={15} color={active ? c.accentText : c.dim} style={{ marginRight: 6 }} /> : null}
      <Text style={{ color: active ? c.accentText : c.text, fontFamily: F.bold, fontSize: 14 }}>{label}</Text>
    </Tap>
  );
}

export function SectionHeader({ title, sub, action, onAction }: { title: string; sub?: string; action?: string; onAction?: () => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 28, marginBottom: 12, paddingHorizontal: 20 }}>
      <View style={{ flexShrink: 1 }}>
        <Heading>{title}</Heading>
        {sub ? <Small style={{ marginTop: 2 }}>{sub}</Small> : null}
      </View>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={12}>
          <Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 14 }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Big screen title in the iOS "large title" style, with an optional icon button on the right. */
export function ScreenTitle({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 }}>
      <View style={{ flex: 1 }}>
        <Display>{title}</Display>
        {sub ? <Small style={{ marginTop: 2 }}>{sub}</Small> : null}
      </View>
      {right}
    </View>
  );
}

export function Badge({ text, icon }: { text: string; icon?: IconName }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: c.accentSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: R.pill }}>
      {icon ? <Ionicons name={icon} size={12} color={c.accent} style={{ marginRight: 4 }} /> : null}
      <Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 12 }}>{text}</Text>
    </View>
  );
}

export function Panel({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return <View style={[{ backgroundColor: c.card, borderRadius: R.lg, borderWidth: 1, borderColor: c.border, padding: 18 }, style]}>{children}</View>;
}

// ---- Older names, kept so every screen keeps working ----
export const H = ({ children, size }: { children: React.ReactNode; size?: number }) => <Heading style={size ? { fontSize: size, lineHeight: size * 1.25, marginVertical: 8 } : { marginVertical: 8 }}>{children}</Heading>;
export const P = ({ children, dim, size }: { children: React.ReactNode; dim?: boolean; size?: number }) => {
  const { c } = useTheme();
  return <Body color={dim ? c.dim : undefined} style={size ? { fontSize: size, lineHeight: size * 1.45 } : undefined}>{children}</Body>;
};
export const BigButton = ({ label, onPress, disabled, sub, primary }: { label: string; onPress: () => void; disabled?: boolean; sub?: string | null; primary?: boolean }) => (
  <View style={{ marginVertical: 6 }}><Button label={label} onPress={onPress} disabled={disabled} sub={sub} kind={primary ? 'primary' : 'soft'} /></View>
);
export const Card = ({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) => {
  const { c } = useTheme();
  return <Tap onPress={onPress} style={{ backgroundColor: c.card, borderRadius: R.lg, borderWidth: 1, borderColor: c.border, padding: 14, marginVertical: 6 }}>{children}</Tap>;
};

const s = StyleSheet.create({
  btn: { minHeight: 60, borderRadius: R.pill, borderWidth: 1, paddingHorizontal: 22, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', height: 40, paddingHorizontal: 16, borderRadius: R.pill, borderWidth: 1, marginRight: 8 },
});
