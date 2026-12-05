import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { activeSeasonalSets, getSong, getStory, isPlayable, stories } from '@/content/registry';
import { useSharedRecord } from '@/state/sharedRecord';
import { StoryRow } from '@/ui/StoryRow';
import { H, P, Screen, useTheme } from '@/ui/theme';

/**
 * Tonight: only what a family can share right now. Locked stories appear as one quiet line,
 * never as price tags. Pick a story → listen or read → sing → talk and pray.
 */
export default function Tonight() {
  const { c, isNight, toggle } = useTheme();
  const { entries } = useSharedRecord();
  const available = stories.filter((s) => isPlayable(s.release));

  // A gentle suggestion: favour stories with narration audio that the family hasn't shared this week.
  const pick = useMemo(() => {
    const weekAgo = Date.now() - 7 * 86_400_000;
    const recent = new Set(entries.filter((e) => new Date(e.at).getTime() > weekAgo).map((e) => e.itemId));
    const fresh = available.filter((s) => !recent.has(s.id));
    const pool = fresh.filter((s) => s.narration).length ? fresh.filter((s) => s.narration) : fresh.length ? fresh : available;
    return pool[new Date().getDate() % Math.max(pool.length, 1)];
  }, [available.length, entries.length]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Pressable onPress={toggle} style={{ alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ color: c.dim, fontSize: 16 }}>{isNight ? '☀️ Day mode' : '🌙 Night mode'}</Text>
        </Pressable>
        <H size={28}>Tonight's story</H>
        <P dim>Pick a story, then listen or read it together, sing its song, and talk about it.</P>
        {pick ? <StoryRow story={pick} note="Suggested for tonight" /> : null}

        {activeSeasonalSets().map(({ set, stories: list }) => {
          const ready = list.filter((s) => isPlayable(s.release));
          const waiting = list.length - ready.length;
          return (
            <React.Fragment key={set.id}>
              <H>{set.title}</H>
              <P dim>{set.blurb}</P>
              {ready.map((s) => <StoryRow key={s.id} story={s} />)}
              {waiting > 0 ? (
                <P dim>{ready.length ? `${waiting} more ${set.title} stories are on the way.` : `These stories are on the way and will appear here when they're ready.`}</P>
              ) : null}
            </React.Fragment>
          );
        })}

        <H>Choose another</H>
        {available.filter((s) => s.id !== pick?.id).map((s) => <StoryRow key={s.id} story={s} />)}

        <H>Stories we've shared</H>
        {entries.length === 0 ? (
          <P dim>Your family's story tree grows here as you share stories and songs.</P>
        ) : (
          entries.slice(0, 30).map((e) => {
            const title = e.kind === 'story' ? getStory(e.itemId)?.title : getSong(e.itemId)?.title;
            return <P key={e.at + e.itemId} dim>🌱 {title} · {e.how} · {new Date(e.at).toLocaleDateString()}</P>;
          })
        )}
      </ScrollView>
    </Screen>
  );
}
