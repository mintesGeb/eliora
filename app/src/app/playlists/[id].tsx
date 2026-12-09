import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { storyForSong } from '@/content/registry';
import { useReleases } from '@/state/admin';
import { usePlaylists } from '@/state/playlists';
import { Cover } from '@/ui/cards';
import { NameSheet, playlistSongs, useKidSongFilter } from '@/ui/PlaylistParts';
import { useKidMode } from '@/state/kidMode';
import { Body, F, R, Screen, Small, Tap, useTheme } from '@/ui/theme';

/** One playlist: its songs, Play all, and (for the family's own) rename and delete. */
export default function PlaylistPage() {
  useReleases();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const pl = usePlaylists();
  const list = pl.get(id);
  const [renaming, setRenaming] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const kid = useKidMode();
  const kidFilter = useKidSongFilter();

  if (!list) {
    return (
      <Screen style={{ padding: 24, paddingTop: 110 }}>
        <Stack.Screen options={{ title: '' }} />
        <Body>This playlist isn't here any more.</Body>
      </Screen>
    );
  }
  const items = playlistSongs(list, kidFilter);
  // In Kid mode a child can play a playlist but not change it.
  const canEdit = list.kind !== 'default' && !kid.enabled;
  const withAudio = items.filter((g) => g.audio).length;

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
        <LinearGradient colors={list.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: insets.top + 64, paddingHorizontal: 20, paddingBottom: 22 }}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,248,236,0.2)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={list.icon} size={28} color="#FFF8EC" />
          </View>
          <Text style={{ color: '#FFF8EC', fontFamily: F.black, fontSize: 32, lineHeight: 38, marginTop: 12 }}>{list.name}</Text>
          <Text style={{ color: 'rgba(255,248,236,0.85)', fontFamily: F.bold, fontSize: 15, marginTop: 4 }}>
            {list.blurb ? `${list.blurb} · ` : ''}{items.length === 1 ? '1 song' : `${items.length} songs`}
          </Text>
          <Tap onPress={() => router.push(`/playlist?list=${list.id}`)} disabled={!withAudio} label="Play all"
            style={{ marginTop: 18, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF8EC', borderRadius: R.pill, paddingHorizontal: 22, height: 50 }}>
            <Ionicons name="play" size={20} color="#1A1530" />
            <Text style={{ color: '#1A1530', fontFamily: F.black, fontSize: 17, marginLeft: 8 }}>Play all</Text>
          </Tap>
        </LinearGradient>

        <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
          {!items.length ? (
            <Body style={{ marginTop: 14 }}>
              {list.kind === 'favorites' ? 'Tap the heart on any song to keep it here.' : 'No songs yet. On any song, tap “Add to playlist”.'}
            </Body>
          ) : null}
          {items.map((g, n) => {
            const story = storyForSong(g);
            return (
              <View key={g.id} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.card, borderRadius: R.lg, borderWidth: 1, borderColor: c.border, padding: 10, marginVertical: 5 }}>
                <View style={{ flex: 1 }}><Tap onPress={() => router.push(`/song/${g.id}`)} label={g.title} style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Cover story={story} width={56} height={56} radius={R.md} iconScale={0.45} />
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <Text numberOfLines={1} style={{ color: c.text, fontFamily: F.heavy, fontSize: 16 }}>{g.title}</Text>
                    <Text numberOfLines={1} style={{ color: c.dim, fontFamily: F.semibold, fontSize: 13, marginTop: 2 }}>{story ? story.title : ''}{g.audio ? '' : ' · words only'}</Text>
                  </View>
                </Tap></View>
                {canEdit ? (
                  <Pressable onPress={() => pl.removeFromList(list.id, g.id)} hitSlop={8} accessibilityLabel={`Remove ${g.title} from ${list.name}`} style={{ padding: 8 }}>
                    <Ionicons name={list.kind === 'favorites' ? 'heart' : 'remove-circle-outline'} size={22} color={list.kind === 'favorites' ? c.accent : c.faint} />
                  </Pressable>
                ) : <Text style={{ color: c.faint, fontFamily: F.bold, fontSize: 13, paddingHorizontal: 8 }}>{n + 1}</Text>}
              </View>
            );
          })}

          {list.kind !== 'favorites' && !kid.enabled ? (
            <View style={{ marginTop: 26, flexDirection: 'row', flexWrap: 'wrap', gap: 18 }}>
              {list.kind === 'own' ? (
                <Tap onPress={() => setRenaming(true)} label="Rename playlist" style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
                  <Ionicons name="pencil" size={17} color={c.dim} />
                  <Text style={{ color: c.dim, fontFamily: F.heavy, fontSize: 15, marginLeft: 6 }}>Rename</Text>
                </Tap>
              ) : null}
              {!confirm ? (
                <Tap onPress={() => setConfirm(true)} label="Remove playlist" style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
                  <Ionicons name="trash-outline" size={17} color={c.dim} />
                  <Text style={{ color: c.dim, fontFamily: F.heavy, fontSize: 15, marginLeft: 6 }}>Remove playlist</Text>
                </Tap>
              ) : (
                <View style={{ width: '100%' }}>
                  <Small>{list.kind === 'default' ? 'Hide this ready-made playlist? You can bring it back from the Songs page.' : 'Delete this playlist? The songs stay in the app.'}</Small>
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                    <Tap onPress={() => setConfirm(false)} label="Keep it" style={{ paddingHorizontal: 18, height: 44, borderRadius: R.pill, borderWidth: 1, borderColor: c.border, justifyContent: 'center' }}>
                      <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 15 }}>Keep it</Text>
                    </Tap>
                    <Tap onPress={() => { pl.remove(list.id); router.back(); }} label={list.kind === 'default' ? 'Hide it' : 'Delete it'} style={{ paddingHorizontal: 18, height: 44, borderRadius: R.pill, backgroundColor: '#C8402F', justifyContent: 'center' }}>
                      <Text style={{ color: '#FFF8EC', fontFamily: F.heavy, fontSize: 15 }}>{list.kind === 'default' ? 'Hide it' : 'Delete it'}</Text>
                    </Tap>
                  </View>
                </View>
              )}
            </View>
          ) : null}
        </View>
      </ScrollView>
      <NameSheet open={renaming} title="Rename playlist" initial={list.name} action="Save" onClose={() => setRenaming(false)} onDone={(name) => pl.rename(list.id, name)} />
    </Screen>
  );
}
