import React, { createContext, useContext, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

/** Calm bedtime palette. Night is the default because this is a bedtime app. */
const night = {
  bg: '#14182b', card: '#1f2540', text: '#f3ead7', dim: '#a9a3b8', accent: '#f2c46d', accentText: '#1a1a1a', border: '#2c3354',
};
const day = {
  bg: '#fbf5ea', card: '#ffffff', text: '#2b2440', dim: '#6d6680', accent: '#e0a23a', accentText: '#1a1a1a', border: '#eadfcb',
};
export type Palette = typeof night;

const Ctx = createContext<{ c: Palette; isNight: boolean; toggle: () => void }>({ c: night, isNight: true, toggle: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isNight, setNight] = useState(true);
  return <Ctx.Provider value={{ c: isNight ? night : day, isNight, toggle: () => setNight((v) => !v) }}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);

export function Screen({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { c } = useTheme();
  return <View style={[{ flex: 1, backgroundColor: c.bg }, style]}>{children}</View>;
}

export function H({ children, size = 24 }: { children: React.ReactNode; size?: number }) {
  const { c } = useTheme();
  return <Text style={{ color: c.text, fontSize: size, fontWeight: '700', marginVertical: 8 }}>{children}</Text>;
}

export function P({ children, dim, size = 16 }: { children: React.ReactNode; dim?: boolean; size?: number }) {
  const { c } = useTheme();
  return <Text style={{ color: dim ? c.dim : c.text, fontSize: size, lineHeight: size * 1.45 }}>{children}</Text>;
}

/** Big, kid-friendly tap target (min 64pt tall). */
export function BigButton({ label, onPress, disabled, sub, primary }: { label: string; onPress: () => void; disabled?: boolean; sub?: string | null; primary?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: primary ? c.accent : c.card, borderColor: c.border, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
      ]}
    >
      <Text style={{ fontSize: 20, fontWeight: '700', color: primary ? c.accentText : c.text }}>{label}</Text>
      {sub ? <Text style={{ fontSize: 14, color: primary ? c.accentText : c.dim, marginTop: 2 }}>{sub}</Text> : null}
    </Pressable>
  );
}

export function Card({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [s.card, { backgroundColor: c.card, borderColor: c.border, opacity: pressed ? 0.85 : 1 }]}>
      {children}
    </Pressable>
  );
}

export function Badge({ text }: { text: string }) {
  const { c } = useTheme();
  return <Text style={{ alignSelf: 'flex-start', backgroundColor: c.border, color: c.accent, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, fontSize: 13, marginTop: 4, overflow: 'hidden' }}>{text}</Text>;
}

const s = StyleSheet.create({
  btn: { minHeight: 64, borderRadius: 18, borderWidth: 1, paddingHorizontal: 20, paddingVertical: 12, justifyContent: 'center', marginVertical: 6 },
  card: { borderRadius: 18, borderWidth: 1, padding: 16, marginVertical: 6 },
});
