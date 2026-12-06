import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useKidMode } from '@/state/kidMode';
import { PasscodePad } from './PasscodePad';
import { F, R, useTheme } from './theme';

/**
 * Leaving Kid mode: the parent passcode. "Forgot passcode?" asks a grown-up multiplication
 * question; answering it turns Kid mode off so the parent can set a new passcode.
 * (Once parent accounts exist, "forgot" becomes "sign in again".)
 */
export function KidExit({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { checkPasscode, turnOff } = useKidMode();
  const { c } = useTheme();
  const [forgot, setForgot] = useState(false);
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(false);
  const q = useMemo(() => ({ a: 12 + Math.floor(Math.random() * 7), b: 6 + Math.floor(Math.random() * 4) }), [forgot]);

  const leave = () => { turnOff(); onClose(); setForgot(false); router.replace('/'); };

  return (
    <>
      <PasscodePad
        visible={visible && !forgot}
        mode="verify"
        title="Leave Kid mode"
        sub="Grown-ups: enter your passcode"
        onDone={(pin) => { if (!checkPasscode(pin)) return false; leave(); return true; }}
        onCancel={onClose}
        onForgot={() => { setAnswer(''); setWrong(false); setForgot(true); }}
      />
      <Modal visible={visible && forgot} transparent animationType="fade" onRequestClose={() => setForgot(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(5,7,20,0.92)', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: c.bg, borderRadius: R.xl, padding: 24, maxWidth: 380, width: '100%', borderWidth: 1, borderColor: c.border }}>
            <Text style={{ color: c.text, fontFamily: F.black, fontSize: 22 }}>Forgot your passcode?</Text>
            <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 15, marginTop: 6 }}>Grown-ups: what is {q.a} × {q.b}? Answering turns Kid mode off, and you can set a new passcode.</Text>
            <TextInput value={answer} onChangeText={setAnswer} keyboardType="number-pad" placeholder="Answer" placeholderTextColor={c.faint}
              style={{ marginTop: 14, height: 52, borderRadius: R.md, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, color: c.text, fontFamily: F.bold, fontSize: 20, paddingHorizontal: 16 }} />
            {wrong ? <Text style={{ color: c.accent, fontFamily: F.bold, marginTop: 8 }}>Not quite.</Text> : null}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16, gap: 18 }}>
              <Pressable onPress={() => setForgot(false)} style={{ padding: 10 }}><Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15 }}>Back</Text></Pressable>
              <Pressable onPress={() => (Number(answer) === q.a * q.b ? leave() : setWrong(true))} style={{ paddingVertical: 10, paddingHorizontal: 18, borderRadius: R.pill, backgroundColor: c.accent }}>
                <Text style={{ color: c.accentText, fontFamily: F.black, fontSize: 15 }}>Turn off Kid mode</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
