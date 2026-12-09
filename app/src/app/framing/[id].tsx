import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, PanResponder, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { getStory, storyFramedImage, stories } from '@/content/registry';
import { storyCoversFull } from '@/content/generated/covers';
import { useAdmin } from '@/state/admin';
import { useFraming } from '@/state/framing';
import { Cover, FramedPicture } from '@/ui/cards';
import { Body, Button, Display, F, R, Screen, Small, Tap, useTheme } from '@/ui/theme';

/** Frame shape used on Home and the story page (width : height). */
const FRAME = 0.64;
/** Inside that frame, the band that shows well (from the top, as a share of the frame's height);
 *  the fades only touch its edges, and a little more of the picture still shows above and below. */
const CLEAR_TOP = 0.08, CLEAR_BOTTOM = 0.84;

/**
 * Admin: drag a story's picture up or down until what matters (faces, hands, the action) sits
 * in the clear band. Saved for every family; no app update needed.
 */
export default function Framing() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = getStory(id);
  const { c } = useTheme();
  const admin = useAdmin();
  const fr = useFraming();
  const { width } = useWindowDimensions();
  const W = Math.min(width - 40, 640);
  const H = Math.round(W * FRAME);
  const pic = story ? storyFramedImage(story) : undefined;
  const saved = story ? fr.focusFor(story.slug) : 0;
  const [y, setY] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  useEffect(() => { setY(saved); }, [story?.slug]);

  // How far the picture can travel inside the frame, in screen points.
  const travel = pic ? Math.max(1, (pic.h * (W / pic.w)) - H) : 1;
  const yRef = useRef(y); yRef.current = y;
  const start = useRef(0);
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { start.current = yRef.current; setMsg(null); setDragging(true); },
    onPanResponderRelease: () => setDragging(false),
    onPanResponderTerminate: () => setDragging(false),
    // Dragging the picture down shows more of its top, so the framing value goes down.
    onPanResponderMove: (_, g) => setY(Math.min(1, Math.max(0, start.current - g.dy / travelRef.current))),
  })).current;
  const travelRef = useRef(travel); travelRef.current = travel;

  if (!admin.isAdmin || !story) {
    return <Screen style={{ padding: 24, paddingTop: 110 }}><Stack.Screen options={{ title: '' }} /><Display>Admins only</Display></Screen>;
  }
  const nudge = (d: number) => { setMsg(null); setY((v) => Math.min(1, Math.max(0, Math.round((v + d) * 100) / 100))); };
  const save = async () => { setBusy(true); const e = await fr.setFraming(story.slug, y); setBusy(false); setMsg(e ?? 'Saved. Families see it within a few minutes.'); };
  const reset = async () => { setBusy(true); const e = await fr.resetFraming(story.slug); setBusy(false); setY(storyCoversFull[story.slug]?.y ?? 0); setMsg(e ?? 'Back to the default framing.'); };
  const changed = Math.abs(y - saved) > 0.001;
  const i = stories.findIndex((s) => s.id === story.id);
  const next = stories.slice(i + 1).find((s) => storyFramedImage(s));

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView scrollEnabled={!dragging} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 96, paddingBottom: 60, maxWidth: 680, width: '100%', alignSelf: 'center' }}>
        <Text style={{ color: c.accent, fontFamily: F.black, fontSize: 13, letterSpacing: 1.2 }}>PICTURE FRAMING</Text>
        <Display>{story.title}</Display>
        {!pic ? (
          <Body style={{ marginTop: 12 }}>This story's picture comes from its video scenes, which are already the frame's shape, so there's nothing to move.</Body>
        ) : (
          <>
            <Small style={{ marginTop: 8 }}>Drag the picture up or down so its main part sits inside the box. That's the part people see clearly on Home and the story page.</Small>

            {/* The frame as the app shows it, with the fades drawn in. */}
            <View {...pan.panHandlers} style={{ width: W, height: H, marginTop: 16, borderRadius: R.md, overflow: 'hidden', backgroundColor: c.card }}>
              <FramedPicture slug={story.slug} {...pic} focus={y} />
              <LinearGradient pointerEvents="none" colors={[c.bg, c.bg + '00']} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: H * CLEAR_TOP }} />
              <LinearGradient pointerEvents="none" colors={[c.bg + '00', c.bg]} style={{ position: 'absolute', left: 0, right: 0, top: H * CLEAR_BOTTOM, bottom: 0 }} />
              <View pointerEvents="none" style={{ position: 'absolute', left: 8, right: 8, top: H * CLEAR_TOP, height: H * (CLEAR_BOTTOM - CLEAR_TOP), borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,248,236,0.9)', borderRadius: 10 }} />
              <View pointerEvents="none" style={{ position: 'absolute', right: 10, bottom: 10, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(8,10,30,0.6)', borderRadius: R.pill, paddingHorizontal: 10, paddingVertical: 5 }}>
                <Ionicons name="swap-vertical" size={14} color="#FFF8EC" />
                <Text style={{ color: '#FFF8EC', fontFamily: F.heavy, fontSize: 12, marginLeft: 4 }}>Drag</Text>
              </View>
            </View>

            {/* Fine steps, and where it sits now. */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14, gap: 10 }}>
              <View style={{ flex: 1 }}><Tap label="Show more of the top" onPress={() => nudge(-0.02)} style={{ height: 46, borderRadius: R.pill, backgroundColor: c.card, borderWidth: 1, borderColor: c.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="arrow-up" size={18} color={c.text} /><Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 15, marginLeft: 6 }}>More top</Text>
              </Tap></View>
              <View style={{ flex: 1 }}><Tap label="Show more of the bottom" onPress={() => nudge(0.02)} style={{ height: 46, borderRadius: R.pill, backgroundColor: c.card, borderWidth: 1, borderColor: c.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="arrow-down" size={18} color={c.text} /><Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 15, marginLeft: 6 }}>More bottom</Text>
              </Tap></View>
            </View>
            <Small style={{ marginTop: 8, textAlign: 'center' }}>{Math.round(y * 100)}% down the picture{fr.framing[story.slug] !== undefined ? ' · set here' : ' · default'}</Small>

            <View style={{ marginTop: 16 }}>
              <Button kind="primary" icon="checkmark" label={busy ? 'Saving…' : 'Save framing'} disabled={busy || !changed} onPress={save} />
            </View>
            {msg ? <Body style={{ marginTop: 10, textAlign: 'center' }}>{msg}</Body> : null}
            {busy ? <ActivityIndicator style={{ marginTop: 8 }} /> : null}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 }}>
              <Tap label="Back to default" onPress={reset} style={{ paddingVertical: 10 }}>
                <Text style={{ color: c.dim, fontFamily: F.heavy, fontSize: 15 }}>Back to default</Text>
              </Tap>
              {next ? (
                <Tap label={`Next: ${next.title}`} onPress={() => router.replace(`/framing/${next.id}`)} style={{ paddingVertical: 10, flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 15, marginRight: 4 }}>Next story</Text>
                  <Ionicons name="arrow-forward" size={16} color={c.accent} />
                </Tap>
              ) : null}
            </View>

            {/* The same picture as a shelf card, which is taller and narrower. */}
            <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 16, marginTop: 26 }}>As a card</Text>
            <View style={{ marginTop: 10, width: 150 }}>
              <Cover story={story} width={150} height={212} radius={R.lg} focus={y} />
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
