import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { ScrollView, Text, useWindowDimensions, View, Image } from 'react-native';
import { activeSeasonalSets, getSong, getStory, isPlayable, songsForStory, stories } from '@/content/registry';
import { useLibrary } from '@/state/library';
import { localDay, StreakBlocks } from '@/ui/StreakBlocks';
import { isEvening } from '@/ui/time';
import { useSharedRecord } from '@/state/sharedRecord';
import { HeroCard, HeroPill, Shelf } from '@/ui/cards';
import { Body, F, Icon, Panel, R, Screen, ScreenTitle, SectionHeader, Small, Tap, useTheme } from '@/ui/theme';
import { useReleases } from '@/state/admin';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeMenuButton } from '@/ui/HomeMenu';
import { SeasonStrip } from '@/ui/SeasonStrip';


/**
 * Tonight: one clear suggestion, then what the family can share right now.
 * Locked stories appear as one quiet note, never as price tags.
 */
export default function Home() {
  useReleases();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { entries } = useSharedRecord();
  const lib = useLibrary();
  const { width } = useWindowDimensions();
  const W = Math.min(width, 720);
  const available = stories.filter((s) => isPlayable(s.release));

  const pick = useMemo(() => {
    const weekAgo = Date.now() - 7 * 86_400_000;
    const recent = new Set(entries.filter((e) => new Date(e.at).getTime() > weekAgo).map((e) => e.itemId));
    const fresh = available.filter((s) => !recent.has(s.id));
    const withAudio = fresh.filter((s) => s.narration);
    const pool = withAudio.length ? withAudio : fresh.length ? fresh : available;
    return pool[new Date().getDate() % Math.max(pool.length, 1)];
  }, [available.map((s) => s.id).join(), entries.length]);

  const listen = available.filter((s) => s.narration && s.id !== pick?.id);
  const readAloud = available.filter((s) => !s.narration && s.id !== pick?.id);
  const sharedStories = new Set(entries.filter((e) => e.kind === 'story').map((e) => e.itemId)).size;
  const sharedSongs = new Set(entries.filter((e) => e.kind === 'song').map((e) => e.itemId)).size;

  return (
    <Screen>
      <ScrollView style={{ marginTop: insets.top }} contentContainerStyle={{ paddingBottom: 40, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        {/* The picture starts just below the clock and camera, edge to edge across; no app name row above it. */}
        {!pick ? <View style={{ height: 64 }} /> : null}
        {pick ? (
          <HeroCard edge story={pick} label={isEvening() ? "Tonight's story" : "Today's story"} width={Math.min(width, 720)}>
            <HeroPill primary icon="play" label="Story time" onPress={() => router.push(`/story-time/${pick.id}`)} />
          </HeroCard>
        ) : null}

        {activeSeasonalSets().map(({ set, stories: list }) => <SeasonStrip key={set.id} set={set} stories={list} />)}

        {(() => {
          const going = Object.entries(lib.positions)
            .filter(([id]) => lib.resumeAt(id) !== null && getStory(id))
            .sort((a, b) => b[1].at.localeCompare(a[1].at))
            .map(([id]) => getStory(id)!)
            .filter((s) => isPlayable(s.release));
          return going.length ? (
            <>
              <SectionHeader title="Keep listening" />
              <Shelf items={going} />
            </>
          ) : null;
        })()}

        {(() => {
          const favs = lib.favorites.map((id) => getStory(id)).filter((s): s is NonNullable<typeof s> => !!s && isPlayable(s.release));
          return favs.length ? (
            <>
              <SectionHeader title="Our favorites" />
              <Shelf items={favs} />
            </>
          ) : null;
        })()}

        {listen.length ? (
          <>
            <SectionHeader title="Listen now" action="See all" onAction={() => router.push('/stories')} />
            <Shelf items={listen} />
          </>
        ) : null}

        {readAloud.length ? (
          <>
            <SectionHeader title="Read aloud together" action="See all" onAction={() => router.push('/stories')} />
            <Shelf items={readAloud} width={140} />
          </>
        ) : null}

        <SectionHeader title="Our family's blocks" />
        <View style={{ paddingHorizontal: 20 }}>
          <StreakBlocks days={lib.days} today={localDay()} width={Math.min(width, 720) - 40} />
        </View>
      </ScrollView>
      {/* The clock, battery and camera keep a plain strip of page colour; nothing scrolls under them. */}
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: insets.top, backgroundColor: c.bg }} />
      {/* ...and the picture fades up into that strip instead of meeting it at a hard line. */}
      <LinearGradient pointerEvents="none" colors={[c.bg, c.bg + 'C0', c.bg + '00']} locations={[0, 0.35, 1]} style={{ position: 'absolute', left: 0, right: 0, top: insets.top, height: 70 }} />
      <View style={{ position: 'absolute', top: insets.top + 12, right: 16 }}><HomeMenuButton /></View>
    </Screen>
  );
}
