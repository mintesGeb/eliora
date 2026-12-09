import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { TopActions } from '@/ui/TopActions';
import React, { useState } from 'react';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { charactersPhrase } from '@/content/characters';
import { merchCollections, merchItems, releaseLabel } from '@/content/registry';
import type { MerchItem } from '@/content/types';
import { CHARACTER_COLORS } from '@/ui/art';
import { useParentCheck } from '@/ui/ParentCheck';
import { Grid } from '@/ui/cards';
import { Chip, F, R, Screen, ScreenTitle, Small, Tap, useTheme, type IconName } from '@/ui/theme';

const KIND_ICON: Record<string, IconName> = { shirts: 'shirt', pajamas: 'moon', 'water-bottles': 'water', more: 'sparkles' };

function ProductCard({ m, icon, width }: { m: MerchItem; icon: IconName; width: number }) {
  const { c } = useTheme();
  const { openOutside } = useParentCheck();
  const colors = CHARACTER_COLORS[m.characters[0]] ?? ['#3A3F7A', '#151833'];
  const soon = !!releaseLabel(m.release);
  return (
    <Tap onPress={() => openOutside(m.buy.url, m.name)} label={m.name} style={{ width }}>
      <LinearGradient colors={colors} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={{ width, height: width, borderRadius: R.lg, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', width: width * 0.62, height: width * 0.62, borderRadius: width, backgroundColor: 'rgba(255,255,255,0.1)' }} />
        <Ionicons name={icon} size={width * 0.34} color="rgba(255,248,236,0.92)" />
        {soon ? (
          <View style={{ position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(10,12,35,0.6)', borderRadius: R.pill, paddingHorizontal: 9, paddingVertical: 4 }}>
            <Text style={{ color: '#FFF8EC', fontFamily: F.heavy, fontSize: 11 }}>Coming soon</Text>
          </View>
        ) : null}
      </LinearGradient>
      <Text numberOfLines={2} style={{ color: c.text, fontFamily: F.heavy, fontSize: 15, marginTop: 8 }}>{m.name.replace(' (placeholder)', '')}</Text>
      <Text numberOfLines={1} style={{ color: c.dim, fontFamily: F.semibold, fontSize: 13 }}>{m.variants.join(' · ')}</Text>
      {m.price != null ? <Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 15, marginTop: 2 }}>${m.price.toFixed(2)}</Text> : null}
    </Tap>
  );
}

/** Merch from merch.ts collections. Payments aren't wired; every buy goes through the grown-up check. */
export default function Shop() {
  const { width } = useWindowDimensions();
  const [col, setCol] = useState('all');
  const cols = width > 700 ? 4 : width > 500 ? 3 : 2;
  const W = Math.min(width, 900);
  const cardW = Math.floor((W - 40 - (cols - 1) * 14) / cols);
  const shown = merchCollections.filter((x) => (col === 'all' || x.id === col) && x.itemIds.length);

  return (
    <Screen top>
      <ScrollView contentContainerStyle={{ paddingBottom: 40, maxWidth: 900, width: '100%', alignSelf: 'center' }}>
        <ScreenTitle title="Shop" sub={`With ${charactersPhrase()}`} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 16 }}>
          <Chip label="All" active={col === 'all'} onPress={() => setCol('all')} />
          {merchCollections.filter((x) => x.itemIds.length).map((x) => (
            <Chip key={x.id} label={x.title} icon={KIND_ICON[x.id]} active={col === x.id} onPress={() => setCol(x.id)} />
          ))}
        </ScrollView>
        <Grid>
          {(w) =>
            shown.flatMap((x) =>
              x.itemIds.map((id) => {
                const m = merchItems.find((i) => i.id === id);
                return m ? <ProductCard key={id} m={m} icon={KIND_ICON[x.id] ?? 'gift'} width={w} /> : null;
              }),
            )
          }
        </Grid>
        <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
          <Small>New things are on the way. Every purchase opens outside the app after a grown-up check.</Small>
        </View>
      </ScrollView>
      <TopActions />
    </Screen>
  );
}
