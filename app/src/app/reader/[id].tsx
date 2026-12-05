import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import { FlatList, Image, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getBook, getStory, isPlayable, readerPages } from '@/content/registry';
import { useSharedRecord } from '@/state/sharedRecord';
import { Chip, F, P, Screen, Tap } from '@/ui/theme';

const INK = '#F6EFE2';

/**
 * The printed book, page by page: front cover, contents, then each story's title page,
 * picture spreads and prayer page, exactly as printed. Swipe or tap the arrows to turn.
 * ?story=N opens at story N (0-based) in this book.
 */
export default function BookReader() {
  const { id, story } = useLocalSearchParams<{ id: string; story?: string }>();
  const book = getBook(id);
  // Unreleased stories stay locked (MG): only their title page shows, marked "coming soon".
  const pages = useMemo(() => {
    const b = getBook(id);
    const open = (i?: number) => {
      const st = i != null && b ? getStory(b.storyIds[i]) : undefined;
      return !st || isPlayable(st.release);
    };
    return readerPages(id).filter((p) => p.kind === 'cover' || p.kind === 'contents' || p.kind === 'title' || open(p.storyIndex)).map((p) => ({ ...p, locked: p.kind === 'title' && !open(p.storyIndex) }));
  }, [id]);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { record } = useSharedRecord();
  const startAt = useMemo(() => {
    const n = story != null ? Number(story) : NaN;
    const i = isNaN(n) ? 0 : pages.findIndex((p) => p.kind === 'title' && p.storyIndex === n);
    return Math.max(0, i);
  }, [pages, story]);
  const [index, setIndex] = useState(startAt);
  const list = useRef<FlatList>(null);

  if (!book || !pages.length) return <Screen style={{ padding: 20, paddingTop: 100 }}><P>This book isn't available yet.</P></Screen>;

  const pageH = height - insets.top - 64 - (insets.bottom + 150);
  const go = (i: number) => {
    const n = Math.max(0, Math.min(pages.length - 1, i));
    list.current?.scrollToIndex({ index: n, animated: true });
    setIndex(n);
    const p = pages[n];
    if (p.storyIndex != null && p.kind === 'spread') {
      const sid = book.storyIds[p.storyIndex];
      if (sid) record({ itemId: sid, kind: 'story', how: 'read' });
    }
  };
  const cur = pages[index];
  const storyTitle = (i?: number) => (i != null ? book.storyTitles?.[book.storyIds[i]] ?? getStory(book.storyIds[i])?.title : undefined);
  const label = cur.kind === 'cover' ? 'Cover' : cur.kind === 'contents' ? 'Contents' : `Story ${(cur.storyIndex ?? 0) + 1} · ${storyTitle(cur.storyIndex) ?? ''}`;

  return (
    <View style={{ flex: 1, backgroundColor: '#07091C' }}>
      <Stack.Screen options={{ title: book.title, headerTintColor: INK, headerTitleStyle: { fontFamily: F.heavy, fontSize: 16, color: INK } }} />
      <View style={{ height: insets.top + 64 }} />
      <FlatList
        ref={list}
        data={pages}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={startAt}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        keyExtractor={(_, i) => String(i)}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        onScroll={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width);
          if (i !== index && i >= 0 && i < pages.length) setIndex(i);
        }}
        scrollEventThrottle={100}
        renderItem={({ item }) => (
          <View style={{ width, height: pageH, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 }}>
            <Image source={item.image} style={{ width: width - 24, height: pageH, opacity: item.locked ? 0.45 : 1 }} resizeMode="contain" accessibilityLabel={`${book.title}, ${item.kind} page`} />
            {item.locked ? (
              <View style={{ position: 'absolute', flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(7,9,28,0.85)', borderRadius: 999, paddingHorizontal: 18, paddingVertical: 10 }}>
                <Ionicons name="lock-closed" size={16} color="#F4C25B" />
                <Text style={{ color: INK, fontFamily: F.heavy, fontSize: 15, marginLeft: 8 }}>This story is coming soon</Text>
              </View>
            ) : null}
          </View>
        )}
      />

      <View style={{ paddingBottom: insets.bottom + 14, paddingTop: 8 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12 }}>
          {book.storyIds.map((sid, i) => (
            <Chip
              key={sid}
              label={`${i + 1}. ${storyTitle(i)}`}
              active={cur.storyIndex === i}
              onPress={() => go(pages.findIndex((p) => p.kind === 'title' && p.storyIndex === i))}
            />
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 }}>
          <Tap onPress={() => go(index - 1)} disabled={index === 0} label="Previous page" style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#1B2152', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chevron-back" size={26} color={INK} />
          </Tap>
          <View style={{ flex: 1, alignItems: 'center', paddingHorizontal: 8 }}>
            <Text numberOfLines={1} style={{ color: INK, fontFamily: F.heavy, fontSize: 15 }}>{label}</Text>
            <Text style={{ color: '#8B8AB0', fontFamily: F.bold, fontSize: 12, marginTop: 2 }}>Page {index + 1} of {pages.length}</Text>
          </View>
          <Tap onPress={() => go(index + 1)} disabled={index === pages.length - 1} label="Next page" style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#F4C25B', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chevron-forward" size={26} color="#2A1A00" />
          </Tap>
        </View>
      </View>
    </View>
  );
}
