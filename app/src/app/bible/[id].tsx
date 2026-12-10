import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SUPABASE_KEY, SUPABASE_URL } from '@/config';
import { getStory } from '@/content/registry';
import { Body, F, R, Screen, Small, Tap, useTheme } from '@/ui/theme';

/**
 * The story's Bible passage, read from API.Bible through the app's own server function
 * (supabase/functions/bible), so the API key never ships in the app. NIV, NKJV, Amplified or KJV;
 * the family's choice is remembered.
 */
const VERSIONS = [
  { id: 'NIV', name: 'NIV' },
  { id: 'NKJV', name: 'NKJV' },
  { id: 'AMP', name: 'Amplified' },
  { id: 'KJV', name: 'KJV' },
] as const;
type Version = (typeof VERSIONS)[number]['id'];
type Passage = { parts: { reference: string; text: string }[]; copyright: string };
const CHOICE = 'eliora.bible-version.v1';
const cache = new Map<string, Passage>();

export default function BibleReading() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = getStory(id);
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [v, setV] = useState<Version>('NIV');
  const [p, setP] = useState<Passage | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');

  useEffect(() => { AsyncStorage.getItem(CHOICE).then((x) => { if (x && VERSIONS.some((o) => o.id === x)) setV(x as Version); }).catch(() => {}); }, []);
  const choose = (x: Version) => { setV(x); AsyncStorage.setItem(CHOICE, x).catch(() => {}); };

  useEffect(() => {
    if (!story?.passage) return;
    const key = `${story.passage}|${v}`;
    if (cache.has(key)) { setP(cache.get(key)!); setState('ok'); return; }
    let live = true;
    setState('loading');
    fetch(`${SUPABASE_URL}/functions/v1/bible?ref=${encodeURIComponent(story.passage)}&v=${v}`, { headers: { apikey: SUPABASE_KEY } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j: Passage) => { if (!live) return; cache.set(key, j); setP(j); setState('ok'); })
      .catch(() => { if (live) setState('error'); });
    return () => { live = false; };
  }, [story?.passage, v]);

  if (!story?.passage) {
    return <Screen style={{ padding: 24, paddingTop: 110 }}><Stack.Screen options={{ title: '' }} /><Body>No Bible passage for this story.</Body></Screen>;
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingTop: insets.top + 64, paddingBottom: 60, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <Text style={{ color: c.accent, fontFamily: F.black, fontSize: 13, letterSpacing: 1.2 }}>READ IT IN THE BIBLE</Text>
        <Text style={{ color: c.text, fontFamily: F.black, fontSize: 30, lineHeight: 36, marginTop: 4 }}>{story.passage}</Text>
        <Small style={{ marginTop: 2 }}>The story of {story.title}</Small>

        <View style={{ flexDirection: 'row', marginTop: 16, backgroundColor: c.card, borderRadius: R.pill, borderWidth: 1, borderColor: c.border, padding: 4, alignSelf: 'flex-start' }}>
          {VERSIONS.map((o) => (
            <Tap key={o.id} label={o.name} onPress={() => choose(o.id)}
              style={{ paddingHorizontal: 14, height: 38, borderRadius: R.pill, justifyContent: 'center', backgroundColor: v === o.id ? c.accent : 'transparent' }}>
              <Text style={{ color: v === o.id ? '#2A1A00' : c.text, fontFamily: F.heavy, fontSize: 14 }}>{o.name}</Text>
            </Tap>
          ))}
        </View>

        {state === 'loading' ? <ActivityIndicator style={{ marginTop: 40 }} color={c.accent} /> : null}
        {state === 'error' ? (
          <View style={{ marginTop: 28, flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="cloud-offline-outline" size={22} color={c.dim} />
            <Body style={{ marginLeft: 10, flex: 1 }}>The Bible text needs an internet connection. Try again in a moment.</Body>
          </View>
        ) : null}

        {state === 'ok' && p ? (
          <>
            {p.parts.map((part, i) => (
              <View key={i} style={{ marginTop: 22 }}>
                {p.parts.length > 1 ? <Text style={{ color: c.dim, fontFamily: F.heavy, fontSize: 14, marginBottom: 6 }}>{part.reference}</Text> : null}
                <Verses text={part.text} />
              </View>
            ))}
            <Text style={{ color: c.faint, fontFamily: F.semibold, fontSize: 12, lineHeight: 17, marginTop: 28 }}>{p.copyright}</Text>
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

/** "[11] Jesus continued … [12] The younger …" with small verse numbers, paragraphs kept. */
function Verses({ text }: { text: string }) {
  const { c } = useTheme();
  const paragraphs = text.replace(/¶/g, '').split(/\n+/).map((s) => s.trim()).filter(Boolean);
  return (
    <>
      {paragraphs.map((para, i) => (
        <Text key={i} style={{ color: c.text, fontFamily: F.semibold, fontSize: 19, lineHeight: 31, marginBottom: 12 }}>
          {para.split(/\[(\d+)\]\s*/).map((bit, j) =>
            j % 2 === 1
              ? <Text key={j} style={{ color: c.accent, fontFamily: F.black, fontSize: 12 }}>{` ${bit} `}</Text>
              : <Text key={j}>{bit}</Text>,
          )}
        </Text>
      ))}
    </>
  );
}
