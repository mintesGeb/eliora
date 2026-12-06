import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useAuth } from '@/state/auth';
import { useKidMode } from '@/state/kidMode';
import { Body, Button, Display, F, Heading, Panel, R, Screen, Small, useTheme } from '@/ui/theme';

/** The parent's account: who is signed in, Kid mode, sign out, delete account. */
export default function Account() {
  const { c } = useTheme();
  const auth = useAuth();
  const kid = useKidMode();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signOut = async () => { setBusy(true); await auth.signOut(); setBusy(false); router.replace('/sign-in'); };
  const remove = async () => {
    setBusy(true); setError(null);
    const err = await auth.deleteAccount();
    setBusy(false);
    if (err) return setError(err);
    setConfirm(false);
    router.replace('/sign-in');
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 96, paddingBottom: 48, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <Display>Account</Display>

        {auth.enabled ? (
          <Panel style={{ marginTop: 18, flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.cardHi, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="person-outline" size={24} color={c.text} />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Small>Signed in as</Small>
              <Text numberOfLines={1} style={{ color: c.text, fontFamily: F.heavy, fontSize: 17, marginTop: 2 }}>{auth.email}</Text>
            </View>
          </Panel>
        ) : (
          <Body color={c.dim} style={{ marginTop: 10 }}>Sign-in is off in this preview. In the app, parents sign in with their email.</Body>
        )}

        <Heading style={{ marginTop: 28 }}>Kid mode</Heading>
        <Small style={{ marginTop: 4 }}>{kid.hasPasscode ? 'Set up. Your passcode turns it off.' : 'A safe space for your child, locked with your passcode.'}</Small>
        <View style={{ marginTop: 12 }}>
          <Button kind="ghost" icon="happy-outline" label="Kid mode settings" onPress={() => router.push('/kid-settings')} />
        </View>

        {auth.enabled ? (
          <>
            <Heading style={{ marginTop: 28 }}>Sign out</Heading>
            <Small style={{ marginTop: 4 }}>You can sign back in any time with your email.</Small>
            <View style={{ marginTop: 12 }}>
              {busy && !confirm ? <ActivityIndicator color={c.accent} /> : <Button kind="ghost" icon="log-out-outline" label="Sign out" onPress={signOut} />}
            </View>

            <Pressable accessibilityRole="button" onPress={() => { setError(null); setConfirm(true); }} style={{ marginTop: 36, padding: 8, alignSelf: 'flex-start' }}>
              <Text style={{ color: c.faint, fontFamily: F.bold, fontSize: 15, textDecorationLine: 'underline' }}>Delete my account</Text>
            </Pressable>
          </>
        ) : null}
      </ScrollView>

      <Modal visible={confirm} transparent animationType="fade" onRequestClose={() => setConfirm(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(5,7,20,0.85)', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: c.bg, borderRadius: R.xl, padding: 24, maxWidth: 420, width: '100%', borderWidth: 1, borderColor: c.border }}>
            <Text style={{ color: c.text, fontFamily: F.black, fontSize: 22 }}>Delete your account?</Text>
            <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 15, lineHeight: 22, marginTop: 8 }}>
              This removes your account and your saved Kid mode settings for good. It can't be undone.
            </Text>
            {error ? <Text style={{ color: c.accent, fontFamily: F.bold, marginTop: 10 }}>{error}</Text> : null}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 18, gap: 16, alignItems: 'center' }}>
              <Pressable onPress={() => setConfirm(false)} style={{ padding: 10 }}><Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15 }}>Keep it</Text></Pressable>
              {busy ? <ActivityIndicator color={c.accent} /> : (
                <Pressable onPress={remove} style={{ paddingVertical: 10, paddingHorizontal: 18, borderRadius: R.pill, backgroundColor: '#C0392B' }}>
                  <Text style={{ color: '#fff', fontFamily: F.black, fontSize: 15 }}>Delete</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
