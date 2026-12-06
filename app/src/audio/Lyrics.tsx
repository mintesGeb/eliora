import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLibrary } from '@/state/library';
import { F, R, useTheme } from '@/ui/theme';

type Line = { kind: 'label' | 'line'; text: string; n: number };

/** "[Verse 1]\nLine\nLine" sections → labels and sung lines, numbered for following along. */
export function parseLyrics(sections: string[]): Line[] {
  const out: Line[] = [];
  let n = 0;
  for (const sec of sections) {
    for (const raw of sec.split('\n')) {
      const t = raw.trim();
      if (!t) continue;
      const m = t.match(/^\[(.+)\]$/);
      if (m) out.push({ kind: 'label', text: m[1], n: -1 });
      else out.push({ kind: 'line', text: t, n: n++ });
    }
  }
  return out;
}

/**
 * Which line is being sung. Suno gives no timings, so the sung part of the song (after a short
 * intro, before a short outro) is shared between the lines by their length. An estimate, good
 * enough to sing along.
 */
function estimateLine(lines: Line[], t: number, d: number): number {
  const sung = lines.filter((l) => l.kind === 'line');
  if (!sung.length || !d) return -1;
  const start = Math.min(8, d * 0.06), end = d - Math.min(6, d * 0.04);
  if (t < start) return -1;
  const weights = sung.map((l) => 6 + l.text.length);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const pos = ((Math.min(t, end) - start) / Math.max(1, end - start)) * total;
  for (let i = 0; i < sung.length; i++) { acc += weights[i]; if (pos < acc) return i; }
  return sung.length - 1;
}

/** The song's words in large type, following along while it plays; free to scroll. */
export function LyricsView({ lyrics, width, height, current, duration, follow }: {
  lyrics: string[]; width: number; height: number; current: number; duration: number; follow: boolean;
}) {
  const { c } = useTheme();
  const lines = useMemo(() => parseLyrics(lyrics), [lyrics]);
  const at = follow ? estimateLine(lines, current, duration) : -1;
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const ys = useRef<Record<number, number>>({});
  const [userUntil, setUserUntil] = useState(0);

  useEffect(() => {
    if (at < 0 || Date.now() < userUntil) return;
    const y = ys.current[at];
    if (y !== undefined) scroll.current?.scrollTo({ y: Math.max(0, y - height * 0.35), animated: true });
  }, [at]);

  return (
    <View style={{ width, height, borderRadius: R.xl, backgroundColor: c.card, borderWidth: 1, borderColor: c.border, overflow: 'hidden' }}>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 20, paddingBottom: height * 0.5 }}
        onScrollBeginDrag={() => setUserUntil(Date.now() + 6000)} showsVerticalScrollIndicator={false}>
        {lines.map((l, i) => l.kind === 'label' ? (
          <Text key={i} style={{ color: c.accent, fontFamily: F.black, fontSize: 12, letterSpacing: 1.2, marginTop: i ? 18 : 0, marginBottom: 4 }}>{l.text.toUpperCase()}</Text>
        ) : (
          <Text key={i} onLayout={(e) => { ys.current[l.n] = e.nativeEvent.layout.y; }}
            style={{ color: l.n === at ? c.text : at >= 0 ? c.dim : c.text, fontFamily: l.n === at ? F.black : F.bold, fontSize: l.n === at ? 22 : 19, lineHeight: 29 }}>
            {l.text}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
}

/**
 * "Show lyrics" button with the words underneath when open: the line being sung highlighted and
 * followed. The open/closed choice is remembered.
 */
export function LyricsSection({ lyrics, width, current, duration, follow }: { lyrics: string[]; width: number; current: number; duration: number; follow: boolean }) {
  const { c } = useTheme();
  const lib = useLibrary();
  const open = lib.showLyrics;
  return (
    <View style={{ marginTop: 16, alignSelf: 'stretch' }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => lib.setShowLyrics(!open)}
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 52, borderRadius: R.pill, borderWidth: 1, borderColor: open ? c.accent : c.border, backgroundColor: open ? c.accentSoft : c.card }}>
        <Ionicons name="text" size={18} color={open ? c.accent : c.text} />
        <Text style={{ color: open ? c.accent : c.text, fontFamily: F.heavy, fontSize: 16, marginLeft: 8 }}>{open ? 'Hide lyrics' : 'Show lyrics'}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={open ? c.accent : c.dim} style={{ marginLeft: 6 }} />
      </Pressable>
      {open ? <View style={{ marginTop: 12 }}><LyricsView lyrics={lyrics} width={width} height={380} current={current} duration={duration} follow={follow} /></View> : null}
    </View>
  );
}
