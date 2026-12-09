import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { router, Tabs } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, Tap, useTheme, type IconName } from '@/ui/theme';

const ICONS: Record<string, [IconName, IconName]> = {
  index: ['home', 'home-outline'],
  stories: ['book', 'book-outline'],
  songs: ['musical-notes', 'musical-notes-outline'],
  books: ['library', 'library-outline'],
  shop: ['bag-handle', 'bag-handle-outline'],
};

/**
 * Our own tab bar: big targets, a soft gold pill on the active tab, and plain press handling
 * that works the same on phones and in the browser preview.
 */
function TabBar({ state, descriptors }: BottomTabBarProps) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  // A gold strip on the bar's top edge, as wide as one tab, that slides to the selected tab.
  const [barW, setBarW] = useState(0);
  const n = state.routes.length;
  const tabW = barW > 0 ? (barW - 12) / n : 0;
  const x = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);
  useEffect(() => {
    if (!tabW) return;
    const to = 6 + state.index * tabW;
    if (!placed.current) { x.setValue(to); placed.current = true; return; }
    Animated.spring(x, { toValue: to, useNativeDriver: Platform.OS !== 'web', speed: 18, bounciness: 4 }).start();
  }, [state.index, tabW]);
  return (
    <View onLayout={(e) => setBarW(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', backgroundColor: c.card, borderTopWidth: 1, borderTopColor: c.border, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 10), paddingHorizontal: 6 }}>
      {tabW ? (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', top: -1, left: 0, width: tabW, height: 3, borderRadius: 2, backgroundColor: c.accent, transform: [{ translateX: x }] }} />
      ) : null}
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const title = descriptors[route.key].options.title ?? route.name;
        const [on, off] = ICONS[route.name] ?? ['ellipse', 'ellipse-outline'];
        const color = focused ? c.accent : c.dim;
        const inner = (
          <>
            <View style={{ width: 58, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? c.accentSoft : 'transparent' }}>
              <Ionicons name={focused ? on : off} size={22} color={color} />
            </View>
            <Text style={{ color, fontFamily: focused ? F.heavy : F.bold, fontSize: 12, marginTop: 3 }}>{title}</Text>
          </>
        );
        const onPress = () => { if (!focused) router.navigate((route.name === 'index' ? '/' : `/${route.name}`) as never); };
        return (
          <View key={route.key} style={{ flex: 1 }}>
            <Tap onPress={onPress} label={title} style={{ alignItems: 'center', paddingVertical: 4 }}>
              {inner}
            </Tap>
          </View>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="stories" options={{ title: 'Stories' }} />
      <Tabs.Screen name="songs" options={{ title: 'Songs' }} />
      <Tabs.Screen name="books" options={{ title: 'Books' }} />
      <Tabs.Screen name="shop" options={{ title: 'Shop' }} />
    </Tabs>
  );
}
