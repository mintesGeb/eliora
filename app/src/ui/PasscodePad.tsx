import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { F, R, useTheme } from './theme';

/**
 * Parent passcode keypad (4 digits).
 *   mode 'set'    → enter a new passcode twice
 *   mode 'verify' → enter the passcode; onDone(pin) returns whether it was right
 */
export function PasscodePad({ visible, mode, title, sub, onDone, onCancel, onForgot }: {
  visible: boolean;
  mode: 'set' | 'verify';
  title: string;
  sub?: string;
  onDone: (pin: string) => boolean | void;
  onCancel: () => void;
  onForgot?: () => void;
}) {
  const { c } = useTheme();
  const [pin, setPin] = useState('');
  const [first, setFirst] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => { if (visible) { setPin(''); setFirst(null); setMsg(null); } }, [visible]);

  const press = (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    if (next.length < 4) return;
    setTimeout(() => {
      if (mode === 'set') {
        if (!first) { setFirst(next); setPin(''); setMsg('Enter it once more'); return; }
        if (first !== next) { setFirst(null); setPin(''); setMsg("Those didn't match. Start again."); return; }
        onDone(next);
      } else {
        const ok = onDone(next);
        if (ok === false) { setPin(''); setMsg('Not quite. Try again.'); }
      }
    }, 120);
  };
  const back = () => setPin((p) => p.slice(0, -1));

  const Key = ({ label, onPress, icon }: { label?: string; onPress: () => void; icon?: 'backspace-outline' }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label ?? 'Delete'} onPress={onPress}
      style={({ pressed }) => ({ width: 76, height: 76, borderRadius: 38, margin: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: icon ? 'transparent' : pressed ? c.cardHi : c.card, borderWidth: icon ? 0 : 1, borderColor: c.border })}>
      {icon ? <Ionicons name={icon} size={26} color={c.dim} /> : <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 28 }}>{label}</Text>}
    </Pressable>
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={{ flex: 1, backgroundColor: 'rgba(5,7,20,0.92)', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <View style={{ backgroundColor: c.bg, borderRadius: R.xl, padding: 24, alignItems: 'center', maxWidth: 380, width: '100%', borderWidth: 1, borderColor: c.border }}>
          <Ionicons name="lock-closed" size={26} color={c.accent} />
          <Text style={{ color: c.text, fontFamily: F.black, fontSize: 22, marginTop: 8, textAlign: 'center' }}>{mode === 'set' && first ? 'Confirm passcode' : title}</Text>
          {sub ? <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 14, marginTop: 4, textAlign: 'center' }}>{sub}</Text> : null}
          <View style={{ flexDirection: 'row', marginVertical: 18 }}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={{ width: 16, height: 16, borderRadius: 8, marginHorizontal: 9, backgroundColor: i < pin.length ? c.accent : 'transparent', borderWidth: 2, borderColor: c.accent }} />
            ))}
          </View>
          {msg ? <Text style={{ color: c.accent, fontFamily: F.bold, fontSize: 14, marginBottom: 6 }}>{msg}</Text> : null}
          {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']].map((row) => (
            <View key={row[0]} style={{ flexDirection: 'row' }}>{row.map((d) => <Key key={d} label={d} onPress={() => press(d)} />)}</View>
          ))}
          <View style={{ flexDirection: 'row' }}>
            <View style={{ width: 92 }} />
            <Key label="0" onPress={() => press('0')} />
            <Key icon="backspace-outline" onPress={back} />
          </View>
          <View style={{ flexDirection: 'row', marginTop: 8, gap: 18 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Cancel" onPress={onCancel} style={{ padding: 10 }}>
              <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15 }}>Cancel</Text>
            </Pressable>
            {onForgot && mode === 'verify' ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Forgot passcode" onPress={onForgot} style={{ padding: 10 }}>
                <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15, textDecorationLine: 'underline' }}>Forgot passcode?</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}
