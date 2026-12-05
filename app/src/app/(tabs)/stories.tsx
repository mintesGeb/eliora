import React from 'react';
import { SectionList, Text } from 'react-native';
import { isPlayable, stories } from '@/content/registry';
import { StoryRow } from '@/ui/StoryRow';
import { Screen, useTheme } from '@/ui/theme';

/** Ready-to-share stories first; coming-soon stories below, so parents don't scroll past locked ones. */
export default function Stories() {
  const { c } = useTheme();
  const sections = [
    { title: 'Ready tonight', data: stories.filter((s) => isPlayable(s.release)) },
    { title: 'Coming soon', data: stories.filter((s) => !isPlayable(s.release)) },
  ].filter((s) => s.data.length);
  return (
    <Screen>
      <SectionList
        contentContainerStyle={{ padding: 16 }}
        sections={sections}
        keyExtractor={(s) => s.id}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <Text style={{ color: c.text, fontSize: 22, fontWeight: '700', marginTop: 12, marginBottom: 4 }}>
            {section.title} <Text style={{ color: c.dim, fontSize: 16, fontWeight: '400' }}>({section.data.length})</Text>
          </Text>
        )}
        renderItem={({ item }) => <StoryRow story={item} />}
      />
    </Screen>
  );
}
