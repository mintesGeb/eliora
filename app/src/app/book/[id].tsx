import { router, Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView } from 'react-native';
import { PRINT_FORMAT } from '@/content/books';
import { bookStoryTitle, getBook, getPack, songsForStory, storiesForBook } from '@/content/registry';
import { useParentCheck } from '@/ui/ParentCheck';
import { StoryRow } from '@/ui/StoryRow';
import { BigButton, Card, H, P, Screen } from '@/ui/theme';

/** Book detail: its 4 stories, each with its song, plus buy slots. */
export default function BookDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const book = getBook(id);
  const { openOutside } = useParentCheck();
  if (!book) return <Screen><P>Book not found.</P></Screen>;
  const pack = getPack(book.packId);
  const list = storiesForBook(book);
  const empty = Math.max(0, book.storySlots - list.length);

  return (
    <Screen>
      <Stack.Screen options={{ title: book.title }} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <H size={26}>{book.title}</H>
        <P dim>{pack ? `${pack.title} pack · ` : ''}{PRINT_FORMAT.trim}</P>
        <H>Stories and songs in this book</H>
        {list.map((s) => <StoryRow key={s.id} story={s} title={bookStoryTitle(book, s)} note={`Song: ${songsForStory(s)[0]?.title ?? '—'}`} />)}
        {Array.from({ length: empty }).map((_, k) => (
          <Card key={k}><P dim>Story {list.length + k + 1}: coming soon</P></Card>
        ))}
        <BigButton primary label={book.print.label ?? 'Buy print book'} sub={book.print.price != null ? `$${book.print.price.toFixed(2)}` : PRINT_FORMAT.trim} onPress={() => openOutside(book.print.url, 'the print book')} />
        {book.pdf ? <BigButton label={book.pdf.label ?? 'Buy PDF'} onPress={() => openOutside(book.pdf!.url, 'the book PDF')} /> : null}
        {pack ? <BigButton label={`Buy the ${pack.title} pack`} onPress={() => openOutside(pack.print.url, `the ${pack.title} pack`)} /> : null}
        <BigButton label="All books" onPress={() => router.push('/books')} />
      </ScrollView>
    </Screen>
  );
}
