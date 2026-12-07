import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { isPlayable } from '@/content/registry';
import type { SeasonalSet } from '@/content/seasons';
import type { Story } from '@/content/types';
import { Cover } from './cards';
import { F, R, Tap, useTheme } from './theme';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** "Dec 10" or "Dec 24-25" -> { month: 'DEC', day: '24', passed }. Anything else -> null. */
function calendarDate(text?: string, today = new Date()) {
  const m = text?.match(/^([A-Za-z]{3})[a-z]*\s+(\d{1,2})/);
  if (!m) return null;
  const mi = MONTHS.indexOf(m[1].toUpperCase());
  if (mi < 0) return null;
  let year = today.getFullYear();
  // A season that wraps the year: a January date seen in December is next year's.
  if (mi < 6 && today.getMonth() >= 9) year += 1;
  const end = new Date(year, mi, Number(m[2]), 23, 59);
  return { month: MONTHS[mi], day: m[2], passed: end.getTime() < today.getTime() };
}

/**
 * A seasonal set as a calendar strip: every story's picture, in order, with the day it opens.
 * Stories still to come are shown dimmed with their date; ready ones are bright and play.
 */
export function SeasonStrip({ set, stories }: { set: SeasonalSet; stories: Story[] }) {
  const { c } = useTheme();
  const ready = stories.filter((s) => isPlayable(s.release)).length;
  const W = 150, H = 212;
  return (
    <View style={{ marginTop: 30 }}>
      <View style={{ paddingHorizontal: 20, marginBottom: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="sparkles" size={14} color="#D99A2B" />
          <Text style={{ color: '#D99A2B', fontFamily: F.black, fontSize: 12, letterSpacing: 1.2, marginLeft: 6 }}>
            {ready ? `${ready} OF ${stories.length} OPEN` : `${stories.length} STORIES ON THE WAY`}
          </Text>
        </View>
        <Text style={{ color: c.text, fontFamily: F.black, fontSize: 24, lineHeight: 29, marginTop: 4 }}>{set.title}</Text>
        <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 15, lineHeight: 21, marginTop: 2 }}>{set.blurb}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
        {stories.map((s) => {
          const open = isPlayable(s.release);
          const r = s.release.state === 'comingSoon' ? s.release : null;
          const date = calendarDate(r?.releaseDate);
          return (
            <Tap key={s.id} onPress={() => router.push(`/story/${s.id}`)} label={open ? s.title : `${s.title}, coming ${r?.releaseDate ?? 'soon'}`} style={{ width: W }}>
              <Cover story={s} width={W} height={H} radius={R.lg}>
                <LinearGradient
                  colors={open ? ['rgba(8,10,30,0)', 'rgba(8,10,30,0.75)'] : ['rgba(8,10,30,0.35)', 'rgba(8,10,30,0.88)']}
                  locations={[0.35, 1]}
                  style={{ flex: 1, padding: 10, justifyContent: 'space-between' }}
                >
                  {open ? (
                    <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', backgroundColor: '#F4C25B', borderRadius: R.pill, paddingHorizontal: 9, paddingVertical: 5 }}>
                      <Ionicons name="play" size={11} color="#2A1A00" />
                      <Text style={{ color: '#2A1A00', fontFamily: F.black, fontSize: 11, marginLeft: 4 }}>OPEN</Text>
                    </View>
                  ) : date && !date.passed ? (
                    <View style={{ alignSelf: 'flex-start', width: 46, borderRadius: 10, overflow: 'hidden', backgroundColor: '#FFF8EC' }}>
                      <Text style={{ backgroundColor: '#C8402F', color: '#FFF8EC', fontFamily: F.black, fontSize: 10, letterSpacing: 1, textAlign: 'center', paddingVertical: 2 }}>{date.month}</Text>
                      <Text style={{ color: '#1A1530', fontFamily: F.black, fontSize: 20, lineHeight: 24, textAlign: 'center', paddingBottom: 2 }}>{date.day}</Text>
                    </View>
                  ) : (
                    <View style={{ alignSelf: 'flex-start', backgroundColor: 'rgba(255,248,236,0.92)', borderRadius: R.pill, paddingHorizontal: 9, paddingVertical: 5 }}>
                      <Text style={{ color: '#1A1530', fontFamily: F.black, fontSize: 11 }}>{r?.releaseDate && !date ? r.releaseDate.toUpperCase() : 'ANY DAY NOW'}</Text>
                    </View>
                  )}
                  <Text numberOfLines={3} style={{ color: '#FFF8EC', fontFamily: F.black, fontSize: 16, lineHeight: 19 }}>{s.title}</Text>
                </LinearGradient>
              </Cover>
            </Tap>
          );
        })}
      </ScrollView>
    </View>
  );
}
