import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { PRINT_FORMAT } from '@/content/books';
import { getBook, packs } from '@/content/registry';
import { useParentCheck } from '@/ui/ParentCheck';
import { BookCover } from '@/ui/cards';
import { F, Screen, ScreenTitle, SectionHeader, useTheme } from '@/ui/theme';
import { useReleases } from '@/state/admin';

/** Twelve picture books in four packs, as a shelf of covers per pack. */
export default function Books() {
  useReleases();
  const { c } = useTheme();
  const { openOutside } = useParentCheck();
  return (
    <Screen top>
      <ScrollView contentContainerStyle={{ paddingBottom: 40, maxWidth: 900, width: '100%', alignSelf: 'center' }}>
        <ScreenTitle title="Books" sub={`12 picture books · ${PRINT_FORMAT.trim}`} />
        {packs.map((p) => (
          <View key={p.id}>
            <SectionHeader title={p.title} sub="3 books · 12 stories" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
              {p.bookIds.map((id) => {
                const b = getBook(id)!;
                return <BookCover key={id} book={b} width={148} />;
              })}
            </ScrollView>
            <Pressable onPress={() => openOutside(p.print.url, `the ${p.title} pack`)} style={{ paddingHorizontal: 20, paddingVertical: 12 }}>
              <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 14, textDecorationLine: 'underline' }}>Get the 3-book pack</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
