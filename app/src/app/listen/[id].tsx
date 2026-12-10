import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { PicturePlayer } from '@/audio/PicturePlayer';
import { getStory, isPlayable, narrationPictures, songsForStory } from '@/content/registry';
import { sampleLimit } from '@/content/types';
import { useSharedRecord } from '@/state/sharedRecord';
import { ParentGuide } from '@/ui/ParentGuide';
import { Button, P, Screen } from '@/ui/theme';
import { useReleases } from '@/state/admin';

/** Listen: narration with still pictures. When it ends: the song, then the family's talk-and-pray time. */
export default function Listen() {
  useReleases();
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = getStory(id);
  const { record } = useSharedRecord();
  const [ended, setEnded] = useState(false);
  if (!story || !isPlayable(story.release)) return <Screen style={{ padding: 16 }}><P>This story is on its way.</P></Screen>;
  const song = songsForStory(story)[0];

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 96, paddingBottom: 48, maxWidth: 640, width: '100%', alignSelf: 'center' }}>
        <PicturePlayer
          source={story.narration ?? null}
          pictures={narrationPictures(story.id).pictures}
          pageAt={narrationPictures(story.id).pageAt}
          story={story}
          sampleSeconds={sampleLimit(story.release)}
          title={story.title}
          subtitle={story.passage ?? undefined}
          onStart={() => record({ itemId: story.id, kind: 'story', how: 'listened' })}
          onFinish={() => setEnded(true)}
          resumeId={story.id}
        />
        {song && isPlayable(song.release) ? (
          <View style={{ marginTop: 22 }}><Button kind={ended ? 'primary' : 'soft'} icon="musical-notes" label={`Now sing: ${song.title}`} onPress={() => router.push(`/song/${song.id}`)} /></View>
        ) : null}
        {ended ? <ParentGuide story={story} /> : null}
      </ScrollView>
    </Screen>
  );
}
