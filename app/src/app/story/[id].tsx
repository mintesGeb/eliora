import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TOP_GAP, TopFade } from '@/ui/TopFade';
import { roundButton } from '@/ui/HomeMenu';
import React from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { getBook, getStory, isPlayable, releaseLabel, songsForStory } from '@/content/registry';
import { useParentCheck } from '@/ui/ParentCheck';
import { ParentGuide } from '@/ui/ParentGuide';
import { storyArt } from '@/ui/art';
import { Cover } from '@/ui/cards';
import { SaveOffline } from '@/ui/SaveOffline';
import { useLibrary } from '@/state/library';
import { ActionCircle, Badge, Body, Button, Display, F, P, Panel, R, Screen, Small, Tap, useTheme } from '@/ui/theme';
import { useReleases } from '@/state/admin';

/**
 * Story page: big cover, then one row of ways to share it tonight (Listen leads when there's
 * narration audio, otherwise Read), the parent guide, and a small, quiet link to the book.
 * Unreleased stories stay fully locked (MG, 2026-12-05).
 */
export default function StoryPage() {
  useReleases();
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = getStory(id);
  const { openOutside } = useParentCheck();
  const { width } = useWindowDimensions();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const lib = useLibrary();
  if (!story) return <Screen><P>Story not found.</P></Screen>;

  const W = Math.min(width, 720);
  const song = songsForStory(story)[0];
  const book = story.bookId ? getBook(story.bookId) : null;
  const playable = isPlayable(story.release);
  const hasAudio = !!story.narration;
  const art = storyArt(story);

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 48, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <Cover story={story} wide width={W} height={Math.round(W * 0.66)} radius={0} iconScale={0.3} extendUp={insets.top + TOP_GAP}>
          <LinearGradient colors={[c.bg + '00', c.bg + '00', c.bg]} locations={[0, 0.55, 1]} style={{ flex: 1 }} />
        </Cover>

        <View style={{ paddingHorizontal: 20, marginTop: -56 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {story.passage ? (
              <Tap label={`Read ${story.passage} in the Bible`} onPress={() => router.push(`/bible/${story.id}`)}>
                <Badge icon="book-outline" text={story.passage} />
              </Tap>
            ) : null}
            {!playable ? <Badge icon="lock-closed" text={releaseLabel(story.release) ?? 'Coming soon'} /> : null}
          </View>
          <Display style={{ marginTop: 10 }}>{story.title}</Display>

          {!playable ? (
            <Panel style={{ marginTop: 18, flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="time-outline" size={26} color={c.accent} />
              <Body style={{ marginLeft: 12, flex: 1 }}>This story is on its way. It will open here when it's ready.</Body>
            </Panel>
          ) : (
            <>
              <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 22 }}>
                {hasAudio ? <ActionCircle primary icon="headset" label="Listen" onPress={() => router.push(`/listen/${story.id}`)} /> : null}
                <ActionCircle primary={!hasAudio} icon="book" label={hasAudio ? 'Read it' : 'Read aloud'} disabled={!story.script} onPress={() => router.push(`/read/${story.id}`)} />
                <ActionCircle icon="tv-outline" label="Big screen" onPress={() => router.push(`/tv/${story.id}`)} />
              </View>
              {!hasAudio ? <Small style={{ marginTop: 12 }}>Narration audio is coming soon. For now, read it aloud and let them imagine it.</Small> : null}
              <View style={{ marginTop: 20 }}>
                <Button kind="primary" icon="sparkles" label="Story time" sub={song ? 'Story, song, talk and pray, together' : 'Story, talk and pray, together'} onPress={() => router.push(`/story-time/${story.id}`)} />
              </View>
              <SaveOffline storyId={story.id} />

              {song ? (
                <Tap onPress={() => router.push(`/song/${song.id}`)} label={song.title} style={{ marginTop: 22 }}>
                  <LinearGradient colors={art.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: R.lg, padding: 16, flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,248,236,0.18)', alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                      <Ionicons name="musical-notes" size={22} color="#FFF8EC" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: 'rgba(255,248,236,0.75)', fontFamily: F.heavy, fontSize: 11, letterSpacing: 1 }}>THIS STORY'S SONG</Text>
                      <Text numberOfLines={1} style={{ color: '#FFF8EC', fontFamily: F.black, fontSize: 18 }}>{song.title}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#FFF8EC" />
                  </LinearGradient>
                </Tap>
              ) : null}

              <ParentGuide story={story} />

              {book ? (
                <View style={{ marginTop: 22 }}>
                  <Button icon="book-outline" label="Read it in the book" sub={`Pages from “${book.title}”`} onPress={() => router.push(`/reader/${book.id}?story=${book.storyIds.indexOf(story.id)}`)} />
                </View>
              ) : null}

              {book ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 28 }}>
                  <Ionicons name="library-outline" size={16} color={c.faint} />
                  <Text style={{ color: c.faint, fontFamily: F.semibold, fontSize: 14, marginLeft: 8 }}>From the book </Text>
                  <Pressable onPress={() => router.push(`/book/${book.id}`)} hitSlop={8}>
                    <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 14, textDecorationLine: 'underline' }}>{book.title}</Text>
                  </Pressable>
                  <Text style={{ color: c.faint, fontSize: 14 }}>  ·  </Text>
                  <Pressable onPress={() => openOutside(story.pdf?.url ?? null, 'the story PDF')} hitSlop={8}>
                    <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 14, textDecorationLine: 'underline' }}>PDF</Text>
                  </Pressable>
                </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
      <TopFade />
      {/* Favorite: mirrors the back button (same height, same distance from its edge), outside the system header. */}
      <View style={{ position: 'absolute', top: insets.top - 4, right: 18 }}>
        <Tap label={lib.isFavorite(story.id) ? 'Remove from favorites' : 'Add to favorites'} onPress={() => lib.toggleFavorite(story.id)} style={[roundButton(c), { width: 40, height: 40, borderRadius: 20 }]}>
          <Ionicons name={lib.isFavorite(story.id) ? 'heart' : 'heart-outline'} size={22} color={c.text} />
        </Tap>
      </View>
    </Screen>
  );
}
