import { Ionicons } from '@expo/vector-icons';
import { F } from '@/ui/theme';
import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { PictureFrame } from '@/audio/PictureFrame';
import { getStory, isPlayable, picturesFor } from '@/content/registry';
import { useSharedRecord } from '@/state/sharedRecord';
import { P, Screen } from '@/ui/theme';

/**
 * Read it yourself: the parent narrates from the script. Extra-dim warm text by
 * default so the room stays dark; A−/A+ to resize. Pictures turn with the paragraphs.
 */
export default function ReadIt() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = getStory(id);
  const { record } = useSharedRecord();
  const { width } = useWindowDimensions();
  const [size, setSize] = useState(24);
  const [para, setPara] = useState(0);
  const open = !!story?.script && !!story && isPlayable(story.release);
  useEffect(() => { if (story && open) record({ itemId: story.id, kind: 'story', how: 'read' }); }, [story?.id]);
  if (!story?.script || !open) return <Screen style={{ padding: 16 }}><P>This story is on its way.</P></Screen>;

  // Grandpa's porch greeting is for the narrated version; a parent reading aloud starts at the story.
  const script = /^hello,? friends/i.test(story.script[0] ?? '') ? story.script.slice(1) : story.script;
  const pics = picturesFor(story.id);
  const picIndex = pics.length ? Math.min(pics.length - 1, Math.floor((para / script.length) * pics.length)) : 0;
  const text = '#d9c9a3';

  return (
    <View style={{ flex: 1, backgroundColor: '#0b0d18' }}>
      <Stack.Screen options={{ title: '', headerTintColor: text }} />
      <View style={{ paddingHorizontal: 20, paddingTop: 92, alignItems: 'center' }}>
        <PictureFrame pictures={pics} index={picIndex} width={Math.min(width, 640) - 40} story={story} />
      </View>
      <ScrollView
        contentContainerStyle={{ padding: 24, paddingBottom: 110, maxWidth: 680, width: '100%', alignSelf: 'center' }}
        scrollEventThrottle={200}
        onScroll={(e) => {
          const { contentOffset, contentSize } = e.nativeEvent;
          const frac = contentOffset.y / Math.max(contentSize.height - 400, 1);
          setPara(Math.max(0, Math.min(script.length - 1, Math.floor(frac * script.length))));
        }}
      >
        <Text style={{ color: '#F4C25B', fontFamily: F.black, fontSize: 12, letterSpacing: 1.2 }}>READ ALOUD</Text>
        <Text style={{ color: text, fontFamily: F.black, fontSize: 28, lineHeight: 33, marginTop: 4, marginBottom: 18 }}>{story.title}</Text>
        {script.map((p, i) => (
          <Text key={i} style={{ color: text, fontFamily: F.semibold, fontSize: size, lineHeight: size * 1.55, marginBottom: size }}>{p}</Text>
        ))}
      </ScrollView>
      <View style={{ position: 'absolute', right: 16, bottom: 24, flexDirection: 'row' }}>
        {([['remove', -2], ['add', 2]] as const).map(([l, d]) => (
          <Pressable key={l} accessibilityLabel={d > 0 ? 'Bigger text' : 'Smaller text'} onPress={() => setSize((s) => Math.max(16, Math.min(40, s + d)))} style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#1B2152', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center', marginLeft: 10, flexDirection: 'row' }}>
            <Text style={{ color: text, fontFamily: F.black, fontSize: 15 }}>A</Text><Ionicons name={l} size={16} color={text} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
