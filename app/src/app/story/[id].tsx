import { router, Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { PictureFrame } from '@/audio/PictureFrame';
import { getBook, getStory, isPlayable, picturesFor, releaseLabel, songsForStory } from '@/content/registry';
import { useParentCheck } from '@/ui/ParentCheck';
import { ParentGuide } from '@/ui/ParentGuide';
import { Badge, BigButton, H, P, Screen, useTheme } from '@/ui/theme';

/**
 * Story page. Leads with the way to share it tonight: Listen when there's narration audio,
 * otherwise Read it yourself. Then the song, the parent guide, and a small, quiet book link.
 * Unreleased stories stay fully locked (MG, 2026-12-05).
 */
export default function StoryPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = getStory(id);
  const { openOutside } = useParentCheck();
  const { width } = useWindowDimensions();
  const { c } = useTheme();
  if (!story) return <Screen><P>Story not found.</P></Screen>;

  const song = songsForStory(story)[0];
  const book = story.bookId ? getBook(story.bookId) : null;
  const playable = isPlayable(story.release);
  const hasAudio = !!story.narration;
  const label = releaseLabel(story.release);

  const listen = <BigButton key="listen" primary label="🎧 Listen" sub="Narration with pictures" onPress={() => router.push(`/listen/${story.id}`)} />;
  const read = (
    <BigButton
      key="read"
      primary={!hasAudio}
      label="📖 Read it yourself"
      sub={hasAudio ? 'Large, dim-friendly script' : 'Read it aloud tonight · narration audio coming soon'}
      disabled={!story.script}
      onPress={() => router.push(`/read/${story.id}`)}
    />
  );

  return (
    <Screen>
      <Stack.Screen options={{ title: story.title }} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <PictureFrame pictures={picturesFor(story.id)} index={0} width={width - 32} />
        <H size={26}>{story.title}</H>
        {story.passage ? <P dim>{story.passage}</P> : null}

        {!playable ? (
          <>
            {label ? <Badge text={label} /> : null}
            <View style={{ marginTop: 16 }}>
              <P dim>This story is on its way. It will open here when it's ready.</P>
            </View>
          </>
        ) : (
          <>
            {hasAudio ? [listen, read] : [read]}
            {song ? (
              <BigButton
                label={`🎵 Song: ${song.title}`}
                sub={song.audio ? 'Audio only, with the pictures' : 'Sing along with the words'}
                onPress={() => router.push(`/song/${song.id}`)}
              />
            ) : null}
            {story.youtubeUrl ? <BigButton label="📺 Watch on TV" sub="Opens YouTube (@Eliora-kids)" onPress={() => openOutside(story.youtubeUrl, 'YouTube')} /> : null}

            <ParentGuide story={story} />

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: 24 }}>
              <Text style={{ color: c.dim, fontSize: 14 }}>Get the book: </Text>
              <Pressable onPress={() => (book ? router.push(`/book/${book.id}`) : openOutside(null, 'the print book'))} style={{ paddingVertical: 10, paddingRight: 12 }}>
                <Text style={{ color: c.dim, fontSize: 14, textDecorationLine: 'underline' }}>{book ? `“${book.title}”` : 'print book'}</Text>
              </Pressable>
              <Pressable onPress={() => openOutside(story.pdf?.url ?? null, 'the story PDF')} style={{ paddingVertical: 10 }}>
                <Text style={{ color: c.dim, fontSize: 14, textDecorationLine: 'underline' }}>this story as a PDF</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
