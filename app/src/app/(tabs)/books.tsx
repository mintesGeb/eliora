import { router } from 'expo-router';
import React from 'react';
import { ScrollView, Text } from 'react-native';
import { getBook, packs } from '@/content/registry';
import { PRINT_FORMAT } from '@/content/books';
import { useParentCheck } from '@/ui/ParentCheck';
import { BigButton, Card, H, P, Screen, useTheme } from '@/ui/theme';

export default function Books() {
  const { c } = useTheme();
  const { openOutside } = useParentCheck();
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <P dim>12 Eliora picture books in 4 packs. {PRINT_FORMAT.note}</P>
        {packs.map((p) => (
          <React.Fragment key={p.id}>
            <H>{p.title}</H>
            {p.bookIds.map((id) => {
              const b = getBook(id)!;
              return (
                <Card key={id} onPress={() => router.push(`/book/${id}`)}>
                  <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>📚 {b.title}</Text>
                  <Text style={{ color: c.dim }}>{b.storyIds.length ? `${b.storyIds.length} stories` : '4 stories · list coming soon'}</Text>
                </Card>
              );
            })}
            <BigButton label={p.print.label ?? 'Buy the pack'} sub={p.print.price != null ? `$${p.print.price.toFixed(2)}` : null} onPress={() => openOutside(p.print.url, `the ${p.title} pack`)} />
          </React.Fragment>
        ))}
      </ScrollView>
    </Screen>
  );
}
