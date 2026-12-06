import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useAuth } from '@/state/auth';
import { useKidMode } from '@/state/kidMode';
import { PasscodePad } from './PasscodePad';
import { F, R, useTheme } from './theme';

/**
 * Leaving Kid mode: the parent passcode. "Forgot passcode?" emails the signed-in parent a
 * sign-in code; entering it turns Kid mode off so they can set a new passcode. Without an
 * account (the preview) it asks a grown-up multiplication question instead.
 */
export function KidExit({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { checkPasscode, turnOff } = useKidMode();
  const auth = useAuth();
  const byEmail = auth.enabled && !!auth.email;
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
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
        onForgot={() => { setAnswer(''); setWrong(false); setSent(false); setMsg(null); setForgot(true); }}
      />
      <Modal visible={visible && forgot} transparent animationType="fade" onRequestClose={() => setForgot(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(5,7,20,0.92)', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: c.bg, borderRadius: R.xl, padding: 24, maxWidth: 380, width: '100%', borderWidth: 1, borderColor: c.border }}>
            <Text style={{ color: c.text, fontFamily: F.black, fontSize: 22 }}>Forgot your passcode?</Text>
            {byEmail ? (
              <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 15, marginTop: 6 }}>
                {sent ? `We sent a code to ${auth.email}. Enter it to turn Kid mode off, then set a new passcode.` : `We'll email a sign-in code to ${auth.email}. Entering it turns Kid mode off, and you can set a new passcode.`}
              </Text>
            ) : (
              <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 15, marginTop: 6 }}>Grown-ups: what is {q.a} × {q.b}? Answering turns Kid mode off, and you can set a new passcode.</Text>
            )}
            {!byEmail || sent ? (
              <TextInput value={answer} onChangeText={(t) => { setAnswer(t.replace(/\D/g, '')); setWrong(false); setMsg(null); }} keyboardType="number-pad" placeholder={byEmail ? 'Code from the email' : 'Answer'} placeholderTextColor={c.faint}
                autoComplete={byEmail ? 'one-time-code' : 'off'} style={{ marginTop: 14, height: 52, borderRadius: R.md, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, color: c.text, fontFamily: F.bold, fontSize: 20, paddingHorizontal: 16 }} />
            ) : null}
            {wrong ? <Text style={{ color: c.accent, fontFamily: F.bold, marginTop: 8 }}>Not quite.</Text> : null}
            {msg ? <Text style={{ color: c.accent, fontFamily: F.bold, marginTop: 8 }}>{msg}</Text> : null}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginTop: 16, gap: 18 }}>
              <Pressable onPress={() => setForgot(false)} style={{ padding: 10 }}><Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15 }}>Back</Text></Pressable>
              {busy ? <ActivityIndicator color={c.accent} /> : (
                <Pressable onPress={async () => {
                  if (!byEmail) return Number(answer) === q.a * q.b ? leave() : setWrong(true);
                  setBusy(true);
                  const err = sent ? await auth.verifyCode(auth.email!, answer) : await auth.sendCode(auth.email!);
                  setBusy(false);
                  if (err) return setMsg(err);
                  if (sent) leave(); else { setSent(true); setAnswer(''); }
                }} style={{ paddingVertical: 10, paddingHorizontal: 18, borderRadius: R.pill, backgroundColor: c.accent }}>
                  <Text style={{ color: c.accentText, fontFamily: F.black, fontSize: 15 }}>{byEmail && !sent ? 'Email me a code' : 'Turn off Kid mode'}</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
