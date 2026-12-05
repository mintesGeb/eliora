import { router } from 'expo-router';
import React from 'react';
import { FlatList, Image, Text, View } from 'react-native';
import { PLACEHOLDER_THUMB, picturesFor, releaseLabel, songs, storyForSong } from '@/content/registry';
import { Badge, BigButton, Card, Screen, useTheme } from '@/ui/theme';

/** Songs are first-class: every story's song, playable on its own anytime. */
export default function Songs() {
  const { c } = useTheme();
  return (
    <Screen>
      <FlatList
        contentContainerStyle={{ padding: 16 }}
        data={songs}
        keyExtractor={(g) => g.id}
        ListHeaderComponent={<BigButton primary label="🔊 Speaker playlist" sub="Audio only: queue, repeat, sleep timer" onPress={() => router.push('/playlist')} />}
        renderItem={({ item }) => {
          const story = storyForSong(item);
          const thumb = picturesFor(item.storyId)[0] ?? PLACEHOLDER_THUMB;
          const label = releaseLabel(item.release);
          return (
            <Card onPress={() => router.push(`/song/${item.id}`)}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Image source={thumb} style={{ width: 64, height: 64, borderRadius: 12, marginRight: 12 }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>{item.title}</Text>
                  {item.subtitle ? <Text style={{ color: c.text, fontSize: 15, fontStyle: 'italic' }}>“{item.subtitle}”</Text> : null}
                  <Text style={{ color: c.dim, fontSize: 14 }}>from {story?.title}</Text>
                  {label ? <Badge text={label} /> : null}
                </View>
              </View>
            </Card>
          );
        }}
      />
    </Screen>
  );
}
