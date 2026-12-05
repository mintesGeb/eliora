import { router, Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView } from 'react-native';
import { PictureFrame } from '@/audio/PictureFrame';
import { PRINT_FORMAT } from '@/content/books';
import { getBook, getStory, isPlayable, picturesFor, releaseLabel, songsForStory } from '@/content/registry';
import { useParentCheck } from '@/ui/ParentCheck';
import { Badge, BigButton, H, P, Screen } from '@/ui/theme';
import { useWindowDimensions } from 'react-native';

/** Story page: Listen · Song · Read it yourself · Watch on TV · Get the book. */
export default function StoryPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = getStory(id);
  const { openOutside } = useParentCheck();
  const { width } = useWindowDimensions();
  if (!story) return <Screen><P>Story not found.</P></Screen>;

  const song = songsForStory(story)[0];
  const book = story.bookId ? getBook(story.bookId) : null;
  const playable = isPlayable(story.release);
  const label = releaseLabel(story.release);

  return (
    <Screen>
      <Stack.Screen options={{ title: story.title }} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <PictureFrame pictures={picturesFor(story.id)} index={0} width={width - 32} />
        <H size={26}>{story.title}</H>
        {story.passage ? <P dim>{story.passage}</P> : null}
        {story.memoryLine ? <P>“{story.memoryLine}”</P> : null}
        {label ? <Badge text={label} /> : null}

        <BigButton primary label="🎧 Listen" sub="Narration with pictures" disabled={!playable} onPress={() => router.push(`/listen/${story.id}`)} />
        {song ? <BigButton label={`🎵 Song: ${song.title}`} sub="Audio only, with the pictures" disabled={!isPlayable(song.release)} onPress={() => router.push(`/song/${song.id}`)} /> : null}
        <BigButton label="📖 Read it yourself" sub="Large, dim-friendly script" disabled={!story.script} onPress={() => router.push(`/read/${story.id}`)} />
        <BigButton label="📺 Watch on TV" sub="Opens YouTube (@Eliora-kids)" disabled={!story.youtubeUrl} onPress={() => openOutside(story.youtubeUrl, 'YouTube')} />

        <H>Get the book</H>
        <P dim>{book ? `This story is in “${book.title}”. ` : ''}{PRINT_FORMAT.note}</P>
        <BigButton label={book ? `Buy “${book.title}”` : 'Buy the print book'} sub={book?.print.price != null ? `$${book.print.price.toFixed(2)}` : null} onPress={() => openOutside(book?.print.url ?? null, 'the print book')} />
        <BigButton label={story.pdf?.label ?? 'Buy this story (PDF)'} sub={story.pdf?.price != null ? `$${story.pdf.price.toFixed(2)}` : null} onPress={() => openOutside(story.pdf?.url ?? null, 'the story PDF')} />
        {book ? <BigButton label={`See the book: ${book.title}`} onPress={() => router.push(`/book/${book.id}`)} /> : null}
      </ScrollView>
    </Screen>
  );
}
