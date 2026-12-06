import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { KidModeProvider, useKidMode } from '@/state/kidMode';
import { SharedRecordProvider } from '@/state/sharedRecord';
import { KidGuard } from '@/ui/KidGuard';
import { ParentCheckProvider } from '@/ui/ParentCheck';
import { F, ThemeProvider, useTheme } from '@/ui/theme';

function Inner() {
  const { c, isNight } = useTheme();
  const kid = useKidMode();
  if (!kid.ready) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  return (
    <>
      <StatusBar style={isNight ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerTransparent: true,
          headerShadowVisible: false,
          headerTintColor: c.text,
          headerTitleStyle: { fontFamily: F.heavy, fontSize: 17 },
          headerStyle: { backgroundColor: 'transparent' },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: c.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <KidGuard />
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: '#0E1230' }} />;
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <KidModeProvider>
          <SharedRecordProvider>
            <ParentCheckProvider>
              <Inner />
            </ParentCheckProvider>
          </SharedRecordProvider>
        </KidModeProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
