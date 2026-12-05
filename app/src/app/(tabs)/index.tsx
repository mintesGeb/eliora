import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { activeSeasonalSets, getSong, getStory, isPlayable, stories } from '@/content/registry';
import { useSharedRecord } from '@/state/sharedRecord';
import { StoryRow } from '@/ui/StoryRow';
import { H, P, Screen, useTheme } from '@/ui/theme';

/** Tonight: pick tonight's story → choose how to share it (on the story page) → its song can follow. */
export default function Tonight() {
  const { c, isNight, toggle } = useTheme();
  const { entries } = useSharedRecord();
  const available = stories.filter((s) => isPlayable(s.release));
  // A gentle suggestion that changes each day; parents can pick anything below.
  const pick = useMemo(() => available[new Date().getDate() % Math.max(available.length, 1)], [available.length]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Pressable onPress={toggle} style={{ alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ color: c.dim, fontSize: 16 }}>{isNight ? '☀️ Day mode' : '🌙 Night mode'}</Text>
        </Pressable>
        <H size={28}>Tonight's story</H>
        <P dim>Pick a story, then listen, read it yourself, or sing its song together.</P>
        {pick ? <StoryRow story={pick} note="Suggested for tonight" /> : null}

        {activeSeasonalSets().map(({ set, stories: list }) => (
          <React.Fragment key={set.id}>
            <H>{set.title}</H>
            <P dim>{set.blurb}</P>
            {list.map((s) => <StoryRow key={s.id} story={s} />)}
          </React.Fragment>
        ))}

        <H>Choose another</H>
        {available.map((s) => <StoryRow key={s.id} story={s} />)}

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
