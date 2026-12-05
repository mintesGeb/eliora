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

  const pics = picturesFor(story.id);
  const picIndex = pics.length ? Math.min(pics.length - 1, Math.floor((para / story.script.length) * pics.length)) : 0;
  const text = '#d9c9a3';

  return (
    <View style={{ flex: 1, backgroundColor: '#0b0d18' }}>
      <Stack.Screen options={{ title: story.title, headerStyle: { backgroundColor: '#0b0d18' }, headerTintColor: text }} />
      <View style={{ padding: 12 }}>
        <PictureFrame pictures={pics} index={picIndex} width={width - 24} />
      </View>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 80 }}
        scrollEventThrottle={200}
        onScroll={(e) => {
          const { contentOffset, contentSize } = e.nativeEvent;
          const frac = contentOffset.y / Math.max(contentSize.height - 400, 1);
          setPara(Math.max(0, Math.min(story.script!.length - 1, Math.floor(frac * story.script!.length))));
        }}
      >
        {story.script.map((p, i) => (
          <Text key={i} style={{ color: text, fontSize: size, lineHeight: size * 1.5, marginBottom: size }}>{p}</Text>
        ))}
      </ScrollView>
      <View style={{ position: 'absolute', right: 16, bottom: 24, flexDirection: 'row' }}>
        {[['A−', -2], ['A+', 2]].map(([l, d]) => (
          <Pressable key={l} onPress={() => setSize((s) => Math.max(16, Math.min(40, s + (d as number))))} style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#1f2540', alignItems: 'center', justifyContent: 'center', marginLeft: 8 }}>
            <Text style={{ color: text, fontSize: 20 }}>{l}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
