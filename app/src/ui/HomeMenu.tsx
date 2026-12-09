import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Modal, Pressable, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAdmin } from '@/state/admin';
import { useAuth } from '@/state/auth';
import { F, R, Tap, useTheme, type IconName } from './theme';

/**
 * One menu button for everything that isn't content: Kid mode, account, admin, day/night.
 * Opens a sheet from the bottom, where the thumb already is.
 */
/** The round button style shared by the top-bar buttons (menu, search, favorite). */
export const roundButton = (c: { card: string; border: string }) => ({
  width: 44, height: 44, borderRadius: 22, backgroundColor: c.card, borderWidth: 1, borderColor: c.border,
  alignItems: 'center' as const, justifyContent: 'center' as const,
  shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 3,
});

export function HomeMenuButton({ style }: { style?: object }) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Tap onPress={() => setOpen(true)} label="Menu" style={[roundButton(c), style]}>
        <Ionicons name="menu" size={22} color={c.text} />
      </Tap>
      <HomeMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function HomeMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { c, isNight, toggle } = useTheme();
  const auth = useAuth();
  const admin = useAdmin();
  const insets = useSafeAreaInsets();
  const go = (path: string) => { onClose(); setTimeout(() => router.push(path as never), 180); };

  const Row = ({ icon, title, sub, onPress, right }: { icon: IconName; title: string; sub?: string; onPress?: () => void; right?: React.ReactNode }) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 4, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.bg2, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={20} color={c.text} />
      </View>
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 17 }}>{title}</Text>
        {sub ? <Text numberOfLines={1} style={{ color: c.dim, fontFamily: F.semibold, fontSize: 13, marginTop: 1 }}>{sub}</Text> : null}
      </View>
      {right ?? <Ionicons name="chevron-forward" size={18} color={c.faint} />}
    </Pressable>
  );

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} supportedOrientations={['portrait', 'landscape']}>
      <Pressable onPress={onClose} accessibilityLabel="Close menu" style={{ flex: 1, backgroundColor: 'rgba(5,6,20,0.45)', justifyContent: 'flex-end' }}>
        <Pressable onPress={() => {}} style={{ backgroundColor: c.card, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, paddingHorizontal: 20, paddingTop: 10, paddingBottom: insets.bottom + 16, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
          <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: c.border, marginBottom: 10 }} />
          <Row icon="happy-outline" title="Kid mode" sub="A safe space to hand to the kids" onPress={() => go('/kid-settings')} />
          <Row icon="person-circle-outline" title="Account" sub={auth.email ?? 'Sign in to keep your settings'} onPress={() => go('/account')} />
          {admin.isAdmin ? <Row icon="shield-checkmark-outline" title="Admin" sub="Stories, songs and people" onPress={() => go('/admin')} /> : null}
          <Row icon={isNight ? 'moon-outline' : 'sunny-outline'} title="Night colours" sub="Changes by itself at evening and morning" onPress={toggle}
            right={<Switch value={isNight} onValueChange={toggle} trackColor={{ true: '#E0A63C', false: c.border }} />} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
