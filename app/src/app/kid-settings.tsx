import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { isPlayable, stories } from '@/content/registry';
import { useKidMode } from '@/state/kidMode';
import { Cover } from '@/ui/cards';
import { PasscodePad } from '@/ui/PasscodePad';
import { Body, Button, Chip, Display, F, Heading, Panel, Screen, Small, useTheme } from '@/ui/theme';

const STOPS = [0, 20, 30, 45, 60];

/**
 * Parent side: Kid mode settings. Choose what kids can open, whether they can turn the
 * printed book pages, an optional bedtime stop, and the passcode that ends Kid mode.
 */
export default function KidSettings() {
  const { c } = useTheme();
  const kid = useKidMode();
  const [pad, setPad] = useState<null | 'setThenStart' | 'change'>(null);
  const playable = stories.filter((s) => isPlayable(s.release));
  const picked = new Set(kid.settings.picked);
  const count = kid.settings.shelf === 'all' ? playable.length : playable.filter((s) => picked.has(s.id)).length;

  const start = () => {
    if (!kid.hasPasscode) return setPad('setThenStart');
    kid.turnOn();
    router.replace('/kid');
  };
  const togglePick = (id: string) => {
    const next = picked.has(id) ? kid.settings.picked.filter((x) => x !== id) : [...kid.settings.picked, id];
    kid.update({ picked: next });
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 96, paddingBottom: 48, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <Display>Kid mode</Display>
        <Body color={c.dim} style={{ marginTop: 6 }}>
          A safe space for your child: big pictures, only the stories and songs you allow, and no shop, prices or outside links. Only your passcode turns it off.
        </Body>

        <View style={{ marginTop: 20 }}>
          <Button kind="primary" icon="happy-outline" label="Start Kid mode" sub={`${count} ${count === 1 ? 'story' : 'stories'} ready for your child`} onPress={start} disabled={count === 0} />
        </View>

        <Heading style={{ marginTop: 28 }}>What your child can open</Heading>
        <View style={{ flexDirection: 'row', marginTop: 10 }}>
          <Chip label="All released stories" icon="albums-outline" active={kid.settings.shelf === 'all'} onPress={() => kid.update({ shelf: 'all' })} />
          <Chip label="Hand-picked" icon="checkbox-outline" active={kid.settings.shelf === 'picked'} onPress={() => kid.update({ shelf: 'picked' })} />
        </View>
        {kid.settings.shelf === 'picked' ? (
          <Panel style={{ marginTop: 12, paddingVertical: 8 }}>
            {playable.map((s) => (
              <Pressable key={s.id} accessibilityRole="checkbox" accessibilityState={{ checked: picked.has(s.id) }} accessibilityLabel={s.title} onPress={() => togglePick(s.id)}
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
                <Cover story={s} width={44} height={44} radius={10} iconScale={0.45} />
                <Text numberOfLines={1} style={{ flex: 1, color: c.text, fontFamily: F.bold, fontSize: 16, marginLeft: 12 }}>{s.title}</Text>
                <Ionicons name={picked.has(s.id) ? 'checkbox' : 'square-outline'} size={26} color={picked.has(s.id) ? c.accent : c.faint} />
              </Pressable>
            ))}
          </Panel>
        ) : null}

        <Panel style={{ marginTop: 18, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 16 }}>Book pages</Text>
            <Small style={{ marginTop: 2 }}>Let your child turn the pages of the printed books, for stories without narration.</Small>
          </View>
          <Switch value={kid.settings.bookPages} onValueChange={(v) => kid.update({ bookPages: v })} trackColor={{ true: c.accent, false: c.cardHi }} thumbColor="#fff" accessibilityLabel="Book pages" />
        </Panel>

        <Panel style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 16 }}>Listen only</Text>
            <Small style={{ marginTop: 2 }}>Stories and songs play with a calm, still screen and no pictures, so your child listens and imagines instead of watching. Your child can't change this.</Small>
          </View>
          <Switch value={kid.settings.listenOnly} onValueChange={(v) => kid.update({ listenOnly: v })} trackColor={{ true: c.accent, false: c.cardHi }} thumbColor="#fff" accessibilityLabel="Listen only" />
        </Panel>

        <Heading style={{ marginTop: 28 }}>Time limit</Heading>
        <Small style={{ marginTop: 4 }}>Story time ends with a friendly goodbye screen after this long in Kid mode (goodnight in the evening).</Small>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 10 }}>
          {STOPS.map((m) => <Chip key={m} label={m ? `${m} min` : 'No limit'} icon={m ? 'moon-outline' : 'infinite'} active={kid.settings.stopAfterMins === m} onPress={() => kid.update({ stopAfterMins: m })} />)}
        </ScrollView>

        <Heading style={{ marginTop: 20 }}>Passcode</Heading>
        <Small style={{ marginTop: 4 }}>{kid.hasPasscode ? 'Your 4-digit passcode ends Kid mode. To leave, press and hold the lock in the corner.' : "You'll choose a 4-digit passcode when you start Kid mode."}</Small>
        {kid.hasPasscode ? <View style={{ marginTop: 12 }}><Button kind="ghost" icon="key-outline" label="Change passcode" onPress={() => setPad('change')} /></View> : null}

        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 28 }}>
          <Ionicons name="shield-checkmark-outline" size={16} color={c.faint} />
          <Small style={{ marginLeft: 8, flex: 1 }}>Kid mode settings stay on this device. Nothing about your child is collected.</Small>
        </View>
      </ScrollView>

      <PasscodePad
        visible={!!pad}
        mode="set"
        title={pad === 'change' ? 'New passcode' : 'Choose a passcode'}
        sub="4 digits only grown-ups know"
        onDone={(pin) => {
          kid.setPasscode(pin);
          const then = pad;
          setPad(null);
          if (then === 'setThenStart') { kid.turnOn(); router.replace('/kid'); }
        }}
        onCancel={() => setPad(null)}
      />
    </Screen>
  );
}
