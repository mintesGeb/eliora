import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { getStory } from '@/content/registry';
import { Body, Button, F, P, R, Screen, Small, Tap, useTheme } from '@/ui/theme';

/** Ways to say it again; the last one is quiet, ready for bed. */
const WAYS: { icon: React.ComponentProps<typeof Ionicons>['name']; text: string }[] = [
  { icon: 'ear-outline', text: 'Grown-up says it, children echo it back' },
  { icon: 'hand-left-outline', text: 'Clap on every word' },
  { icon: 'arrow-up-circle-outline', text: 'Stand up and say it with your arms up high' },
  { icon: 'paw-outline', text: 'Say it in a big lion voice' },
  { icon: 'footsteps-outline', text: 'March in place while you say it' },
  { icon: 'moon-outline', text: 'Sit down and whisper it, ready for bed' },
];

/**
 * Say it together: the story's memory line, learned by saying it again and again while the
 * words disappear one at a time, with a different way to say it each round.
 * /say/<storyId>
 */
export default function SayItTogether() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = getStory(id);
  const { c } = useTheme();
  const line = story?.guide?.memoryLine ?? story?.memoryLine ?? '';
  const words = useMemo(() => line.split(/\s+/).filter(Boolean), [line]);
  // Hide the words in a shuffled order that stays the same for this line.
  const order = useMemo(() => {
    const idx = words.map((_, i) => i);
    let seed = [...line].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
    for (let i = idx.length - 1; i > 0; i--) { seed = (seed * 1103515245 + 12345) >>> 0; const j = seed % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx;
  }, [line, words.length]);
  const [hidden, setHidden] = useState(0);
  const [reveal, setReveal] = useState(false);

  if (!story || !words.length) return <Screen style={{ padding: 16 }}><P>This story doesn't have a memory line yet.</P></Screen>;
  const hiddenSet = new Set(order.slice(0, hidden));
  const done = hidden >= words.length;
  const way = WAYS[Math.min(hidden, WAYS.length - 1)];

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 96, paddingBottom: 48, maxWidth: 640, width: '100%', alignSelf: 'center' }}>
        <Text style={{ color: c.accent, fontFamily: F.black, fontSize: 13, letterSpacing: 1.2 }}>SAY IT TOGETHER</Text>
        <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 16, marginTop: 4 }}>{story.title}</Text>

        <Tap label={reveal ? 'Hide the words again' : 'Peek at all the words'} onPress={() => setReveal((r) => !r)}
          style={{ marginTop: 20, backgroundColor: c.card, borderRadius: R.xl, borderWidth: 1, borderColor: c.border, padding: 24, minHeight: 180, justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            {words.map((w, i) => {
              const gone = hiddenSet.has(i) && !reveal;
              return (
                <View key={i} style={{ minWidth: 44, paddingHorizontal: gone ? 0 : 2, borderBottomWidth: gone ? 4 : 0, borderColor: c.accent, borderRadius: 2 }}>
                  <Text style={{ color: gone ? 'transparent' : c.text, fontFamily: F.black, fontSize: 30, lineHeight: 40, textAlign: 'center' }}>{w}</Text>
                </View>
              );
            })}
          </View>
          {hidden > 0 ? <Small style={{ textAlign: 'center', marginTop: 14 }}>{reveal ? 'Tap to hide again' : 'Stuck? Tap to peek'}</Small> : null}
        </Tap>

        {done ? (
          <View style={{ alignItems: 'center', marginTop: 24 }}>
            <Ionicons name="star" size={44} color={c.accent} />
            <Text style={{ color: c.text, fontFamily: F.black, fontSize: 26, marginTop: 8, textAlign: 'center' }}>You said it from memory!</Text>
            <Body color={c.dim} style={{ textAlign: 'center', marginTop: 6 }}>Say it once more tomorrow morning, and again at bedtime.</Body>
            <View style={{ marginTop: 20, alignSelf: 'stretch' }}><Button kind="ghost" icon="refresh" label="Start again" onPress={() => { setHidden(0); setReveal(false); }} /></View>
            <View style={{ marginTop: 10, alignSelf: 'stretch' }}><Button kind="ghost" icon="arrow-back" label="Back to the story" onPress={() => router.back()} /></View>
          </View>
        ) : (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 22, backgroundColor: c.accentSoft, borderRadius: R.lg, padding: 16 }}>
              <Ionicons name={way.icon} size={26} color={c.accent} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Small>{hidden === 0 ? 'First, read it together' : `Round ${hidden + 1}`}</Small>
                <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 17, marginTop: 2 }}>{hidden === 0 ? 'Say it together, slowly, pointing at each word' : way.text}</Text>
              </View>
            </View>
            <View style={{ marginTop: 18 }}>
              <Button kind="primary" icon="eye-off-outline" label={hidden === 0 ? 'We said it! Hide a word' : hidden === words.length - 1 ? 'Hide the last word' : 'We said it! Hide another'}
                onPress={() => { setReveal(false); setHidden((h) => Math.min(words.length, h + 1)); }} />
            </View>
            <Small style={{ marginTop: 12, textAlign: 'center' }}>{words.length - hidden} of {words.length} words still showing</Small>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
