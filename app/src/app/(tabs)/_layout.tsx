import { Tabs } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';
import { useTheme } from '@/ui/theme';

const icon = (e: string) => () => <Text style={{ fontSize: 22 }}>{e}</Text>;

export default function TabsLayout() {
  const { c } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: c.bg },
        headerTintColor: c.text,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border, height: 72, paddingBottom: 10 },
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.dim,
        tabBarLabelStyle: { fontSize: 13 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Tonight', tabBarIcon: icon('🌙') }} />
      <Tabs.Screen name="stories" options={{ title: 'Stories', tabBarIcon: icon('📖') }} />
      <Tabs.Screen name="songs" options={{ title: 'Songs', tabBarIcon: icon('🎵') }} />
      <Tabs.Screen name="books" options={{ title: 'Books', tabBarIcon: icon('📚') }} />
      <Tabs.Screen name="shop" options={{ title: 'Shop', tabBarIcon: icon('👕') }} />
    </Tabs>
  );
}
