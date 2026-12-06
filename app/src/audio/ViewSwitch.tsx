import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { F, R, useTheme } from '@/ui/theme';

export type PlayerView = 'picture' | 'words' | 'listen';

/**
 * What the screen shows while something plays: the picture, the song's words, or nothing to watch
 * (Listen). One choice at a time, so it's always clear which one is on.
 */
export function ViewSwitch({ value, onChange, hasWords }: { value: PlayerView; onChange: (v: PlayerView) => void; hasWords: boolean }) {
  const { c } = useTheme();
  const opts: { v: PlayerView; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
    { v: 'picture', label: 'Picture', icon: 'image-outline' },
    ...(hasWords ? [{ v: 'words' as const, label: 'Words', icon: 'text' as const }] : []),
    { v: 'listen', label: 'Listen', icon: 'ear-outline' },
  ];
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', alignSelf: 'center', backgroundColor: c.card, borderRadius: R.pill, borderWidth: 1, borderColor: c.border, padding: 4 }}>
      {opts.map((o) => {
        const on = value === o.v;
        return (
          <Pressable key={o.v} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`Show ${o.label.toLowerCase()}`} onPress={() => onChange(o.v)}
            style={{ flexDirection: 'row', alignItems: 'center', height: 36, paddingHorizontal: 14, borderRadius: R.pill, backgroundColor: on ? c.accent : 'transparent' }}>
            <Ionicons name={o.icon} size={15} color={on ? c.accentText : c.dim} />
            <Text style={{ color: on ? c.accentText : c.dim, fontFamily: F.heavy, fontSize: 14, marginLeft: 6 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
