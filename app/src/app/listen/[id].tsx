import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { PicturePlayer } from '@/audio/PicturePlayer';
import { getStory, isPlayable, picturesFor, songsForStory } from '@/content/registry';
import { useSharedRecord } from '@/state/sharedRecord';
import { BigButton, P, Screen } from '@/ui/theme';

/** Listen: narration audio with still pictures. When it ends, offer the story's song. */
export default function Listen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = getStory(id);
  const { record } = useSharedRecord();
  const [ended, setEnded] = useState(false);
  if (!story) return <Screen><P>Story not found.</P></Screen>;
  const song = songsForStory(story)[0];

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Listen' }} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <PicturePlayer
          source={story.narration ?? null}
          pictures={picturesFor(story.id)}
          title={story.title}
          subtitle={story.passage ?? undefined}
          onStart={() => record({ itemId: story.id, kind: 'story', how: 'listened' })}
          onFinish={() => setEnded(true)}
        />
        {song && isPlayable(song.release) ? (
          <BigButton primary={ended} label={`🎵 Now sing: ${song.title}`} onPress={() => router.replace(`/song/${song.id}`)} />
        ) : null}
      </ScrollView>
    </Screen>
  );
}
