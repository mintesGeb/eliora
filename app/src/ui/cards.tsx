import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Image, ScrollView, Text, View, type StyleProp, type ViewStyle, useWindowDimensions } from 'react-native';
import { bookCoverImage, isPlayable, releaseLabel, storyCoverImage, storyForSong, storyFramedImage, storyHeroImage } from '@/content/registry';
import { useFraming } from '@/state/framing';
import type { Book, Song, Story } from '@/content/types';
import { bookArt, storyArt, type Art } from './art';
import { F, R, Tap, useTheme, type IconName } from './theme';

const WHITE = '#FFF8EC';

/** Art box: the story's first picture if it has one, otherwise its book's colour and icon. Never moving. */
export function Cover({ story, art, width, height, radius = R.lg, iconScale = 0.4, children, style, wide, focus, extendUp = 0 }: {
  /** Framing to show instead of the saved one (the framing tool's live preview). */
  focus?: number;
  /**
   * Extra room above the frame (e.g. behind the status bar) where the picture carries on upward,
   * so it can fade into the top of the screen. The framed part stays exactly where it was.
   */
  extendUp?: number;
  story?: Story; art?: Art; wide?: boolean; width: number | `${number}%`; height: number; radius?: number; iconScale?: number; children?: React.ReactNode; style?: StyleProp<ViewStyle>;
}) {
  // Clean Krea art (no printed book text under the badges); the book's title page only as a fallback.
  const framed = story ? storyFramedImage(story) : undefined;
  const pic = story ? (storyHeroImage(story) ?? storyCoverImage(story)) : undefined;
  const a = art ?? (story ? storyArt(story) : bookArt(null));
  const iconSize = Math.round(Math.min(typeof width === 'number' ? width : height, height) * iconScale);
  return (
    <View style={[{ width, height: height + extendUp, borderRadius: radius, overflow: 'hidden' }, style]}>
      {framed && story ? (
        <FramedPicture slug={story.slug} {...framed} focus={focus} frameH={extendUp ? height : undefined} extendUp={extendUp} />
      ) : pic ? (
        <>
          <Image source={pic} style={{ width: '100%', height: height + extendUp }} resizeMode="cover" />
        </>
      ) : (
        <LinearGradient colors={a.colors} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute', width: iconSize * 2.2, height: iconSize * 2.2, borderRadius: iconSize * 1.1, backgroundColor: 'rgba(255,255,255,0.08)' }} />
          <Ionicons name={a.icon} size={iconSize} color="rgba(255,248,236,0.88)" />
        </LinearGradient>
      )}
      {children ? <View style={{ position: 'absolute', left: 0, right: 0, top: extendUp, bottom: 0 }}>{children}</View> : null}
    </View>
  );
}

/**
 * A full-height picture filling its frame, moved up or down to the admin's framing for this story
 * (0 shows the top of the picture, 1 the bottom). Also used by the framing tool itself.
 */
export function FramedPicture({ slug, img, w, h, focus, frameH, extendUp = 0 }: { slug: string; img: React.ComponentProps<typeof Image>['source']; w: number; h: number; focus?: number; /** Height of the framed band when the box is taller (extendUp). */ frameH?: number; extendUp?: number }) {
  const { focusFor } = useFraming();
  const [box, setBox] = useState<{ fw: number; fh: number } | null>(null);
  const y = focus ?? focusFor(slug);
  const { c } = useTheme();
  let style: object = { width: '100%', height: '100%' };
  let edgeTop: number | null = null;
  if (box) {
    // Size and place the picture for the framed band. With extra room above (extendUp), the
    // picture grows upward from the band's bottom edge until it reaches the top of the room:
    // the bottom stays put; it uses picture above the band where there is some, and enlarges
    // a little (trimming the sides) only as much as needed where there isn't.
    const bandH = frameH ?? box.fh;
    const scale = Math.max(box.fw / w, bandH / h);
    const start = (h * scale - bandH) * y;              // picture above the band, at band scale
    const k = extendUp ? Math.max(1, (extendUp + bandH) / (start + bandH)) : 1;
    const rw = w * scale * k, rh = h * scale * k;
    const top = extendUp + bandH - (start + bandH) * k;
    style = { position: 'absolute', width: rw, height: rh, left: (box.fw - rw) / 2, top };
    if (extendUp && top > 0.5) edgeTop = top;
  }
  return (
    <View style={{ flex: 1 }} onLayout={(e) => setBox({ fw: e.nativeEvent.layout.width, fh: e.nativeEvent.layout.height })}>
      <Image source={img} style={style} resizeMode="cover" />
      {edgeTop !== null ? <LinearGradient pointerEvents="none" colors={[c.bg, c.bg + '00']} style={{ position: 'absolute', left: 0, right: 0, top: edgeTop - 1, height: 64 }} /> : null}
    </View>
  );
}

/** Small frosted tag on top of art (e.g. "Listen", "Soon"). */
export function ArtTag({ icon, text }: { icon: IconName; text?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', margin: 10, backgroundColor: 'rgba(10,12,35,0.62)', borderRadius: R.pill, paddingHorizontal: 9, paddingVertical: 5 }}>
      <Ionicons name={icon} size={13} color={WHITE} />
      {text ? <Text style={{ color: WHITE, fontFamily: F.heavy, fontSize: 11, marginLeft: 4 }}>{text}</Text> : null}
    </View>
  );
}

const storyTag = (s: Story) =>
  !isPlayable(s.release) ? <ArtTag icon="lock-closed" text="Soon" /> : s.narration ? <ArtTag icon="headset" text="Listen" /> : <ArtTag icon="book" text="Read" />;

/** Shelf / grid card: tall art, title, passage. */
export function StoryCard({ story, width = 156, title }: { story: Story; width?: number; title?: string }) {
  const { c } = useTheme();
  const locked = !isPlayable(story.release);
  return (
    <Tap onPress={() => router.push(`/story/${story.id}`)} label={story.title} style={{ width }}>
      <Cover story={story} width={width} height={Math.round(width * 1.18)} style={{ opacity: locked ? 0.55 : 1 }}>
        {storyTag(story)}
      </Cover>
      <Text numberOfLines={2} style={{ color: c.text, fontFamily: F.heavy, fontSize: 15, lineHeight: 19, marginTop: 8 }}>{title ?? story.title}</Text>
      <Text numberOfLines={1} style={{ color: c.dim, fontFamily: F.semibold, fontSize: 13, marginTop: 1 }}>{locked ? releaseLabel(story.release) : story.passage}</Text>
    </Tap>
  );
}

/** Horizontal shelf of story cards (swipe sideways). */
export function Shelf({ items, width = 156 }: { items: Story[]; width?: number }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
      {items.map((s) => <StoryCard key={s.id} story={s} width={width} />)}
    </ScrollView>
  );
}

/** Compact list row: thumbnail, title, note, chevron. */
export function StoryRow({ story, note, title }: { story: Story; note?: string; title?: string }) {
  const { c } = useTheme();
  const locked = !isPlayable(story.release);
  return (
    <Tap onPress={() => router.push(`/story/${story.id}`)} label={story.title} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.card, borderRadius: R.lg, borderWidth: 1, borderColor: c.border, padding: 10, marginVertical: 5 }}>
      <Cover story={story} width={64} height={64} radius={R.md} iconScale={0.45} style={{ opacity: locked ? 0.55 : 1 }} />
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text numberOfLines={1} style={{ color: c.text, fontFamily: F.heavy, fontSize: 16 }}>{title ?? story.title}</Text>
        <Text numberOfLines={1} style={{ color: c.dim, fontFamily: F.semibold, fontSize: 13, marginTop: 2 }}>{note ?? (locked ? releaseLabel(story.release) : story.passage)}</Text>
      </View>
      <Ionicons name={locked ? 'lock-closed' : 'chevron-forward'} size={18} color={c.faint} />
    </Tap>
  );
}

/** Song tile: square art with a play glyph. */
export function SongTile({ song, width }: { song: Song; width: number }) {
  const { c } = useTheme();
  const story = storyForSong(song);
  const locked = !isPlayable(song.release);
  return (
    <Tap onPress={() => router.push(`/song/${song.id}`)} label={song.title} style={{ width }}>
      <Cover story={story} width={width} height={width} iconScale={0.32} style={{ opacity: locked ? 0.55 : 1 }}>
        <View style={{ flex: 1, justifyContent: 'space-between' }}>
          {locked ? <ArtTag icon="lock-closed" text="Soon" /> : song.audio ? <ArtTag icon="musical-notes" text="Play" /> : <ArtTag icon="text" text="Words" />}
          {!locked ? (
            <View style={{ alignSelf: 'flex-end', margin: 10, width: 40, height: 40, borderRadius: 20, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={song.audio ? 'play' : 'musical-note'} size={18} color={c.accentText} style={{ marginLeft: song.audio ? 2 : 0 }} />
            </View>
          ) : null}
        </View>
      </Cover>
      <Text numberOfLines={1} style={{ color: c.text, fontFamily: F.heavy, fontSize: 15, marginTop: 8 }}>{song.title}</Text>
      <Text numberOfLines={1} style={{ color: c.dim, fontFamily: F.semibold, fontSize: 13 }}>{story ? story.title : ''}</Text>
    </Tap>
  );
}

/** Picture-book cover: book colour, icon, title, a spine on the left. */
export function BookCover({ book, width = 140, onPress }: { book: Book; width?: number; onPress?: () => void }) {
  const a = bookArt(book.id);
  const real = bookCoverImage(book.id);
  const h = Math.round(width * 1.3);
  return (
    <Tap onPress={onPress ?? (() => router.push(`/book/${book.id}`))} label={book.title} style={{ width }}>
      <View style={{ width, height: h, borderRadius: 10, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }}>
        {real ? (
          <>
            <Image source={real} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityLabel={`${book.title} cover`} />
            <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, backgroundColor: 'rgba(0,0,0,0.18)' }} />
          </>
        ) : (
          <LinearGradient colors={a.colors} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ flex: 1, padding: 14, paddingLeft: 22, justifyContent: 'space-between' }}>
            <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, backgroundColor: 'rgba(0,0,0,0.25)' }} />
            <Ionicons name={a.icon} size={Math.round(width * 0.3)} color="rgba(255,248,236,0.9)" />
            <Text numberOfLines={3} style={{ color: WHITE, fontFamily: F.black, fontSize: width > 150 ? 20 : 16 }}>{book.title}</Text>
          </LinearGradient>
        )}
      </View>
    </Tap>
  );
}

/** Wide hero: big art with title and actions laid over a soft fade. */
export function HeroCard({ story, label, width, children, edge, extendUp = 0 }: { story: Story; label: string; width: number; children?: React.ReactNode; /** Full width, square corners, fading into the page; text below the picture. */ edge?: boolean; /** Room above the picture where it carries on upward (see Cover). */ extendUp?: number }) {
  const { c } = useTheme();
  const screenH = useWindowDimensions().height;
  // Tall on phones; on tablets and in landscape keep it to about half the screen.
  const h = Math.round(Math.min(width * 0.78, Math.max(280, screenH * 0.52)));
  if (edge) {
    // The picture runs on under the label and title and fades into the page there, so the text
    // sits on the last of the picture (mostly page colour, so it reads in day and night colours).
    const OVERLAP = 76;
    return (
      <View>
        <Tap onPress={() => router.push(`/story/${story.id}`)} label={story.title}>
          <Cover story={story} wide width={width} height={Math.round(h * 0.82) + OVERLAP} radius={0} iconScale={0.28} extendUp={extendUp}>
            <LinearGradient colors={[c.bg + '00', c.bg + '00', c.bg + '99', c.bg + 'E6', c.bg]} locations={[0, 0.48, 0.7, 0.84, 1]} style={{ flex: 1 }} />
          </Cover>
        </Tap>
        <View pointerEvents="box-none" style={{ paddingHorizontal: 20, marginTop: 4 - OVERLAP }}>
          <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15 }}>{label}</Text>
          <Text numberOfLines={2} style={{ color: c.text, fontFamily: F.black, fontSize: 30, lineHeight: 34, marginTop: 2 }}>{story.title}</Text>
          {story.passage ? <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 14, marginTop: 2 }}>{story.passage}</Text> : null}
          {children ? <View style={{ flexDirection: 'row', marginTop: 14 }}>{children}</View> : null}
        </View>
      </View>
    );
  }
  return (
    <Tap onPress={() => router.push(`/story/${story.id}`)} label={story.title}>
      <Cover story={story} wide width={width} height={h} radius={R.xl} iconScale={0.28}>
        <LinearGradient colors={['rgba(8,10,30,0)', 'rgba(8,10,30,0.25)', 'rgba(8,10,30,0.92)']} locations={[0, 0.4, 1]} style={{ flex: 1, justifyContent: 'flex-end', padding: 20 }}>
          <Text style={{ color: '#F4C25B', fontFamily: F.black, fontSize: 12, letterSpacing: 1.2 }}>{label.toUpperCase()}</Text>
          <Text numberOfLines={2} style={{ color: WHITE, fontFamily: F.black, fontSize: 30, lineHeight: 34, marginTop: 4 }}>{story.title}</Text>
          {story.passage ? <Text style={{ color: 'rgba(255,248,236,0.8)', fontFamily: F.semibold, fontSize: 14, marginTop: 2 }}>{story.passage}</Text> : null}
          {children ? <View style={{ flexDirection: 'row', marginTop: 14 }}>{children}</View> : null}
        </LinearGradient>
      </Cover>
    </Tap>
  );
}

/** Small pill used inside the hero (on dark art, so fixed colours). */
export function HeroPill({ icon, label, primary, onPress }: { icon: IconName; label: string; primary?: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Tap onPress={onPress} label={label} style={{ flexDirection: 'row', alignItems: 'center', height: 46, paddingHorizontal: 18, borderRadius: R.pill, marginRight: 10, backgroundColor: primary ? '#F4C25B' : c.card, borderWidth: primary ? 0 : 1, borderColor: c.border }}>
      <Ionicons name={icon} size={18} color={primary ? '#2A1A00' : c.text} />
      <Text style={{ color: primary ? '#2A1A00' : c.text, fontFamily: F.heavy, fontSize: 15, marginLeft: 8 }}>{label}</Text>
    </Tap>
  );
}

/** Responsive grid: measures its own width (scrollbars included) and fits 2–4 columns. */
export function Grid({ min = 150, gap = 14, children }: { min?: number; gap?: number; children: (cardWidth: number) => React.ReactNode }) {
  const [w, setW] = useState(0);
  const cols = w ? Math.max(2, Math.min(4, Math.floor((w + gap) / (min + gap)))) : 2;
  const cardW = w ? Math.floor((w - gap * (cols - 1)) / cols) - 1 : 0;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 20, columnGap: gap, rowGap: 22 }}>
      {cardW > 0 ? children(cardW) : null}
    </View>
  );
}
