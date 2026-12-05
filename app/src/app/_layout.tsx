import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SharedRecordProvider } from '@/state/sharedRecord';
import { ParentCheckProvider } from '@/ui/ParentCheck';
import { ThemeProvider, useTheme } from '@/ui/theme';

function Inner() {
  const { c, isNight } = useTheme();
  return (
    <>
      <StatusBar style={isNight ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.bg },
          headerTintColor: c.text,
          contentStyle: { backgroundColor: c.bg },
          headerTitleStyle: { fontSize: 18 },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <SharedRecordProvider>
        <ParentCheckProvider>
          <Inner />
        </ParentCheckProvider>
      </SharedRecordProvider>
    </ThemeProvider>
  );
}
