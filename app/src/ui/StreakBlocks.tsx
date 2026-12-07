import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Platform, Text, View } from 'react-native';
import { F, R, useTheme } from './theme';

/**
 * The family's block board: every day the family opens Eliora, one block drops in, Tetris-style.
 * A full row clears and adds to "rows built". Missing a day only restarts the "days in a row"
 * count; the board itself is never taken away (no guilt).
 */
const COLS = 8;
// Pieces as cells (x, y) with y counted up from the piece's bottom row.
const PIECES: [number, number][][] = [
  [[0, 0], [1, 0], [2, 0], [3, 0]],         // I
  [[0, 0], [1, 0], [0, 1], [1, 1]],         // O
  [[0, 0], [1, 0], [2, 0], [1, 1]],         // T
  [[0, 0], [1, 0], [2, 0], [2, 1]],         // L
  [[0, 0], [1, 0], [2, 0], [0, 1]],         // J
  [[0, 0], [1, 0], [1, 1], [2, 1]],         // S
  [[1, 0], [2, 0], [0, 1], [1, 1]],         // Z
];
const COLORS = ['#F4C25B', '#E8826B', '#6FB7A8', '#7FA3E0', '#C59AD9', '#E6A85C', '#8CC56E'];

const rotate = (cells: [number, number][]): [number, number][] => {
  const r = cells.map(([x, y]) => [y, -x] as [number, number]);
  const mx = Math.min(...r.map((c) => c[0])), my = Math.min(...r.map((c) => c[1]));
  return r.map(([x, y]) => [x - mx, y - my]);
};
const seed = (s: string) => [...s].reduce((h, ch) => (h * 33 + ch.charCodeAt(0)) >>> 0, 5381);

type Board = { rows: number[][]; cleared: number; lastCells: [number, number][] };

/** Drop one piece per day, each where it fits best (lowest, fewest gaps). Deterministic per date. */
function build(days: string[]): Board {
  let rows: number[][] = [];
  let cleared = 0;
  let lastCells: [number, number][] = [];
  const heightOf = (x: number) => { for (let y = rows.length - 1; y >= 0; y--) if (rows[y][x] >= 0) return y + 1; return 0; };
  for (const day of days) {
    const kind = seed(day) % PIECES.length;
    let shapes = [PIECES[kind]];
    for (let i = 0; i < 3; i++) shapes.push(rotate(shapes[shapes.length - 1]));
    let best: { cells: [number, number][]; score: number } | null = null;
    for (const shape of shapes) {
      const w = Math.max(...shape.map((c) => c[0])) + 1;
      for (let x = 0; x + w <= COLS; x++) {
        // Lowest y where the piece rests on the stack.
        let y = 0;
        for (const [dx, dy] of shape) y = Math.max(y, heightOf(x + dx) - dy);
        const cells = shape.map(([dx, dy]) => [x + dx, y + dy] as [number, number]);
        const top = Math.max(...cells.map((c) => c[1]));
        let holes = 0;
        for (const [cx, cy] of cells) if (cy > 0 && !cells.some(([ox, oy]) => ox === cx && oy === cy - 1) && !(rows[cy - 1] && rows[cy - 1][cx] >= 0)) holes++;
        const score = top * 10 + holes * 25 + x * 0.1 + (seed(day + x) % 7) * 0.01;
        if (!best || score < best.score) best = { cells, score };
      }
    }
    for (const [cx, cy] of best!.cells) {
      while (rows.length <= cy) rows.push(Array(COLS).fill(-1));
      rows[cy][cx] = kind;
    }
    lastCells = best!.cells;
    const full = rows.filter((r) => r.every((v) => v >= 0)).length;
    if (full) {
      cleared += full;
      rows = rows.filter((r) => !r.every((v) => v >= 0));
      lastCells = [];
    }
  }
  return { rows, cleared, lastCells };
}

/** Local calendar date, YYYY-MM-DD. */
export const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function streakFrom(days: string[], today: string): number {
  const set = new Set(days);
  let n = 0;
  const d = new Date(today + 'T12:00:00');
  while (set.has(localDay(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function StreakBlocks({ days, today, width }: { days: string[]; today: string; width: number }) {
  const { c } = useTheme();
  const board = useMemo(() => build(days), [days.join()]);
  const streak = streakFrom(days, today);
  const cell = Math.floor(Math.min(28, (width - 32) / COLS));
  const shownRows = Math.max(4, board.rows.length);
  const drop = useRef(new Animated.Value(-cell * 4)).current;
  useEffect(() => {
    drop.setValue(-cell * 4);
    Animated.spring(drop, { toValue: 0, useNativeDriver: Platform.OS !== 'web', friction: 6 }).start();
  }, [days.length]);
  const isNew = (x: number, y: number) => board.lastCells.some(([cx, cy]) => cx === x && cy === y);

  return (
    <View style={{ backgroundColor: c.card, borderRadius: R.lg, borderWidth: 1, borderColor: c.border, padding: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ color: c.text, fontFamily: F.black, fontSize: 40, lineHeight: 44 }}>{streak}</Text>
          <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15 }}>{streak === 1 ? 'day with Eliora' : 'days in a row'}</Text>
        </View>
        <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 14, textAlign: 'right' }}>
          {days.length} {days.length === 1 ? 'block' : 'blocks'}{board.cleared ? `\n${board.cleared} ${board.cleared === 1 ? 'row' : 'rows'} built` : ''}
        </Text>
      </View>
      <View style={{ alignSelf: 'center', marginTop: 16, width: cell * COLS, height: cell * shownRows, borderBottomWidth: 2, borderColor: c.border }}>
        {board.rows.map((row, y) => row.map((v, x) => v < 0 ? null : (
          <Animated.View key={`${x}-${y}`}
            style={{ position: 'absolute', left: x * cell, top: (shownRows - 1 - y) * cell, width: cell - 2, height: cell - 2, borderRadius: 4, backgroundColor: COLORS[v],
              transform: isNew(x, y) ? [{ translateY: drop }] : undefined }} />
        )))}
      </View>
      <Text style={{ color: c.faint, fontFamily: F.semibold, fontSize: 13, marginTop: 12, textAlign: 'center' }}>
        Every day you open Eliora, a new block drops in. Fill a row to clear it.
      </Text>
    </View>
  );
}
