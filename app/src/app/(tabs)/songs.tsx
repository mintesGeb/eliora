import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { TopActions } from '@/ui/TopActions';
import React, { useState } from 'react';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { isPlayable, songs } from '@/content/registry';
import { Grid, SongTile } from '@/ui/cards';
import { Chip, F, R, Screen, ScreenTitle, Tap, useTheme } from '@/ui/theme';
import { usePlaylists } from '@/state/playlists';
import { NameSheet, NewPlaylistTile, PlaylistTile } from '@/ui/PlaylistParts';
import { useReleases } from '@/state/admin';

/** Songs are first-class: a speaker-playlist hero, then every story's song as a tile. */
export default function Songs() {
  useReleases();
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState<'ready' | 'all'>('ready');
  const { c } = useTheme();
  const pl = usePlaylists();
  const [naming, setNaming] = useState(false);
  const cols = width > 700 ? 4 : width > 500 ? 3 : 2;
  const W = Math.min(width, 900);
  const tileW = Math.floor((W - 40 - (cols - 1) * 14) / cols);
  const withAudio = songs.filter((g) => isPlayable(g.release) && g.audio);
  const list = filter === 'ready' ? songs.filter((g) => isPlayable(g.release)) : songs;

  return (
    <Screen top>
      <ScrollView contentContainerStyle={{ paddingBottom: 40, maxWidth: 900, width: '100%', alignSelf: 'center' }}>
        <ScreenTitle title="Songs" sub="One song for every story" />

        {/* Playlists: Favorites, the ready-made ones, and the family's own. */}
        <Text style={{ color: c.text, fontFamily: F.black, fontSize: 20, paddingHorizontal: 20, marginTop: 18 }}>Playlists</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, gap: 12 }}>
          {pl.lists.map((l) => <PlaylistTile key={l.id} list={l} />)}
          <NewPlaylistTile onPress={() => setNaming(true)} />
        </ScrollView>
        {pl.hiddenCount ? (
          <Tap onPress={pl.restoreDefaults} label="Bring back ready-made playlists" style={{ paddingHorizontal: 20, paddingTop: 10 }}>
            <Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 14 }}>Bring back ready-made playlists</Text>
          </Tap>
        ) : null}

        <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
          <Tap onPress={() => router.push('/playlist')} label="Long listen">
            <LinearGradient colors={['#F4C25B', '#C9772E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: R.xl, padding: 22, flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#2A1A00', fontFamily: F.black, fontSize: 12, letterSpacing: 1.2 }}>LONG LISTEN</Text>
                <Text style={{ color: '#2A1A00', fontFamily: F.black, fontSize: 24, lineHeight: 28, marginTop: 4 }}>Songs and stories for the speaker, no screen needed</Text>
                <Text style={{ color: 'rgba(42,26,0,0.75)', fontFamily: F.bold, fontSize: 14, marginTop: 6 }}>{withAudio.length} songs · play it all, or set a stop time</Text>
              </View>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#2A1A00', alignItems: 'center', justifyContent: 'center', marginLeft: 12 }}>
                <Ionicons name="play" size={28} color="#F4C25B" style={{ marginLeft: 3 }} />
              </View>
            </LinearGradient>
          </Tap>
        </View>

        <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 16 }}>
          <Chip label="Ready to sing" icon="musical-notes" active={filter === 'ready'} onPress={() => setFilter('ready')} />
          <Chip label="All songs" active={filter === 'all'} onPress={() => setFilter('all')} />
        </View>

        <Grid>{(w) => list.map((g) => <SongTile key={g.id} song={g} width={w} />)}</Grid>
      </ScrollView>
      <TopActions />
      <NameSheet open={naming} title="New playlist" onClose={() => setNaming(false)} onDone={(name) => { const id = pl.create(name); router.push(`/playlists/${id}`); }} />
    </Screen>
  );
}
