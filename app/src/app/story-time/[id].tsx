import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { LyricsSection } from '@/audio/Lyrics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PicturePlayer } from '@/audio/PicturePlayer';
import { getBook, getStory, isPlayable, narrationPictures, picturesFor, songsForStory } from '@/content/registry';
import { sampleLimit } from '@/content/types';
import { useKidMode } from '@/state/kidMode';
import { useSharedRecord } from '@/state/sharedRecord';
import { ParentGuide } from '@/ui/ParentGuide';
import { Body, Button, F, P, R, Screen, Small, useTheme } from '@/ui/theme';
import { isEvening } from '@/ui/time';
import { useReleases } from '@/state/admin';

type Step = 'story' | 'song' | 'talk' | 'end';
const evening = isEvening();
const LABEL: Record<Step, string> = { story: 'Story', song: 'Song', talk: 'Talk & pray', end: evening ? 'Goodnight' : 'Amen' };
const NEXT_IN = 8; // seconds before the routine moves on by itself after a recording ends

/**
 * Story time: the story, its song, talk and pray, then a closing screen (Amen by day, Goodnight in
 * the evening). Each step moves on by itself when its recording ends (with a few seconds to stay),
 * so a busy parent only has to start it. Works any time of day.
 * /story-time/<storyId>
 */
export default function StoryTime() {
  useReleases();
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = getStory(id);
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const kid = useKidMode();
  const { record } = useSharedRecord();
  const song = story ? songsForStory(story).find((g) => isPlayable(g.release) && (g.audio || g.lyrics)) : undefined;
  const steps: Step[] = ['story', ...(song ? (['song'] as Step[]) : []), ...(kid.enabled ? [] : (['talk'] as Step[])), 'end'];
  const [step, setStep] = useState<Step>('story');
  const [pos, setPos] = useState({ t: 0, d: 0 });
  const { width } = useWindowDimensions();
  const [countdown, setCountdown] = useState<number | null>(null);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = (next: Step) => { setCountdown(null); setStep(next); };
  const nextStep = steps[steps.indexOf(step) + 1];
  useEffect(() => {
    if (tick.current) clearInterval(tick.current);
    if (countdown === null) return;
    if (countdown <= 0) { if (nextStep) go(nextStep); return; }
    tick.current = setInterval(() => setCountdown((n) => (n === null ? null : n - 1)), 1000);
    return () => { if (tick.current) clearInterval(tick.current); };
  }, [countdown]);

  if (!story || !isPlayable(story.release)) return <Screen style={{ padding: 16 }}><P>This story is on its way.</P></Screen>;
  const bookIndex = story.bookId ? getBook(story.bookId)?.storyIds.indexOf(story.id) ?? -1 : -1;
  const pictures = picturesFor(story.id);
  const told = narrationPictures(story.id);

  if (step === 'end') {
    return (
      <View style={{ flex: 1, backgroundColor: evening ? '#07091C' : '#1D2A5C', alignItems: 'center', justifyContent: 'center', padding: 28 }}>
        <Stack.Screen options={{ headerShown: false }} />
        <Ionicons name={evening ? 'moon' : 'sunny'} size={72} color="#F4C25B" />
        <Text style={{ color: '#F6EFE2', fontFamily: F.black, fontSize: 36, marginTop: 18, textAlign: 'center' }}>{evening ? 'Goodnight' : 'Amen!'}</Text>
        {story.memoryLine ? (
          <Text style={{ color: '#D9D3F0', fontFamily: F.heavy, fontSize: 20, lineHeight: 28, marginTop: 14, textAlign: 'center', maxWidth: 460 }}>“{story.memoryLine}”</Text>
        ) : null}
        <Text style={{ color: '#9C9BBE', fontFamily: F.semibold, fontSize: 16, marginTop: 14, textAlign: 'center' }}>{evening ? 'Sleep well. God is with you tonight.' : 'Go and live it today. God is with you.'}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Done" onPress={() => router.back()}
          style={{ position: 'absolute', bottom: insets.bottom + 36, paddingVertical: 12, paddingHorizontal: 28, borderRadius: R.pill, borderWidth: 1, borderColor: '#2E3160' }}>
          <Text style={{ color: '#9C9BBE', fontFamily: F.bold, fontSize: 16 }}>Done</Text>
        </Pressable>
      </View>
    );
  }

  const NextUp = ({ label }: { label: string }) => (
    <View style={{ marginTop: 22, backgroundColor: c.card, borderRadius: R.xl, borderWidth: 1, borderColor: countdown !== null ? c.accent : c.border, padding: 16 }}>
      {countdown !== null ? (
        <Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 15, marginBottom: 10 }}>Next in {countdown}…</Text>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1 }}><Button kind={countdown !== null ? 'primary' : 'soft'} icon="arrow-forward" label={label} onPress={() => nextStep && go(nextStep)} /></View>
        {countdown !== null ? (
          <Pressable accessibilityRole="button" onPress={() => setCountdown(null)} style={{ padding: 10 }}>
            <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15 }}>Stay here</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
  const nextLabel = nextStep ? `Next: ${LABEL[nextStep].toLowerCase()}` : 'Done';

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 88, paddingBottom: 48, maxWidth: 640, width: '100%', alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 18 }} accessibilityLabel={`Story time, step ${steps.indexOf(step) + 1} of ${steps.length}: ${LABEL[step]}`}>
          {steps.map((s, i) => {
            const here = s === step, done = i < steps.indexOf(step);
            return (
              <View key={s} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: R.pill, backgroundColor: here ? c.accent : c.card, borderWidth: 1, borderColor: here ? c.accent : c.border }}>
                {done ? <Ionicons name="checkmark" size={14} color={c.accent} style={{ marginRight: 4 }} /> : null}
                <Text style={{ color: here ? c.accentText : done ? c.text : c.dim, fontFamily: F.heavy, fontSize: 13 }}>{LABEL[s]}</Text>
              </View>
            );
          })}
        </View>

        {step === 'story' ? (
          <>
            <PicturePlayer
              key="story"
              edge
              autoPlay
              source={story.narration ?? null}
              pictures={story.narration ? told.pictures : pictures}
              pageAt={story.narration ? told.pageAt : undefined}
              story={story}
              sampleSeconds={sampleLimit(story.release)}
              title={story.title}
              subtitle={story.passage ?? undefined}
              missingAudioNote="No recording yet: read it aloud together, then tap Next."
              onStart={() => record({ itemId: story.id, kind: 'story', how: 'listened' })}
              onFinish={() => setCountdown(NEXT_IN)}
            />
            {!story.narration && story.bookId && bookIndex >= 0 ? (
              <View style={{ marginTop: 16 }}><Button icon="book" label="Read it from the book" onPress={() => router.push(`/reader/${story.bookId}?story=${bookIndex}`)} /></View>
            ) : null}
            <NextUp label={nextLabel} />
          </>
        ) : null}

        {step === 'song' && song ? (
          <>
            <PicturePlayer
              key="song"
              edge
              autoPlay
              source={song.audio ?? null}
              pictures={pictures}
              story={story}
              sampleSeconds={sampleLimit(song.release)}
              title={song.title}
              subtitle={`Song for ${story.title}`}
              missingAudioNote="No recording yet: sing it together from the words."
              onStart={() => record({ itemId: song.id, kind: 'song', how: 'sang' })}
              onFinish={() => setCountdown(NEXT_IN)}
              onProgress={(t, d) => setPos({ t, d })}
            />
            <NextUp label={nextLabel} />
            {song.lyrics?.length ? <LyricsSection lyrics={song.lyrics} width={Math.min(width, 640) - 40} current={pos.t} duration={pos.d} follow={!!song.audio && pos.d > 0} /> : null}
          </>
        ) : null}

        {step === 'talk' ? (
          <>
            {story.guide || story.memoryLine ? <ParentGuide story={story} /> : (
              <View style={{ backgroundColor: c.card, borderColor: c.border, borderWidth: 1, borderRadius: R.xl, padding: 20 }}>
                <Body>Talk about the story together: what happened, and who you'd like to be like. Then pray in your own words.</Body>
              </View>
            )}
            <Small style={{ marginTop: 14, textAlign: 'center' }}>Take your time. Tap below when you're ready.</Small>
            <NextUp label={LABEL.end} />
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
