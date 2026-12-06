import React, { createContext, useCallback, useContext, useState } from 'react';
import { Linking, Modal, Pressable, Text, View } from 'react-native';
import { useKidMode } from '@/state/kidMode';
import { F, useTheme } from './theme';

/**
 * "Ask a grown-up" gate. Every link that leaves the app (buy, YouTube, website)
 * goes through openOutside(), which asks a simple sum before opening.
 */
type Gate = { openOutside: (url: string | null, what: string) => void };
const Ctx = createContext<Gate>({ openOutside: () => {} });
export const useParentCheck = () => useContext(Ctx);

function newSum() {
  const a = 3 + Math.floor(Math.random() * 6);
  const b = 2 + Math.floor(Math.random() * 6);
  const answer = a + b;
  const choices = [answer, answer + 2, answer - 3].sort(() => Math.random() - 0.5);
  return { a, b, answer, choices };
}

export function ParentCheckProvider({ children }: { children: React.ReactNode }) {
  const { c } = useTheme();
  const kid = useKidMode();
  const [pending, setPending] = useState<{ url: string | null; what: string } | null>(null);
  const [sum, setSum] = useState(newSum);
  const [wrong, setWrong] = useState(false);

  const openOutside = useCallback((url: string | null, what: string) => {
    if (kid.enabled) return; // Kid mode: nothing leaves the app
    setSum(newSum());
    setWrong(false);
    setPending({ url, what });
  }, [kid.enabled]);

  const pick = (n: number) => {
    if (n !== sum.answer) return setWrong(true);
    const p = pending;
    setPending(null);
    if (p?.url) Linking.openURL(p.url);
  };

  return (
    <Ctx.Provider value={{ openOutside }}>
      {children}
      <Modal visible={!!pending} transparent animationType="fade" onRequestClose={() => setPending(null)}>
        <View style={{ flex: 1, backgroundColor: '#000a', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: c.card, borderRadius: 32, padding: 26, maxWidth: 480, width: '100%', alignSelf: 'center' }}>
            <Text style={{ color: c.text, fontSize: 24, fontFamily: F.black }}>Ask a grown-up</Text>
            {pending?.url ? (
              <>
                <Text style={{ color: c.dim, fontSize: 16, lineHeight: 23, fontFamily: F.semibold, marginVertical: 8 }}>
                  This opens {pending.what} outside the app. Grown-ups: what is {sum.a} + {sum.b}?
                </Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                  {sum.choices.map((n) => (
                    <Pressable key={n} onPress={() => pick(n)} style={{ flex: 1, margin: 6, minHeight: 64, borderRadius: 20, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: 28, fontFamily: F.black, color: c.accentText }}>{n}</Text>
                    </Pressable>
                  ))}
                </View>
                {wrong ? <Text style={{ color: c.accent, marginTop: 8, fontFamily: F.bold }}>Not quite. Ask a grown-up to help.</Text> : null}
              </>
            ) : (
              <Text style={{ color: c.dim, fontSize: 16, lineHeight: 23, fontFamily: F.semibold, marginVertical: 8 }}>{pending?.what} isn't available yet. Check back soon.</Text>
            )}
            <Pressable onPress={() => setPending(null)} style={{ marginTop: 16, minHeight: 52, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: c.dim, fontSize: 17, fontFamily: F.bold }}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Ctx.Provider>
  );
}
