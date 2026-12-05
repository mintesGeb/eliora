import React, { useEffect, useRef } from 'react';
import { Animated, Image, Text, View } from 'react-native';
import { PLACEHOLDER_PICTURE } from '@/content/registry';
import { useTheme } from '@/ui/theme';

/** One still picture at a time with a gentle fade between pages. No motion inside a picture. */
export function PictureFrame({ pictures, index, width }: { pictures: number[]; index: number; width: number }) {
  const { c } = useTheme();
  const height = Math.round((width * 9) / 16);
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    fade.setValue(0.3);
    Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, [index]);

  if (!pictures.length) {
    return (
      <View>
        <Image source={PLACEHOLDER_PICTURE} style={{ width, height, borderRadius: 18 }} resizeMode="cover" />
        <Text style={{ color: c.dim, marginTop: 6, textAlign: 'center' }}>Pictures for this story are coming soon</Text>
      </View>
    );
  }
  return (
    <Animated.View style={{ opacity: fade }}>
      <Image source={pictures[index]} style={{ width, height, borderRadius: 18 }} resizeMode="cover" accessibilityIgnoresInvertColors />
    </Animated.View>
  );
}
