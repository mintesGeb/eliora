import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { getBook, isPlayable, songs, stories } from '@/content/registry';
import { usePlaylists } from '@/state/playlists';
import { PlaylistTile, playlistSongs, useKidSongFilter } from '@/ui/PlaylistParts';
import type { Story } from '@/content/types';
import { useKidMode } from '@/state/kidMode';
import { useLibrary } from '@/state/library';
import { Cover } from '@/ui/cards';
import { KidExit } from '@/ui/KidExit';
import { F, R, Screen, Tap, useTheme } from '@/ui/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReleases } from '@/state/admin';

/** What a story tile opens in Kid mode: the narration if there is one, else the book pages. */
function kidTarget(s: Story, bookPages: boolean): string | null {
  if (s.narration) return `/listen/${s.id}`;
  if (bookPages && s.bookId) {
    const i = getBook(s.bookId)?.storyIds.indexOf(s.id) ?? -1;
    if (i >= 0) return `/reader/${s.bookId}?story=${i}`;
  }
  return null;
}

/**
 * Kid mode home: only what the parent allowed, as big picture tiles a child can use without
 * reading. No shop, prices, outside links, search or settings. Leaving needs the parent passcode.
 */
export default function KidHome() {
  useReleases();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { settings } = useKidMode();
  const [exiting, setExiting] = useState(false);
  const [hint, setHint] = useState(false);
  useEffect(() => { if (!hint) return; const t = setTimeout(() => setHint(false), 2500); return () => clearTimeout(t); }, [hint]);

  const lib = useLibrary();
  // The family's favorites come first, so a child finds them right away.
  const allowed = stories
    .filter((s) => isPlayable(s.release) && (settings.shelf === 'all' || settings.picked.includes(s.id)))
    .sort((a, b) => Number(lib.isFavorite(b.id)) - Number(lib.isFavorite(a.id)));
  const tiles = allowed.map((s) => ({ s, to: kidTarget(s, settings.bookPages) })).filter((t) => t.to) as { s: Story; to: string }[];
  const allowedIds = new Set(allowed.map((s) => s.id));
  const songTiles = songs.filter((g) => allowedIds.has(g.storyId) && isPlayable(g.release) && (g.audio || g.lyrics));
  // Favorites and playlists, each with at least one song the child may hear.
  const pl = usePlaylists();
  const kidFilter = useKidSongFilter();
  const kidLists = pl.lists.filter((l) => playlistSongs(l, kidFilter).length > 0);

  return (
    <Screen>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 48, maxWidth: 900, width: '100%', alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.accent, fontFamily: F.black, fontSize: 13, letterSpacing: 1.2 }}>KID MODE</Text>
            <Text style={{ color: c.text, fontFamily: F.black, fontSize: 36, lineHeight: 42 }}>Story time</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Grown-ups: press and hold to leave Kid mode" delayLongPress={900}
            onLongPress={() => { setHint(false); setExiting(true); }} onPress={() => setHint(true)}
            style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.card, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="lock-closed" size={22} color={c.faint} />
          </Pressable>
          {hint ? (
            <View pointerEvents="none" style={{ position: 'absolute', right: 20, top: 60, backgroundColor: c.card, borderWidth: 1, borderColor: c.border, borderRadius: R.md, paddingVertical: 8, paddingHorizontal: 12 }}>
              <Text style={{ color: c.text, fontFamily: F.bold, fontSize: 14 }}>Grown-ups: press and hold</Text>
            </View>
          ) : null}
        </View>

        {songTiles.length ? (
          <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
            <Tap onPress={() => router.push('/playlist')} label="Sing all the songs" style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.accent, borderRadius: R.xl, padding: 18 }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#2A1A00', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="musical-notes" size={30} color={c.accent} />
              </View>
              <Text style={{ flex: 1, color: c.accentText, fontFamily: F.black, fontSize: 22, marginLeft: 16 }}>Sing all the songs</Text>
              <Ionicons name="play" size={30} color={c.accentText} />
            </Tap>
          </View>
        ) : null}

        <Text style={{ color: c.text, fontFamily: F.black, fontSize: 24, marginTop: 28, marginBottom: 12, paddingHorizontal: 20 }}>Stories</Text>
        {tiles.length === 0 ? (
          <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 16, paddingHorizontal: 20 }}>Ask a grown-up to choose some stories.</Text>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14 }}>
            {tiles.map(({ s, to }) => (
              <View key={s.id} style={{ width: '50%', padding: 6 }}>
                <Tap onPress={() => router.push(to as never)} label={s.title}>
                  <Cover story={s} width="100%" height={200} radius={R.lg}>
                    <View style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'flex-end', padding: 10 }}>
                      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name={s.narration ? 'headset' : 'book'} size={24} color={c.accentText} />
                      </View>
                    </View>
                  </Cover>
                  <Text numberOfLines={2} style={{ color: c.text, fontFamily: F.heavy, fontSize: 17, marginTop: 6 }}>{s.title}</Text>
                </Tap>
              </View>
            ))}
          </View>
        )}

        {kidLists.length ? (
          <>
            <Text style={{ color: c.text, fontFamily: F.black, fontSize: 24, marginTop: 28, marginBottom: 12, paddingHorizontal: 20 }}>Playlists</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
              {kidLists.map((l) => <PlaylistTile key={l.id} list={l} />)}
            </ScrollView>
          </>
        ) : null}

        {songTiles.length ? (
          <>
            <Text style={{ color: c.text, fontFamily: F.black, fontSize: 24, marginTop: 28, marginBottom: 12, paddingHorizontal: 20 }}>Songs</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
              {songTiles.map((g) => {
                const st = stories.find((x) => x.id === g.storyId);
                return (
                  <Tap key={g.id} onPress={() => router.push(`/song/${g.id}`)} label={g.title} style={{ width: 150 }}>
                    <Cover story={st} width={150} height={150} radius={R.lg}>
                      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(10,12,35,0.6)', alignItems: 'center', justifyContent: 'center' }}>
                          <Ionicons name="musical-notes" size={26} color="#FFF8EC" />
                        </View>
                      </View>
                    </Cover>
                    <Text numberOfLines={2} style={{ color: c.text, fontFamily: F.heavy, fontSize: 15, marginTop: 6 }}>{g.title}</Text>
                  </Tap>
                );
              })}
            </ScrollView>
          </>
        ) : null}
      </ScrollView>
      <KidExit visible={exiting} onClose={() => setExiting(false)} />
    </Screen>
  );
}

