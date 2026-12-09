import { Ionicons } from '@expo/vector-icons';
import { Stack, router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { itemKey } from '@/content/releaseControl';
import { songsForStory, stories, storyFramedImage } from '@/content/registry';
import { useFraming } from '@/state/framing';
import { textMatches } from '@/content/search';
import { SearchField } from '@/ui/SearchField';
import { Cover } from '@/ui/cards';
import type { Release } from '@/content/types';
import { useAdmin } from '@/state/admin';
import { useAuth } from '@/state/auth';
import { Body, Chip, Display, F, Panel, R, Screen, Small, Tap, useTheme } from '@/ui/theme';

type Tab = 'content' | 'pictures' | 'parents';

/**
 * Admin: set which stories and songs are out (for every family, no app update needed), and manage
 * parent accounts. Only admins can open it; the database refuses everyone else anyway.
 */
export default function Admin() {
  const { c } = useTheme();
  const admin = useAdmin();
  const [tab, setTab] = useState<Tab>('content');

  if (!admin.isAdmin) {
    return (
      <Screen style={{ padding: 24, paddingTop: 110 }}>
        <Stack.Screen options={{ title: '' }} />
        <Display>Admins only</Display>
        <Body color={c.dim} style={{ marginTop: 8 }}>Sign in with an admin account to manage Eliora.</Body>
      </Screen>
    );
  }
  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 96, paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
        <Text style={{ color: c.accent, fontFamily: F.black, fontSize: 13, letterSpacing: 1.2 }}>ADMIN</Text>
        <Display>Manage Eliora</Display>
        <View style={{ flexDirection: 'row', marginTop: 14 }}>
          <Chip label="Stories & songs" icon="albums-outline" active={tab === 'content'} onPress={() => setTab('content')} />
          <Chip label="Pictures" icon="crop-outline" active={tab === 'pictures'} onPress={() => setTab('pictures')} />
          <Chip label="Parents" icon="people-outline" active={tab === 'parents'} onPress={() => setTab('parents')} />
        </View>
        {tab === 'content' ? <ContentTab /> : tab === 'pictures' ? <PicturesTab /> : <ParentsTab />}
      </ScrollView>
    </Screen>
  );
}

/** Every story's picture as it sits in its frame; tap one to move it up or down. */
function PicturesTab() {
  const { c } = useTheme();
  const fr = useFraming();
  const [boxW, setBoxW] = useState(0);
  const cols = boxW >= 620 ? 3 : 2;
  const cw = Math.floor((boxW - (cols - 1) * 12) / cols);
  const [q, setQ] = useState('');
  const list = stories.filter((s) => storyFramedImage(s) && textMatches(`${s.slug} ${s.title}`, q));
  return (
    <>
      <Small style={{ marginTop: 12 }}>
        Tap a picture to set where it sits in its frame. Changes reach every family within a few minutes.
      </Small>
      <SearchField value={q} onChange={setQ} placeholder="Search stories" style={{ marginTop: 14 }} />
      <View onLayout={(e) => setBoxW(Math.floor(e.nativeEvent.layout.width))} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 14 }}>
        {boxW > 0 && list.map((s) => (
          <View key={s.id} style={{ width: cw }}>
          <Tap label={`Frame ${s.title}`} onPress={() => router.push(`/framing/${s.id}`)}>
            <Cover story={s} width={cw} height={Math.round(cw * 0.64)} radius={R.md}>
              {fr.framing[s.slug] !== undefined ? (
                <View style={{ position: 'absolute', top: 6, right: 6, backgroundColor: c.accent, borderRadius: R.pill, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ color: '#2A1A00', fontFamily: F.black, fontSize: 11 }}>SET</Text>
                </View>
              ) : null}
            </Cover>
            <Text numberOfLines={1} style={{ color: c.text, fontFamily: F.heavy, fontSize: 14, marginTop: 6 }}>{s.slug.slice(0, 2)}  {s.title}</Text>
          </Tap>
          </View>
        ))}
      </View>
    </>
  );
}

function ContentTab() {
  const { c } = useTheme();
  const admin = useAdmin();
  const [q, setQ] = useState('');
  const list = useMemo(() => stories.filter((s) => textMatches(`${s.slug} ${s.title} ${songsForStory(s).map((g) => g.title).join(' ')}`, q)), [q]);

  return (
    <>
      <Small style={{ marginTop: 12 }}>
        Changes reach every family within a few minutes, or the next time they open the app. "Set here" items show Reset to go back to the app's own setting.
      </Small>
      <SearchField value={q} onChange={setQ} placeholder="Search stories and songs" style={{ marginTop: 14 }} />
      {list.map((s) => {
        const song = songsForStory(s)[0];
        return (
          <Panel key={s.id} style={{ marginTop: 12 }}>
            <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 16 }}>{s.slug.slice(0, 2)}  {s.title}</Text>
            <StatusRow label="Story" kind="story" slug={s.slug} release={s.release} set={!!admin.status[itemKey('story', s.slug)]} />
            {song ? <StatusRow label={`Song: ${song.title}`} kind="song" slug={s.slug} release={song.release} set={!!admin.status[itemKey('song', s.slug)]} hasAudio={!!song.audio} /> : null}
          </Panel>
        );
      })}
    </>
  );
}

function StatusRow({ label, kind, slug, release, set, hasAudio = true }: { label: string; kind: 'story' | 'song'; slug: string; release: Release; set: boolean; hasAudio?: boolean }) {
  const { c } = useTheme();
  const admin = useAdmin();
  const [busy, setBusy] = useState(false);
  const [full, setFull] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [date, setDate] = useState(release.state === 'comingSoon' ? release.releaseDate ?? '' : '');
  const run = async (p: Promise<string | null>) => { setBusy(true); setErr(null); setErr(await p); setBusy(false); };
  const pill = (on: boolean, text: string, onPress: () => void) => (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress}
      style={{ flexShrink: 0, paddingVertical: 6, paddingHorizontal: 10, borderRadius: R.pill, borderWidth: 1, borderColor: on ? c.accent : c.border, backgroundColor: on ? c.accentSoft : 'transparent' }}>
      <Text style={{ color: on ? c.accent : c.dim, fontFamily: F.heavy, fontSize: 13 }}>{text}</Text>
    </Pressable>
  );
  const soon = release.state === 'comingSoon';

  return (
    <View style={{ marginTop: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${label}. Tap to show the full name`} onPress={() => setFull((f) => !f)} onLongPress={() => setFull(true)} style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 14 }} numberOfLines={full ? undefined : 1} ellipsizeMode="tail">{label}</Text>
        </Pressable>
        {busy ? <ActivityIndicator color={c.accent} style={{ width: 24 }} /> : null}
        {pill(!soon, 'Available', () => run(admin.setStatus(kind, slug, 'available')))}
        {pill(soon, 'Coming soon', () => run(admin.setStatus(kind, slug, 'comingSoon', date)))}
      </View>
      {set ? (
        <Pressable accessibilityRole="button" onPress={() => run(admin.resetStatus(kind, slug))} style={{ alignSelf: 'flex-end', paddingTop: 4, paddingHorizontal: 2 }}>
          <Text style={{ color: c.faint, fontFamily: F.bold, fontSize: 12 }}>Set here · <Text style={{ textDecorationLine: 'underline' }}>Reset</Text></Text>
        </Pressable>
      ) : null}
      {soon ? (
        <TextInput value={date} onChangeText={setDate} onEndEditing={() => run(admin.setStatus(kind, slug, 'comingSoon', date))}
          placeholder="Date shown to families, e.g. Dec 24 (optional)" placeholderTextColor={c.faint}
          style={{ marginTop: 8, height: 40, borderRadius: R.md, borderWidth: 1, borderColor: c.border, color: c.text, fontFamily: F.semibold, fontSize: 14, paddingHorizontal: 12 }} />
      ) : null}
      {!hasAudio && !soon ? <Small style={{ marginTop: 4 }}>No recording yet: families see the words only.</Small> : null}
      {err ? <Text style={{ color: c.accent, fontFamily: F.bold, fontSize: 13, marginTop: 4 }}>{err}</Text> : null}
    </View>
  );
}

function ParentsTab() {
  const { c } = useTheme();
  const admin = useAdmin();
  const auth = useAuth();
  const [users, setUsers] = useState<Awaited<ReturnType<typeof admin.listUsers>>['users'] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ id: string; email: string } | null>(null);
  const load = async () => { const r = await admin.listUsers(); setUsers(r.users); setErr(r.error); };
  useEffect(() => { load(); }, []);
  const when = (d: string | null) => (d ? new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'never');

  return (
    <>
      <Small style={{ marginTop: 12 }}>Parent accounts (grown-ups only). Nothing about children is stored.</Small>
      {err ? <Text style={{ color: c.accent, fontFamily: F.bold, marginTop: 10 }}>{err}</Text> : null}
      {!users ? <ActivityIndicator color={c.accent} style={{ marginTop: 20 }} /> : (
        <>
          <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 15, marginTop: 14 }}>{users.length} {users.length === 1 ? 'account' : 'accounts'}</Text>
          {users.map((u) => {
            const me = u.id === auth.session?.user.id;
            return (
              <Panel key={u.id} style={{ marginTop: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name={u.is_admin ? 'shield-checkmark' : 'person-outline'} size={20} color={u.is_admin ? c.accent : c.dim} />
                  <Text numberOfLines={1} style={{ flex: 1, color: c.text, fontFamily: F.heavy, fontSize: 15, marginLeft: 8 }}>{u.email}{me ? ' (you)' : ''}</Text>
                  {u.is_admin ? <Text style={{ color: c.accent, fontFamily: F.black, fontSize: 12 }}>ADMIN</Text> : null}
                </View>
                <Small style={{ marginTop: 4 }}>Joined {when(u.created_at)} · Last sign-in {when(u.last_sign_in_at)}</Small>
                {!me ? (
                  <View style={{ flexDirection: 'row', gap: 16, marginTop: 8 }}>
                    <Pressable accessibilityRole="button" onPress={async () => { const e = await admin.setAdmin(u.id, !u.is_admin); setErr(e); load(); }} style={{ paddingVertical: 4 }}>
                      <Text style={{ color: c.accent, fontFamily: F.bold, fontSize: 14 }}>{u.is_admin ? 'Remove admin' : 'Make admin'}</Text>
                    </Pressable>
                    <Pressable accessibilityRole="button" onPress={() => setConfirm({ id: u.id, email: u.email })} style={{ paddingVertical: 4 }}>
                      <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 14 }}>Delete account</Text>
                    </Pressable>
                  </View>
                ) : null}
              </Panel>
            );
          })}
        </>
      )}
      <Modal visible={!!confirm} transparent animationType="fade" onRequestClose={() => setConfirm(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(5,7,20,0.85)', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: c.bg, borderRadius: R.xl, padding: 24, maxWidth: 420, width: '100%', borderWidth: 1, borderColor: c.border }}>
            <Text style={{ color: c.text, fontFamily: F.black, fontSize: 20 }}>Delete this account?</Text>
            <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 15, marginTop: 8 }}>{confirm?.email} and their saved Kid mode settings will be removed for good. This can't be undone.</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 16, marginTop: 18 }}>
              <Pressable onPress={() => setConfirm(null)} style={{ padding: 10 }}><Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15 }}>Keep it</Text></Pressable>
              <Pressable onPress={async () => { const id = confirm!.id; setConfirm(null); setErr(await admin.deleteUser(id)); load(); }}
                style={{ paddingVertical: 10, paddingHorizontal: 18, borderRadius: R.pill, backgroundColor: '#C0392B' }}>
                <Text style={{ color: '#fff', fontFamily: F.black, fontSize: 15 }}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
