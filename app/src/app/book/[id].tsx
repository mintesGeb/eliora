import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { PRINT_FORMAT } from '@/content/books';
import { bookStoryTitle, getBook, getPack, songsForStory, storiesForBook } from '@/content/registry';
import { useParentCheck } from '@/ui/ParentCheck';
import { bookArt } from '@/ui/art';
import { BookCover, StoryRow } from '@/ui/cards';
import { Button, Display, F, P, Screen, SectionHeader, Small } from '@/ui/theme';

/** Book detail: the cover, its 4 stories with their songs, and quiet buy options. */
export default function BookDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const book = getBook(id);
  const { openOutside } = useParentCheck();
  if (!book) return <Screen><P>Book not found.</P></Screen>;
  const pack = getPack(book.packId);
  const list = storiesForBook(book);
  const art = bookArt(book.id);

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 48, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <LinearGradient colors={[art.colors[0] + '66', 'transparent']} style={{ paddingTop: 96, paddingBottom: 20, alignItems: 'center' }}>
          <BookCover book={book} width={190} onPress={() => router.push(`/reader/${book.id}`)} />
        </LinearGradient>
        <View style={{ paddingHorizontal: 20 }}>
          {pack ? <Text style={{ color: art.colors[0], fontFamily: F.black, fontSize: 12, letterSpacing: 1.2 }}>{pack.title.toUpperCase()}</Text> : null}
          <Display style={{ marginTop: 4 }}>{book.title}</Display>
          <Small style={{ marginTop: 4 }}>{list.length} stories, each with its own song · {PRINT_FORMAT.trim}</Small>
        </View>

        <View style={{ paddingHorizontal: 20, marginTop: 18 }}>
          <Button kind="primary" icon="book" label="Read the book" sub={`All ${list.length} stories, page by page`} onPress={() => router.push(`/reader/${book.id}`)} />
        </View>

        <SectionHeader title="Stories in this book" />
        <View style={{ paddingHorizontal: 20 }}>
          {list.map((s, i) => {
            const song = songsForStory(s)[0];
            return <StoryRow key={s.id} story={s} title={`${i + 1}. ${bookStoryTitle(book, s)}`} note={song ? `♪ ${song.title}` : s.passage ?? undefined} />;
          })}
        </View>

        <View style={{ paddingHorizontal: 20, marginTop: 24, gap: 10 }}>
          <Button kind="primary" icon="cart-outline" label="Get the print book" sub={book.print.price != null ? `$${book.print.price.toFixed(2)}` : PRINT_FORMAT.trim} onPress={() => openOutside(book.print.url, 'the print book')} />
          {book.pdf ? <Button icon="document-text-outline" label="Get the book as a PDF" onPress={() => openOutside(book.pdf!.url, 'the book PDF')} /> : null}
          {pack ? <Button kind="ghost" icon="albums-outline" label={`Get the ${pack.title} pack`} onPress={() => openOutside(pack.print.url, `the ${pack.title} pack`)} /> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
            <Ionicons name="shield-checkmark-outline" size={14} color="#8B8AB0" />
            <Small style={{ marginLeft: 6 }}>Buying opens outside the app after a grown-up check.</Small>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}
