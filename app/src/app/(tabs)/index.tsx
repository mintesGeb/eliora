import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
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

const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

/**
 * Tonight: one clear suggestion, then what the family can share right now.
 * Locked stories appear as one quiet note, never as price tags.
 */
export default function Home() {
  useReleases();
  const { c, isNight, toggle } = useTheme();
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
    <Screen top>
      <ScrollView contentContainerStyle={{ paddingBottom: 40, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 }}>
          <Image source={require('../../../assets/icon.png')} style={{ width: 34, height: 34, borderRadius: 9 }} accessibilityLabel="Eliora" />
          <Text style={{ flex: 1, color: c.text, fontFamily: F.black, fontSize: 22, marginLeft: 10 }}>Eliora</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Tap onPress={() => router.push('/kid-settings')} label="Kid mode" style={{ height: 44, minWidth: 44, paddingHorizontal: width < 520 ? 0 : 14, borderRadius: 22, backgroundColor: c.card, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border }}>
              <Icon name="happy-outline" size={21} />
              {width < 520 ? null : <Text style={{ color: c.text, fontFamily: F.bold, fontSize: 14, marginLeft: 6 }}>Kid mode</Text>}
            </Tap>
            <Tap onPress={() => router.push('/account')} label="Account" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border }}>
              <Icon name="person-outline" size={21} />
            </Tap>
            <Tap onPress={toggle} label={isNight ? 'Switch to day mode' : 'Switch to night mode'} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border }}>
              <Icon name={isNight ? 'sunny-outline' : 'moon-outline'} size={22} />
            </Tap>
          </View>
        </View>

        {pick ? (
          <HeroCard edge story={pick} label={isEvening() ? "Tonight's story" : "Today's story"} width={Math.min(width, 720)}>
            <HeroPill primary icon="play" label="Story time" onPress={() => router.push(`/story-time/${pick.id}`)} />
          </HeroCard>
        ) : null}

        {activeSeasonalSets().map(({ set, stories: list }) => {
          const ready = list.filter((s) => isPlayable(s.release));
          const waiting = list.length - ready.length;
          return (
            <View key={set.id}>
              <SectionHeader title={set.title} />
              {ready.length ? <Shelf items={ready} /> : null}
              {waiting > 0 ? (
                <Text style={{ paddingHorizontal: 20, marginTop: ready.length ? 10 : 0, color: c.dim, fontFamily: F.bold, fontSize: 15 }}>
                  {ready.length ? `${waiting} more coming soon` : 'Coming soon'}
                </Text>
              ) : null}
            </View>
          );
        })}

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
    </Screen>
  );
}
