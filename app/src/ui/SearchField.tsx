import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform, Pressable, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import { F, R, useTheme } from './theme';

/** The one search box used everywhere: app search, Admin lists. */
export function SearchField({ value, onChange, placeholder = 'Search', autoFocus, style }: {
  value: string; onChange: (v: string) => void; placeholder?: string; autoFocus?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: R.pill, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, paddingHorizontal: 16 }, style]}>
      <Ionicons name="search" size={19} color={c.dim} />
      <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={c.faint} autoFocus={autoFocus}
        autoCorrect={false} autoCapitalize="none" returnKeyType="search" clearButtonMode="never" accessibilityLabel={placeholder}
        style={[{ flex: 1, marginLeft: 8, paddingHorizontal: 8, color: c.text, fontFamily: F.bold, fontSize: 16, height: '100%' }, Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null]} />
      {value ? (
        <Pressable onPress={() => onChange('')} accessibilityLabel="Clear search" hitSlop={10} style={{ marginLeft: 8, marginRight: 2 }}>
          <Ionicons name="close-circle" size={20} color={c.faint} />
        </Pressable>
      ) : null}
    </View>
  );
}
