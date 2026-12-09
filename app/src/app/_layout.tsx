import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';
import { router, Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AdminProvider, useAdmin } from '@/state/admin';
import { FramingProvider } from '@/state/framing';
import { PlaylistsProvider } from '@/state/playlists';
import { AuthProvider, useAuth } from '@/state/auth';
import { KidModeProvider, useKidMode } from '@/state/kidMode';
import { LibraryProvider } from '@/state/library';
import { OfflineProvider, useOffline } from '@/state/offline';
import { SharedRecordProvider } from '@/state/sharedRecord';
import { KidGuard } from '@/ui/KidGuard';
import { ParentCheckProvider } from '@/ui/ParentCheck';
import { F, ThemeProvider, useTheme } from '@/ui/theme';

/**
 * Parents sign in before using the app. A child in Kid mode is never sent to sign-in, even if
 * the parent's session lapses; Kid mode keeps working on the device.
 */
function AuthGuard() {
  const auth = useAuth();
  const kid = useKidMode();
  const path = usePathname();
  useEffect(() => {
    if (!auth.enabled || !auth.ready || kid.enabled) return;
    if (!auth.session && !auth.skipped && path !== '/sign-in') router.replace('/sign-in');
    if (auth.session && path === '/sign-in') router.replace('/');
  }, [auth.enabled, auth.ready, auth.session, kid.enabled, path]);
  return null;
}

function Inner() {
  const { c, isNight } = useTheme();
  const kid = useKidMode();
  const auth = useAuth();
  const offline = useOffline();
  const admin = useAdmin();
  if (!kid.ready || !auth.ready || !offline.ready || !admin.ready) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  return (
    <>
      <StatusBar style={isNight ? 'light' : 'dark'} />
      <Stack
        key={admin.version}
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
      <AuthGuard />
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: '#0E1230' }} />;
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
        <AdminProvider>
        <FramingProvider>
          <KidModeProvider>
            <OfflineProvider>
            <LibraryProvider>
            <PlaylistsProvider>
            <SharedRecordProvider>
              <ParentCheckProvider>
                <Inner />
              </ParentCheckProvider>
            </SharedRecordProvider>
            </PlaylistsProvider>
            </LibraryProvider>
            </OfflineProvider>
          </KidModeProvider>
        </FramingProvider>
        </AdminProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
