import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { PicturePlayer } from '@/audio/PicturePlayer';
import { getStory, isPlayable, picturesFor, songsForStory } from '@/content/registry';
import { useSharedRecord } from '@/state/sharedRecord';
import { ParentGuide } from '@/ui/ParentGuide';
import { BigButton, P, Screen } from '@/ui/theme';

/** Listen: narration with still pictures. When it ends: the song, then the family's talk-and-pray time. */
export default function Listen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = getStory(id);
  const { record } = useSharedRecord();
  const [ended, setEnded] = useState(false);
  if (!story || !isPlayable(story.release)) return <Screen style={{ padding: 16 }}><P>This story is on its way.</P></Screen>;
  const song = songsForStory(story)[0];

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Listen' }} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <PicturePlayer
          source={story.narration ?? null}
          pictures={picturesFor(story.id)}
          title={story.title}
          subtitle={story.passage ?? undefined}
          onStart={() => record({ itemId: story.id, kind: 'story', how: 'listened' })}
          onFinish={() => setEnded(true)}
        />
        {song && isPlayable(song.release) ? (
          <BigButton primary={ended} label={`🎵 Now sing: ${song.title}`} onPress={() => router.push(`/song/${song.id}`)} />
        ) : null}
        {ended ? <ParentGuide story={story} /> : null}
      </ScrollView>
    </Screen>
  );
}
