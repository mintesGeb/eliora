import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import * as Updates from 'expo-updates';
import { useAdmin } from '@/state/admin';
import { useAuth } from '@/state/auth';
import { useKidMode } from '@/state/kidMode';
import { useOffline } from '@/state/offline';
import { getStory } from '@/content/registry';
import { Body, Button, Display, F, Heading, Panel, R, Screen, Small, useTheme } from '@/ui/theme';

/** The parent's account: who is signed in, Kid mode, sign out, delete account. */
export default function Account() {
  const { c } = useTheme();
  const auth = useAuth();
  const kid = useKidMode();
  const off = useOffline();
  const admin = useAdmin();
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

        {auth.enabled && !auth.session ? (
          <View style={{ marginTop: 18 }}>
            <Body color={c.dim}>Sign in to keep your Kid mode settings safe and use them on another phone.</Body>
            <View style={{ marginTop: 12 }}><Button kind="primary" icon="log-in-outline" label="Sign in" onPress={() => router.push('/sign-in')} /></View>
          </View>
        ) : auth.enabled ? (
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

        {admin.isAdmin ? (
          <>
            <Heading style={{ marginTop: 28 }}>Admin</Heading>
            <View style={{ marginTop: 12 }}>
              <Button kind="primary" icon="shield-checkmark-outline" label="Manage Eliora" sub="Release stories and songs, parent accounts" onPress={() => router.push('/admin')} />
            </View>
            <Panel style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 16 }}>See everything</Text>
                <Small style={{ marginTop: 2 }}>Unlock every story, song and book on this phone to check them before release. Families still see only what's released.</Small>
              </View>
              <Switch value={admin.seeAll} onValueChange={admin.setSeeAllOn} trackColor={{ true: c.accent, false: c.cardHi }} thumbColor="#fff" accessibilityLabel="See everything" />
            </Panel>
          </>
        ) : null}

        <Heading style={{ marginTop: 28 }}>Kid mode</Heading>
        <Small style={{ marginTop: 4 }}>{kid.hasPasscode ? 'Set up. Your passcode turns it off.' : 'A safe space for your child, locked with your passcode.'}</Small>
        <View style={{ marginTop: 12 }}>
          <Button kind="ghost" icon="happy-outline" label="Kid mode settings" onPress={() => router.push('/kid-settings')} />
        </View>

        {off.available ? (
          <>
            <Heading style={{ marginTop: 28 }}>Saved on this phone</Heading>
            <Small style={{ marginTop: 4 }}>
              {off.savedIds.length ? `${off.savedIds.length} ${off.savedIds.length === 1 ? 'story' : 'stories'}, ${(off.bytes / 1e6).toFixed(0)} MB. They play with no Wi-Fi or data.` : 'Nothing saved yet. Tap "Save for offline" on any story.'}
            </Small>
            {off.savedIds.map((id) => {
              const s = getStory(id);
              return s ? (
                <View key={id} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                  <Ionicons name="checkmark-circle" size={18} color={c.accent} />
                  <Text numberOfLines={1} style={{ flex: 1, color: c.text, fontFamily: F.bold, fontSize: 15, marginLeft: 8 }}>{s.title}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${s.title} from this phone`} onPress={() => off.remove(id)} style={{ padding: 6 }}>
                    <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 14 }}>Remove</Text>
                  </Pressable>
                </View>
              ) : null;
            })}
            {off.savedIds.length > 1 ? (
              <Pressable accessibilityRole="button" onPress={off.removeAll} style={{ marginTop: 8, padding: 6, alignSelf: 'flex-start' }}>
                <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 14, textDecorationLine: 'underline' }}>Remove all</Text>
              </Pressable>
            ) : null}
          </>
        ) : null}

        {auth.enabled && auth.session ? (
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
        <Small style={{ marginTop: 36, textAlign: 'center' }}>
          {`Version ${Updates.createdAt ? Updates.createdAt.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'dev'}${admin.isAdmin ? ' · admin' : auth.session ? ' · parent' : ''}`}
        </Small>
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
