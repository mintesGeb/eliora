import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeMenuButton, roundButton } from './HomeMenu';
import { Tap, useTheme } from './theme';

/**
 * Search and menu, pinned at the top right of every main page. Put it last inside the screen,
 * outside the scroll view, so it stays put while the page scrolls.
 */
export function TopActions({ top }: { top?: number }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ position: 'absolute', top: top ?? insets.top + 6, right: 16, flexDirection: 'row', gap: 10 }}>
      <Tap onPress={() => router.push('/search')} label="Search" style={roundButton(c)}>
        <Ionicons name="search" size={21} color={c.text} />
      </Tap>
      <HomeMenuButton />
    </View>
  );
}
