import React from 'react';
import { FlatList } from 'react-native';
import { stories } from '@/content/registry';
import { StoryRow } from '@/ui/StoryRow';
import { Screen } from '@/ui/theme';

export default function Stories() {
  return (
    <Screen>
      <FlatList contentContainerStyle={{ padding: 16 }} data={stories} keyExtractor={(s) => s.id} renderItem={({ item }) => <StoryRow story={item} />} />
    </Screen>
  );
}
