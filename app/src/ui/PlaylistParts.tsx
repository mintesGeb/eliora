import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getSong, isPlayable } from '@/content/registry';
import type { Song } from '@/content/types';
import { useKidMode } from '@/state/kidMode';
import { usePlaylists, type Playlist } from '@/state/playlists';
import { F, R, Tap, useTheme } from './theme';

/** The songs of a playlist that can be played now, in its order (in Kid mode, only songs of stories the child may see). */
export const playlistSongs = (p: Playlist, allowedStory?: (storyId: string) => boolean): Song[] =>
  p.songIds.map((id) => getSong(id)).filter((g): g is Song => !!g && isPlayable(g.release) && (!allowedStory || allowedStory(g.storyId)));

/** In Kid mode with hand-picked stories, which stories' songs the child may hear; otherwise undefined (all). */
export function useKidSongFilter(): ((storyId: string) => boolean) | undefined {
  const kid = useKidMode();
  if (!kid.enabled || kid.settings.shelf === 'all') return undefined;
  const picked = new Set(kid.settings.picked);
  return (storyId) => picked.has(storyId);
}

/** Square gradient tile for a playlist: icon, name, number of songs. */
export function PlaylistTile({ list, width = 150 }: { list: Playlist; width?: number }) {
  const n = playlistSongs(list, useKidSongFilter()).length;
  return (
    <Tap onPress={() => router.push(`/playlists/${list.id}`)} label={`${list.name}, ${n} songs`} style={{ width }}>
      <LinearGradient colors={list.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width, height: width, borderRadius: R.lg, padding: 14, justifyContent: 'space-between' }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,248,236,0.2)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={list.icon} size={21} color="#FFF8EC" />
        </View>
        <View>
          <Text numberOfLines={2} style={{ color: '#FFF8EC', fontFamily: F.black, fontSize: 17, lineHeight: 20 }}>{list.name}</Text>
          <Text style={{ color: 'rgba(255,248,236,0.8)', fontFamily: F.bold, fontSize: 13, marginTop: 3 }}>{n === 1 ? '1 song' : `${n} songs`}</Text>
        </View>
      </LinearGradient>
    </Tap>
  );
}

/** "New playlist" tile at the end of the row. */
export function NewPlaylistTile({ width = 150, onPress }: { width?: number; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Tap onPress={onPress} label="New playlist" style={{ width }}>
      <View style={{ width, height: width, borderRadius: R.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="add" size={30} color={c.dim} />
        <Text style={{ color: c.dim, fontFamily: F.heavy, fontSize: 15, marginTop: 4 }}>New playlist</Text>
      </View>
    </Tap>
  );
}

/** Bottom sheet frame shared by the playlist sheets. */
function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} supportedOrientations={['portrait', 'landscape']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable onPress={onClose} accessibilityLabel="Close" style={{ flex: 1, backgroundColor: 'rgba(5,6,20,0.45)', justifyContent: 'flex-end' }}>
          <Pressable onPress={() => {}} style={{ backgroundColor: c.card, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, paddingHorizontal: 20, paddingTop: 10, paddingBottom: insets.bottom + 16, width: '100%', maxWidth: 560, alignSelf: 'center', maxHeight: '80%' }}>
            <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: c.border, marginBottom: 12 }} />
            {children}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Ask for a playlist name (new playlist, or rename). */
export function NameSheet({ open, title, initial = '', action = 'Create', onClose, onDone }: {
  open: boolean; title: string; initial?: string; action?: string; onClose: () => void; onDone: (name: string) => void;
}) {
  const { c } = useTheme();
  const [name, setName] = useState(initial);
  useEffect(() => { if (open) setName(initial); }, [open]);
  const done = () => { if (name.trim()) { onDone(name.trim()); onClose(); } };
  return (
    <Sheet open={open} onClose={onClose}>
      <Text style={{ color: c.text, fontFamily: F.black, fontSize: 22 }}>{title}</Text>
      <TextInput value={name} onChangeText={setName} placeholder="e.g. Car songs" placeholderTextColor={c.faint} autoFocus maxLength={40}
        returnKeyType="done" onSubmitEditing={done} accessibilityLabel="Playlist name"
        style={[{ marginTop: 14, height: 50, borderRadius: R.pill, borderWidth: 1, borderColor: c.border, backgroundColor: c.bg, color: c.text, fontFamily: F.bold, fontSize: 17, paddingHorizontal: 18 }, Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null]} />
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
        <View style={{ flex: 1 }}>
          <Tap onPress={onClose} label="Cancel" style={{ height: 50, borderRadius: R.pill, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 16 }}>Cancel</Text>
          </Tap>
        </View>
        <View style={{ flex: 1 }}>
          <Tap onPress={done} disabled={!name.trim()} label={action} style={{ height: 50, borderRadius: R.pill, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#2A1A00', fontFamily: F.black, fontSize: 16 }}>{action}</Text>
          </Tap>
        </View>
      </View>
    </Sheet>
  );
}

/** Add a song to Favorites or the family's own playlists (tick or untick), or start a new one with it. */
export function AddToPlaylistSheet({ open, songId, onClose }: { open: boolean; songId: string; onClose: () => void }) {
  const { c } = useTheme();
  const pl = usePlaylists();
  const [naming, setNaming] = useState(false);
  const choices = pl.lists.filter((l) => l.kind !== 'default');
  return (
    <>
      <Sheet open={open && !naming} onClose={onClose}>
        <Text style={{ color: c.text, fontFamily: F.black, fontSize: 22, marginBottom: 6 }}>Add to playlist</Text>
        <ScrollView>
          {choices.map((l) => {
            const on = pl.inList(l.id, songId);
            return (
              <Pressable key={l.id} onPress={() => pl.toggleInList(l.id, songId)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={l.name}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, opacity: pressed ? 0.6 : 1 })}>
                <LinearGradient colors={l.colors} style={{ width: 44, height: 44, borderRadius: R.sm, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={l.icon} size={20} color="#FFF8EC" />
                </LinearGradient>
                <Text numberOfLines={1} style={{ flex: 1, marginLeft: 14, color: c.text, fontFamily: F.heavy, fontSize: 17 }}>{l.name}</Text>
                <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={on ? c.accent : c.faint} />
              </Pressable>
            );
          })}
          <Pressable onPress={() => setNaming(true)} accessibilityRole="button" accessibilityLabel="New playlist"
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, opacity: pressed ? 0.6 : 1 })}>
            <View style={{ width: 44, height: 44, borderRadius: R.sm, borderWidth: 2, borderStyle: 'dashed', borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="add" size={22} color={c.dim} />
            </View>
            <Text style={{ flex: 1, marginLeft: 14, color: c.text, fontFamily: F.heavy, fontSize: 17 }}>New playlist</Text>
          </Pressable>
        </ScrollView>
        <Tap onPress={onClose} label="Done" style={{ marginTop: 8, height: 50, borderRadius: R.pill, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#2A1A00', fontFamily: F.black, fontSize: 16 }}>Done</Text>
        </Tap>
      </Sheet>
      <NameSheet open={open && naming} title="New playlist" onClose={() => setNaming(false)} onDone={(name) => pl.create(name, songId)} />
    </>
  );
}
