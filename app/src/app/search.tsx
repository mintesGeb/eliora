import { Ionicons } from '@expo/vector-icons';
import { Stack, router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { bookCoverImage, isPlayable, storyForSong } from '@/content/registry';
import { searchAll } from '@/content/search';
import type { Book, Song } from '@/content/types';
import { useReleases } from '@/state/admin';
import { Cover, StoryRow } from '@/ui/cards';
import { SearchField } from '@/ui/SearchField';
import { Body, F, R, Screen, Small, Tap, useTheme } from '@/ui/theme';

/** App-wide search: stories, songs (titles and lyrics) and books, from any page. */
export default function Search() {
  const { c } = useTheme();
  useReleases();
  const [q, setQ] = useState('');
  const r = useMemo(() => searchAll(q), [q]);
  const total = r.stories.length + r.songs.length + r.books.length;

  const Section = ({ title, n }: { title: string; n: number }) => (
    <Text style={{ color: c.text, fontFamily: F.black, fontSize: 20, marginTop: 24, marginBottom: 6 }}>{title} <Text style={{ color: c.faint }}>{n}</Text></Text>
  );

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 100, paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
        <SearchField value={q} onChange={setQ} placeholder="Stories, songs, books…" autoFocus />
        {!q.trim() ? (
          <Small style={{ marginTop: 14 }}>Search by name, Bible passage, or a line from a song.</Small>
        ) : total === 0 ? (
          <Body style={{ marginTop: 18 }}>Nothing found for “{q.trim()}”.</Body>
        ) : null}

        {r.stories.length ? <Section title="Stories" n={r.stories.length} /> : null}
        {r.stories.map((s) => <StoryRow key={s.id} story={s} />)}

        {r.songs.length ? <Section title="Songs" n={r.songs.length} /> : null}
        {r.songs.map((g) => <SongResult key={g.id} song={g} lyric={r.lyricHits.has(g.id)} />)}

        {r.books.length ? <Section title="Books" n={r.books.length} /> : null}
        {r.books.map((b) => <BookResult key={b.id} book={b} />)}
      </ScrollView>
    </Screen>
  );
}

function SongResult({ song, lyric }: { song: Song; lyric: boolean }) {
  const { c } = useTheme();
  const locked = !isPlayable(song.release);
  return (
    <Tap onPress={() => router.push(`/song/${song.id}`)} label={song.title} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.card, borderRadius: R.lg, borderWidth: 1, borderColor: c.border, padding: 10, marginVertical: 5 }}>
      <Cover story={storyForSong(song)} width={64} height={64} radius={R.md} iconScale={0.45} style={{ opacity: locked ? 0.55 : 1 }} />
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text numberOfLines={1} style={{ color: c.text, fontFamily: F.heavy, fontSize: 16 }}>{song.title}</Text>
        <Text numberOfLines={1} style={{ color: c.dim, fontFamily: F.semibold, fontSize: 13, marginTop: 2 }}>{lyric ? 'In the words of the song' : locked ? 'Coming soon' : 'Song'}</Text>
      </View>
      <Ionicons name={locked ? 'lock-closed' : 'musical-notes'} size={18} color={c.faint} />
    </Tap>
  );
}

function BookResult({ book }: { book: Book }) {
  const { c } = useTheme();
  const cover = bookCoverImage(book.id);
  return (
    <Tap onPress={() => router.push(`/book/${book.id}`)} label={book.title} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.card, borderRadius: R.lg, borderWidth: 1, borderColor: c.border, padding: 10, marginVertical: 5 }}>
      <View style={{ width: 52, height: 64, borderRadius: R.sm, overflow: 'hidden', backgroundColor: c.bg2 }}>
        {cover ? <Image source={cover} style={{ width: '100%', height: '100%' }} resizeMode="cover" /> : null}
      </View>
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text numberOfLines={1} style={{ color: c.text, fontFamily: F.heavy, fontSize: 16 }}>{book.title}</Text>
        <Text numberOfLines={1} style={{ color: c.dim, fontFamily: F.semibold, fontSize: 13, marginTop: 2 }}>Picture book · {book.storyIds.length} stories</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={c.faint} />
    </Tap>
  );
}
