import { router } from 'expo-router';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { picturesFor, releaseLabel } from '@/content/registry';
import type { Story } from '@/content/types';
import { Badge, Card, useTheme } from './theme';

export function StoryRow({ story, note }: { story: Story; note?: string }) {
  const { c } = useTheme();
  const thumb = picturesFor(story.id)[0];
  const label = releaseLabel(story.release);
  return (
    <Card onPress={() => router.push(`/story/${story.id}`)}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {thumb ? <Image source={thumb} style={{ width: 72, height: 72, borderRadius: 12, marginRight: 12 }} /> : <Text style={{ fontSize: 40, width: 72, textAlign: 'center', marginRight: 12 }}>📖</Text>}
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>{story.title}</Text>
          <Text style={{ color: c.dim, fontSize: 14 }}>{note ?? story.passage}</Text>
          {label ? <Badge text={label} /> : null}
        </View>
      </View>
    </Card>
  );
}
