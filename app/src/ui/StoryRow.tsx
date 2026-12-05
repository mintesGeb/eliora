import { router } from 'expo-router';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { PLACEHOLDER_THUMB, picturesFor, releaseLabel } from '@/content/registry';
import type { Story } from '@/content/types';
import { Badge, Card, useTheme } from './theme';

export function StoryRow({ story, note, title }: { story: Story; note?: string; title?: string }) {
  const { c } = useTheme();
  const thumb = picturesFor(story.id)[0] ?? PLACEHOLDER_THUMB;
  const label = releaseLabel(story.release);
  return (
    <Card onPress={() => router.push(`/story/${story.id}`)}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Image source={thumb} style={{ width: 72, height: 72, borderRadius: 12, marginRight: 12 }} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>{title ?? story.title}</Text>
          <Text style={{ color: c.dim, fontSize: 14 }}>{note ?? story.passage}</Text>
          {label ? <Badge text={label} /> : null}
        </View>
      </View>
    </Card>
  );
}
