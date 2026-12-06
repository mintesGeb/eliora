import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { activeSeasonalSets, getSong, getStory, isPlayable, songsForStory, stories } from '@/content/registry';
import { useLibrary } from '@/state/library';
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
        <ScreenTitle
          title={greeting()}
          sub={isEvening() ? 'What story will you share tonight?' : 'What story will you share today?'}
          right={
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Tap onPress={() => router.push('/kid-settings')} label="Kid mode" style={{ height: 46, minWidth: 46, paddingHorizontal: width < 520 ? 0 : 14, borderRadius: 23, backgroundColor: c.card, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border }}>
                <Icon name="happy-outline" size={21} />
                {width < 520 ? null : <Text style={{ color: c.text, fontFamily: F.bold, fontSize: 14, marginLeft: 6 }}>Kid mode</Text>}
              </Tap>
              <Tap onPress={() => router.push('/account')} label="Account" style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border }}>
                <Icon name="person-outline" size={21} />
              </Tap>
              <Tap onPress={toggle} label={isNight ? 'Switch to day mode' : 'Switch to night mode'} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border }}>
                <Icon name={isNight ? 'sunny-outline' : 'moon-outline'} size={22} />
              </Tap>
            </View>
          }
        />

        {pick ? (
          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <HeroCard story={pick} label={isEvening() ? "Tonight's story" : "Today's story"} width={W - 40}>
              <HeroPill primary icon="sparkles" label="Story time" onPress={() => router.push(`/story-time/${pick.id}`)} />
              {pick.narration ? (
                <HeroPill icon="play" label="Listen" onPress={() => router.push(`/listen/${pick.id}`)} />
              ) : (
                <HeroPill icon="book" label="Read" onPress={() => router.push(`/read/${pick.id}`)} />
              )}
            </HeroCard>
          </View>
        ) : null}

        {activeSeasonalSets().map(({ set, stories: list }) => {
          const ready = list.filter((s) => isPlayable(s.release));
          const waiting = list.length - ready.length;
          return (
            <View key={set.id}>
              <SectionHeader title={set.title} sub={set.blurb} />
              {ready.length ? <Shelf items={ready} /> : null}
              {waiting > 0 ? (
                <View style={{ paddingHorizontal: 20, marginTop: ready.length ? 12 : 0 }}>
                  <LinearGradient colors={['#B8862E', '#4A2E0B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: R.lg, padding: 18, flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,248,236,0.18)', alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                      <Ionicons name="star" size={24} color="#FFF8EC" />
                    </View>
                    <Text style={{ flex: 1, color: '#FFF8EC', fontFamily: F.bold, fontSize: 15, lineHeight: 21 }}>
                      {ready.length ? `${waiting} more ${set.title} stories are on the way.` : `${waiting} stories are on the way. They'll appear here as each one is ready.`}
                    </Text>
                  </LinearGradient>
                </View>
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
              <SectionHeader title="Keep listening" sub="Pick up where you stopped" />
              <Shelf items={going} />
            </>
          ) : null;
        })()}

        {(() => {
          const favs = lib.favorites.map((id) => getStory(id)).filter((s): s is NonNullable<typeof s> => !!s && isPlayable(s.release));
          return favs.length ? (
            <>
              <SectionHeader title="Our favorites" sub="The ones your family loves" />
              <Shelf items={favs} />
            </>
          ) : null;
        })()}

        {listen.length ? (
          <>
            <SectionHeader title="Listen now" sub="Narration with pictures" action="See all" onAction={() => router.push('/stories')} />
            <Shelf items={listen} />
          </>
        ) : null}

        {readAloud.length ? (
          <>
            <SectionHeader title="Read aloud together" sub="You tell it, they imagine it" action="See all" onAction={() => router.push('/stories')} />
            <Shelf items={readAloud} width={140} />
          </>
        ) : null}

        <SectionHeader title="Our story tree" />
        <View style={{ paddingHorizontal: 20 }}>
          <Panel>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                <Ionicons name="leaf" size={26} color={c.accent} />
              </View>
              <View style={{ flex: 1 }}>
                {entries.length ? (
                  <Body>{sharedStories} {sharedStories === 1 ? 'story' : 'stories'} and {sharedSongs} {sharedSongs === 1 ? 'song' : 'songs'} shared together</Body>
                ) : (
                  <Body>Your family's story tree grows here as you share stories and songs.</Body>
                )}
              </View>
            </View>
            {entries.slice(0, 6).map((e) => {
              const title = e.kind === 'story' ? getStory(e.itemId)?.title : getSong(e.itemId)?.title;
              return (
                <View key={e.at + e.itemId} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
                  <Ionicons name={e.kind === 'song' ? 'musical-note' : 'book'} size={16} color={c.faint} style={{ marginRight: 10 }} />
                  <Small style={{ flex: 1 }}>{title} · {e.how}</Small>
                  <Small>{new Date(e.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</Small>
                </View>
              );
            })}
          </Panel>
        </View>
      </ScrollView>
    </Screen>
  );
}
