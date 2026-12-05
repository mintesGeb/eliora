import React from 'react';
import { Text, View } from 'react-native';
import type { Story } from '@/content/types';
import { useTheme } from './theme';

/**
 * After the story: the family's next five minutes, from the episode's parent guide
 * (../episodes/<slug>/guide.txt). Talk about it, pray together, try the activity.
 * Stories without a guide show only their memory line; nothing is invented.
 */
export function ParentGuide({ story }: { story: Story }) {
  const { c } = useTheme();
  const g = story.guide;
  const memory = g?.memoryLine ?? story.memoryLine;
  if (!g && !memory) return null;

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={{ marginTop: 14 }}>
      <Text style={{ color: c.accent, fontSize: 17, fontWeight: '700', marginBottom: 4 }}>{title}</Text>
      {children}
    </View>
  );
  const Body = ({ children, label }: { children: React.ReactNode; label?: string }) => (
    <Text style={{ color: c.text, fontSize: 18, lineHeight: 26, marginBottom: 6 }}>
      {label ? <Text style={{ color: c.dim, fontSize: 15 }}>{label}  </Text> : null}
      {children}
    </Text>
  );

  return (
    <View style={{ backgroundColor: c.card, borderColor: c.border, borderWidth: 1, borderRadius: 18, padding: 16, marginTop: 16 }}>
      <Text style={{ color: c.text, fontSize: 22, fontWeight: '700' }}>After the story</Text>
      {memory ? (
        <Section title="Say it together">
          <Body>“{memory}”</Body>
        </Section>
      ) : null}
      {g?.questionsYoung || g?.questionsOlder ? (
        <Section title="Talk about it">
          {g.questionsYoung ? <Body label="Ages 2–3">{g.questionsYoung}</Body> : null}
          {g.questionsOlder ? <Body label="Ages 4–8">{g.questionsOlder}</Body> : null}
        </Section>
      ) : null}
      {g?.prayer ? (
        <Section title="Pray together">
          <Body>{g.prayer}</Body>
        </Section>
      ) : null}
      {g?.activity ? (
        <Section title="Try this (5 minutes)">
          <Body>{g.activity}</Body>
        </Section>
      ) : null}
      {g?.parentNote ? (
        <Section title="For grown-ups">
          <Body>{g.parentNote}</Body>
        </Section>
      ) : null}
    </View>
  );
}
