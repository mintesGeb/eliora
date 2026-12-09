import { router } from 'expo-router';
import { TopActions } from '@/ui/TopActions';
import React from 'react';
import { Image, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { PRINT_FORMAT } from '@/content/books';
import { getBook, getStory, packs, storyHeroImage } from '@/content/registry';
import { useReleases } from '@/state/admin';
import { bookArt } from '@/ui/art';
import { BookCover } from '@/ui/cards';
import { useParentCheck } from '@/ui/ParentCheck';
import { F, R, Screen, Tap, useTheme } from '@/ui/theme';

/**
 * The books, one pack at a time, shown as a set: the three covers together, what's inside each
 * book, and the pack's own story pictures, so every pack looks like itself.
 */
export default function Books() {
  useReleases();
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const { openOutside } = useParentCheck();
  const W = Math.min(width, 900);
  const coverW = W < 520 ? 96 : 128;

  return (
    <Screen top>
      <ScrollView contentContainerStyle={{ paddingBottom: 48, maxWidth: 900, width: '100%', alignSelf: 'center' }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
          <Text style={{ color: c.text, fontFamily: F.black, fontSize: 32 }}>Books</Text>
          <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15, marginTop: 2 }}>
            {packs.length} packs · {packs.length * 3} picture books · {PRINT_FORMAT.trim}
          </Text>
        </View>

        {packs.map((p, n) => {
          const tint = bookArt(p.bookIds[0]).colors;
          const storyIds = p.bookIds.flatMap((id) => getBook(id)?.storyIds ?? []);
          return (
            <View key={p.id} style={{ marginTop: n ? 40 : 24 }}>
              {/* The set: three covers fanned together on the pack's own colour */}
              <View style={{ backgroundColor: tint[1], paddingTop: 22, paddingBottom: 18, paddingHorizontal: 20 }}>
                <Text style={{ color: '#FFF8EC', fontFamily: F.black, fontSize: 24 }}>{p.title}</Text>
                <Text style={{ color: 'rgba(255,248,236,0.75)', fontFamily: F.bold, fontSize: 14, marginTop: 2 }}>
                  {p.bookIds.length} books · {storyIds.length} stories
                </Text>
                <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 18, height: coverW * 1.3 + 16 }}>
                  {p.bookIds.map((id, i) => (
                    <View key={id} style={{ marginLeft: i ? -coverW * 0.22 : 0, transform: [{ rotate: `${(i - 1) * 6}deg` }, { translateY: i === 1 ? 0 : 8 }], zIndex: i === 1 ? 2 : 1 }}>
                      <BookCover book={getBook(id)!} width={coverW} />
                    </View>
                  ))}
                </View>
              </View>

              {/* What's inside */}
              <View style={{ paddingHorizontal: 20, marginTop: 6 }}>
                {p.bookIds.map((id) => {
                  const b = getBook(id)!;
                  return (
                    <Tap key={id} onPress={() => router.push(`/book/${id}`)} label={b.title}
                      style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 12, borderBottomWidth: 1, borderColor: c.border }}>
                      <View style={{ width: 6, alignSelf: 'stretch', borderRadius: 3, backgroundColor: bookArt(id).colors[0], marginRight: 12 }} />
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 17 }}>{b.title}</Text>
                        <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 14, lineHeight: 20, marginTop: 2 }}>{b.storyIds.map((sid) => b.storyTitles?.[sid] ?? getStory(sid)?.title).filter(Boolean).join(' · ')}</Text>
                      </View>
                      <Text style={{ color: c.faint, fontFamily: F.bold, fontSize: 20, marginLeft: 8 }}>›</Text>
                    </Tap>
                  );
                })}
              </View>

              {/* The pack's own pictures */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingTop: 14 }}>
                {storyIds.map((sid) => {
                  const s = getStory(sid);
                  const img = s ? storyHeroImage(s) : undefined;
                  return s && img ? (
                    <Pressable key={sid} accessibilityRole="button" accessibilityLabel={s.title} onPress={() => router.push(`/story/${sid}`)}>
                      <Image source={img} style={{ width: 132, height: 88, borderRadius: R.sm }} resizeMode="cover" />
                    </Pressable>
                  ) : null;
                })}
              </ScrollView>

              <Pressable accessibilityRole="button" onPress={() => openOutside(p.print.url, `the ${p.title} pack`)} style={{ marginHorizontal: 20, marginTop: 14, height: 46, borderRadius: R.pill, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 15 }}>Get the {p.bookIds.length}-book pack</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
      <TopActions />
    </Screen>
  );
}
