import React, { useEffect, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Easing, Platform, Text, View } from 'react-native';
import { picturesAreBookArt } from '@/content/registry';
import { useListenMode } from '@/state/listenMode';
import type { Story } from '@/content/types';
import type { Img } from '@/content/assets';
import { Cover } from '@/ui/cards';
import { F, R, useTheme } from '@/ui/theme';

/**
 * One picture at a time with a gentle fade between pages. Pictures from a scene set stay still;
 * book pages (the fallback) drift slowly, zooming and panning a little, alternating direction.
 * Stories without pictures yet show their book's cover art instead. In Listen mode it shows a
 * calm, still card instead of the pictures.
 */
export function PictureFrame({ pictures, index, width, story, edge }: { pictures: Img[]; index: number; width: number; story?: Story; /** Full width, square corners, fading into the page at the bottom. */ edge?: boolean }) {
  const { c } = useTheme();
  const height = Math.round(width * 0.66);
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    fade.setValue(0.3);
    Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [index]);
  const moving = !!story && picturesAreBookArt(story.id);
  const drift = useDrift(moving, index);

  const listen = useListenMode();
  const radius = edge ? 0 : R.xl;
  const frame = edge ? { width, height } : { width, height, borderRadius: radius, shadowColor: c.shadow, shadowOpacity: 0.35, shadowRadius: 24, shadowOffset: { width: 0, height: 10 } };
  const fadeOut = edge ? <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', c.bg]} locations={[0.6, 1]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: height * 0.45 }} /> : null;
  if (listen.on) {
    return (
      <View style={[frame, { backgroundColor: c.card, borderWidth: edge ? 0 : 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center', padding: 20 }]}
        accessibilityLabel="Listen mode: no pictures, just listen">
        <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="ear-outline" size={40} color={c.accent} />
        </View>
        <Text style={{ color: c.text, fontFamily: F.black, fontSize: 20, marginTop: 14 }}>Listen mode</Text>
        <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 15, marginTop: 4, textAlign: 'center' }}>Close your eyes and imagine the story.</Text>
      </View>
    );
  }
  if (!pictures.length) {
    return (
      <View style={frame}>
        <Cover story={story} width={width} height={height} radius={radius} iconScale={0.32} />
        {fadeOut}
      </View>
    );
  }
  return (
    <Animated.View style={[frame, { opacity: fade }]}>
      <View style={{ width, height, borderRadius: radius, overflow: 'hidden' }}>
        <Animated.Image source={pictures[index]} style={{ width, height, transform: moving ? driftTransform(drift, index, width) : [] }} resizeMode="cover" accessibilityIgnoresInvertColors />
      </View>
      {fadeOut}
    </Animated.View>
  );
}

/** 0 -> 1 over a long, gentle stretch each time the picture changes (only when moving). */
export function useDrift(moving: boolean, index: number) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!moving) return;
    t.setValue(0);
    const a = Animated.timing(t, { toValue: 1, duration: 22000, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [moving, index]);
  return t;
}

/** Slow zoom and pan; even pictures zoom in drifting left, odd ones zoom out drifting right. */
export function driftTransform(t: Animated.Value, index: number, width: number) {
  const zoomIn = index % 2 === 0;
  const scale = t.interpolate({ inputRange: [0, 1], outputRange: zoomIn ? [1.04, 1.14] : [1.14, 1.04] });
  const shift = width * 0.035;
  const translateX = t.interpolate({ inputRange: [0, 1], outputRange: zoomIn ? [shift, -shift] : [-shift, shift] });
  return [{ scale }, { translateX }];
}
