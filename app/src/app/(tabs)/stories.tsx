import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { getBook, isPlayable, packs, stories } from '@/content/registry';
import { Grid, StoryCard } from '@/ui/cards';
import { Chip, F, R, Screen, ScreenTitle, Small, useTheme } from '@/ui/theme';
import { useReleases } from '@/state/admin';

const SHORT: Record<string, string> = {
  'gods-people': 'Old Testament',
  'jesus-comes': 'Jesus Comes',
  'jesus-loves-and-helps': 'Loves & Helps',
  'god-keeps-his-promise': 'His Promise',
};

/** All stories: search, filter chips (ready / with audio / by pack), and a grid of covers. */
export default function Stories() {
  useReleases();
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<string>('ready');
  const cols = width > 700 ? 4 : width > 500 ? 3 : 2;
  const W = Math.min(width, 900);
  const cardW = Math.floor((W - 40 - (cols - 1) * 14) / cols);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return stories
      .filter((s) => {
        if (filter === 'ready') return isPlayable(s.release);
        if (filter === 'listen') return isPlayable(s.release) && !!s.narration;
        if (filter === 'soon') return !isPlayable(s.release);
        if (filter.startsWith('pack:')) return !!s.bookId && getBook(s.bookId)?.packId === filter.slice(5);
        return true;
      })
      .filter((s) => !term || s.title.toLowerCase().includes(term) || (s.passage ?? '').toLowerCase().includes(term));
  }, [q, filter]);

  return (
    <Screen top>
      <ScrollView contentContainerStyle={{ paddingBottom: 40, maxWidth: 900, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        <ScreenTitle title="Stories" sub={`${stories.filter((s) => isPlayable(s.release)).length} ready now · ${stories.length} in all`} />

        <View style={{ marginHorizontal: 20, marginTop: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: c.card, borderRadius: R.pill, borderWidth: 1, borderColor: c.border, paddingHorizontal: 16, height: 50 }}>
          <Ionicons name="search" size={19} color={c.dim} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Find a story or passage"
            placeholderTextColor={c.faint}
            style={{ flex: 1, marginLeft: 10, color: c.text, fontFamily: F.semibold, fontSize: 16, height: 48 }}
          />
          {q ? <Ionicons name="close-circle" size={19} color={c.faint} onPress={() => setQ('')} /> : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 14 }}>
          <Chip label="Ready now" icon="play-circle-outline" active={filter === 'ready'} onPress={() => setFilter('ready')} />
          <Chip label="With audio" icon="headset" active={filter === 'listen'} onPress={() => setFilter('listen')} />
          {packs.map((p) => <Chip key={p.id} label={SHORT[p.id] ?? p.title} active={filter === `pack:${p.id}`} onPress={() => setFilter(`pack:${p.id}`)} />)}
          <Chip label="Coming soon" icon="time-outline" active={filter === 'soon'} onPress={() => setFilter('soon')} />
          <Chip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
        </ScrollView>

        {list.length === 0 ? (
          <View style={{ alignItems: 'center', padding: 40 }}>
            <Ionicons name="search" size={36} color={c.faint} />
            <Small style={{ marginTop: 10 }}>No stories match. Try another word.</Small>
          </View>
        ) : (
          <Grid>{(w) => list.map((s) => <StoryCard key={s.id} story={s} width={w} />)}</Grid>
        )}
      </ScrollView>
    </Screen>
  );
}
