import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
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
  // The picture runs up behind the clock; it fades into the page colour toward the top edge,
  // staying mostly page-coloured behind the clock so the time and battery stay readable.
  const H = insets.top + TOP_GAP + 44;
  const at = (y: number) => Math.min(1, y / H);
  return (
    <LinearGradient pointerEvents="none"
      colors={[c.bg, c.bg + 'F2', c.bg + 'CC', c.bg + '8C', c.bg + '4D', c.bg + '1F', c.bg + '00']}
      locations={[0, at(insets.top * 0.55), at(insets.top), at(insets.top + TOP_GAP * 0.45), at(insets.top + TOP_GAP), at(insets.top + TOP_GAP + 22), 1]}
      style={{ position: 'absolute', left: 0, right: 0, top: 0, height: H }} />
  );
}
