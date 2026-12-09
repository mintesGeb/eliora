import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useKidMode } from '@/state/kidMode';
import { PasscodePad } from './PasscodePad';
import { F } from './theme';
import { isEvening } from './time';

/** Screens a child may be on in Kid mode. Everything else sends them back to the kid home. */
export const kidAllowed = (p: string) =>
  p === '/kid' || p.startsWith('/kid/') || p.startsWith('/listen/') || p.startsWith('/song/') || p.startsWith('/reader/') || p.startsWith('/tv/') || p.startsWith('/story-time/') || p.startsWith('/say/') || p === '/playlist' || p.startsWith('/playlists/');

/**
 * Keeps a child inside Kid mode (any other screen bounces back to the kid home) and shows the
 * goodnight screen when the parent's bedtime stop is reached.
 */
export function KidGuard() {
  const kid = useKidMode();
  const path = usePathname();
  const [pad, setPad] = useState(false);

  useEffect(() => {
    if (kid.ready && kid.enabled && !kidAllowed(path)) router.replace('/kid');
  }, [kid.ready, kid.enabled, path]);
  // Bedtime: leave whatever is playing (closing the player stops its audio) and say goodnight.
  useEffect(() => {
    if (kid.enabled && kid.timeUp && path !== '/kid') router.replace('/kid');
  }, [kid.enabled, kid.timeUp, path]);

  return (
    <>
      <Modal visible={kid.enabled && kid.timeUp} animationType="fade" onRequestClose={() => {}}>
        <View style={{ flex: 1, backgroundColor: '#07091C', alignItems: 'center', justifyContent: 'center', padding: 28 }}>
          <Ionicons name="moon" size={72} color="#F4C25B" />
          <Text style={{ color: '#F6EFE2', fontFamily: F.black, fontSize: 34, marginTop: 18, textAlign: 'center' }}>{isEvening() ? 'Goodnight!' : 'All done for now!'}</Text>
          <Text style={{ color: '#B0AED0', fontFamily: F.semibold, fontSize: 18, marginTop: 8, textAlign: 'center' }}>{isEvening() ? 'Story time is over for tonight. Sleep well.' : 'Story time is over. Time to play and explore!'}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Grown-ups: press and hold to continue" delayLongPress={900} onLongPress={() => setPad(true)} style={{ position: 'absolute', bottom: 48, padding: 14, flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="lock-closed" size={16} color="#6F709C" />
            <Text style={{ color: '#6F709C', fontFamily: F.bold, fontSize: 14, marginLeft: 8 }}>Grown-ups: press and hold</Text>
          </Pressable>
        </View>
        <PasscodePad visible={pad} mode="verify" title="More story time?" sub="Grown-ups: enter your passcode"
          onDone={(pin) => { if (!kid.checkPasscode(pin)) return false; setPad(false); kid.continueStoryTime(); return true; }}
          onCancel={() => setPad(false)} />
      </Modal>
    </>
  );
}
