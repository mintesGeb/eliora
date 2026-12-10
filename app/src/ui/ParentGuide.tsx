import { useKidMode } from '@/state/kidMode';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import type { Story } from '@/content/types';
import { F, Heading, R, Small, useTheme, type IconName } from './theme';

/**
 * After the story: the family's next five minutes, from the episode's parent guide
 * (../episodes/<slug>/guide.txt). Say it, talk about it, pray, try the activity.
 * Stories without a guide show only their memory line; nothing is invented.
 */
export function ParentGuide({ story }: { story: Story }) {
  const { c } = useTheme();
  const kid = useKidMode();
  const g = story.guide;
  const memory = g?.memoryLine ?? story.memoryLine;
  if (!g && !memory) return null;

  const Step = ({ icon, title, children }: { icon: IconName; title: string; children: React.ReactNode }) => (
    <View style={{ flexDirection: 'row', marginTop: 18 }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
        <Ionicons name={icon} size={20} color={c.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 15, marginBottom: 4 }}>{title}</Text>
        {children}
      </View>
    </View>
  );
  const Line = ({ children, label }: { children: React.ReactNode; label?: string }) => (
    <View style={{ marginBottom: 8 }}>
      {label ? <Small style={{ marginBottom: 2 }}>{label}</Small> : null}
      <Text style={{ color: c.text, fontFamily: F.semibold, fontSize: 17, lineHeight: 25 }}>{children}</Text>
    </View>
  );

  return (
    <View style={{ backgroundColor: c.card, borderColor: c.border, borderWidth: 1, borderRadius: R.xl, padding: 20, marginTop: 24 }}>
      <Heading>After the story</Heading>
      <Small style={{ marginTop: 2 }}>Five quiet minutes together</Small>
      {story.passage && !kid.enabled ? (
        <Step icon="book" title="Read it in the Bible">
          <Pressable accessibilityRole="button" accessibilityLabel={`Read ${story.passage} in the Bible`} onPress={() => router.push(`/bible/${story.id}`)}
            style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 14, borderRadius: R.pill, backgroundColor: c.accentSoft }}>
            <Ionicons name="book-outline" size={16} color={c.accent} />
            <Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 15, marginLeft: 6 }}>{story.passage}</Text>
            <Ionicons name="chevron-forward" size={15} color={c.accent} style={{ marginLeft: 4 }} />
          </Pressable>
        </Step>
      ) : null}
      {memory ? (
        <Step icon="sparkles" title="Say it together">
          <Text style={{ color: c.text, fontFamily: F.black, fontSize: 20, lineHeight: 27 }}>“{memory}”</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Play the memory game" onPress={() => router.push(`/say/${story.id}`)}
            style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', marginTop: 10, paddingVertical: 8, paddingHorizontal: 14, borderRadius: R.pill, backgroundColor: c.accentSoft }}>
            <Ionicons name="game-controller-outline" size={16} color={c.accent} />
            <Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 14, marginLeft: 6 }}>Learn it by heart</Text>
          </Pressable>
        </Step>
      ) : null}
      {g?.questionsYoung || g?.questionsOlder ? (
        <Step icon="chatbubbles" title="Talk about it">
          {g.questionsYoung ? <Line label="Ages 2–3">{g.questionsYoung}</Line> : null}
          {g.questionsOlder ? <Line label="Ages 4–8">{g.questionsOlder}</Line> : null}
        </Step>
      ) : null}
      {g?.prayer ? (
        <Step icon="heart" title="Pray together">
          <Line>{g.prayer}</Line>
        </Step>
      ) : null}
      {g?.activity ? (
        <Step icon="walk" title="Get moving (5 minutes)">
          <Line>{g.activity}</Line>
        </Step>
      ) : null}
      {g?.parentNote ? (
        <Step icon="information-circle" title="For grown-ups">
          <Line>{g.parentNote}</Line>
        </Step>
      ) : null}
    </View>
  );
}
