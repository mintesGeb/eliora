import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { LyricsSection } from '@/audio/Lyrics';
import { PicturePlayer } from '@/audio/PicturePlayer';
import { getSong, isPlayable, picturesFor, storyForSong } from '@/content/registry';
import { sampleLimit } from '@/content/types';
import { useKidMode } from '@/state/kidMode';
import { useSharedRecord } from '@/state/sharedRecord';
import { useParentCheck } from '@/ui/ParentCheck';
import { Button, F, Heading, P, Panel, Screen, Tap, useTheme } from '@/ui/theme';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlaylists } from '@/state/playlists';
import { AddToPlaylistSheet } from '@/ui/PlaylistParts';
import { roundButton } from '@/ui/HomeMenu';
import { useReleases } from '@/state/admin';

/** A story's song, audio only, with the same still pictures; Show lyrics at the bottom opens the words, following along. */
export default function SongScreen() {
  useReleases();
  const { id } = useLocalSearchParams<{ id: string }>();
  const song = getSong(id);
  const { record } = useSharedRecord();
  const { openOutside } = useParentCheck();
  const { c } = useTheme();
  const kid = useKidMode();
  const { width } = useWindowDimensions();
  const [pos, setPos] = useState({ t: 0, d: 0 });
  const [adding, setAdding] = useState(false);
  const pl = usePlaylists();
  const insets = useSafeAreaInsets();
  if (!song || !isPlayable(song.release)) return <Screen style={{ padding: 16 }}><P>This song is on its way.</P></Screen>;
  const story = storyForSong(song);

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 96, paddingBottom: 48, maxWidth: 640, width: '100%', alignSelf: 'center' }}>
        <PicturePlayer
          source={song.audio ?? null}
          pictures={picturesFor(song.storyId)}
          story={story}
          sampleSeconds={sampleLimit(song.release)}
          title={song.title}
          subtitle={[song.subtitle && `“${song.subtitle}”`, story && `Song for ${story.title}`].filter(Boolean).join(' · ') || undefined}
          missingAudioNote="The recording is coming soon. Sing it together from the words."
          onStart={() => record({ itemId: song.id, kind: 'song', how: 'sang' })}
          resumeId={song.id}
          onProgress={(t, d) => setPos({ t, d })}
        />
        {!kid.enabled ? <View style={{ marginTop: 16 }}><Button icon="add-circle-outline" label="Add to playlist" onPress={() => setAdding(true)} /></View> : null}
        {story && !kid.enabled ? <View style={{ marginTop: 10 }}><Button icon="book" label={`The story: ${story.title}`} onPress={() => router.push(`/story/${story.id}`)} /></View> : null}
        {story ? <View style={{ marginTop: 10 }}><Button kind="ghost" icon="tv-outline" label="Show it on the big screen" onPress={() => router.push(`/tv/${story.id}?song=1`)} /></View> : null}
        {song.lyrics?.length ? <LyricsSection lyrics={song.lyrics} width={Math.min(width, 640) - 40} current={pos.t} duration={pos.d} follow={!!song.audio && pos.d > 0} /> : null}
      </ScrollView>
      {!kid.enabled ? (
        <View style={{ position: 'absolute', top: insets.top - 4, right: 18 }}>
          <Tap label={pl.isFavSong(song.id) ? 'Remove from favorites' : 'Add to favorites'} onPress={() => pl.toggleFavSong(song.id)} style={[roundButton(c), { width: 40, height: 40, borderRadius: 20 }]}>
            <Ionicons name={pl.isFavSong(song.id) ? 'heart' : 'heart-outline'} size={22} color={c.text} />
          </Tap>
        </View>
      ) : null}
      <AddToPlaylistSheet open={adding} songId={song.id} onClose={() => setAdding(false)} />
    </Screen>
  );
}
