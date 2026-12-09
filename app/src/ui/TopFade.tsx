import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from './theme';

/** Space between the status-bar strip and the picture, so heads and hands aren't faded or crowded. */
export const TOP_GAP = 36;

/**
 * For screens whose picture sits at the top: the clock, battery and camera keep a plain
 * strip of page colour, and the picture fades up into it instead of meeting it at a line.
 * Put it last inside the screen; start the scroll view at insets.top and pad its content by TOP_GAP.
 */
export function TopFade() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: insets.top, backgroundColor: c.bg }} />
      <LinearGradient pointerEvents="none" colors={[c.bg, c.bg, c.bg + '00']} locations={[0, TOP_GAP / (TOP_GAP + 40), 1]} style={{ position: 'absolute', left: 0, right: 0, top: insets.top, height: TOP_GAP + 40 }} />
    </>
  );
}
