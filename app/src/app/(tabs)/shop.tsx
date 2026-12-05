import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { charactersPhrase } from '@/content/characters';
import { merchCollections, merchItems, releaseLabel } from '@/content/registry';
import { useParentCheck } from '@/ui/ParentCheck';
import { Badge, BigButton, Card, H, P, Screen, useTheme } from '@/ui/theme';

/** Merch, driven entirely by merch.ts collections. Payments are not wired in v0. */
export default function Shop() {
  const { c } = useTheme();
  const { openOutside } = useParentCheck();
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <P dim>Shirts, pajamas and more with {charactersPhrase()}.</P>
        {merchCollections.map((col) => (
          <View key={col.id}>
            <H>{col.title}</H>
            {col.itemIds.length === 0 ? <P dim>New things are on the way.</P> : null}
            {col.itemIds.map((id) => {
              const m = merchItems.find((x) => x.id === id);
              if (!m) return null;
              const label = releaseLabel(m.release);
              return (
                <Card key={id}>
                  <Text style={{ fontSize: 44, textAlign: 'center' }}>👕</Text>
                  <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>{m.name}</Text>
                  <Text style={{ color: c.dim }}>{m.characters.join(', ')} · {m.variants.join(' / ')}</Text>
                  {m.price != null ? <Text style={{ color: c.text }}>${m.price.toFixed(2)}</Text> : null}
                  {label ? <Badge text={label} /> : null}
                  <BigButton label={m.buy.label ?? 'Buy'} onPress={() => openOutside(m.buy.url, m.name)} />
                </Card>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
