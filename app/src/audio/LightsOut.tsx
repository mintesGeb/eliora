import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { F } from '@/ui/theme';

/**
 * Lights out: audio only. The screen goes almost black with one big pause/play button,
 * so there is nothing to watch. On a phone, audio keeps playing with the screen off.
 */
export function LightsOut({ visible, playing, title, onToggle, onClose }: {
  visible: boolean; playing: boolean; title?: string; onToggle: () => void; onClose: () => void;
}) {
  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play'} onPress={onToggle}
          style={{ width: 120, height: 120, borderRadius: 60, borderWidth: 2, borderColor: 'rgba(244,194,91,0.35)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={playing ? 'pause' : 'play'} size={52} color="rgba(244,194,91,0.55)" style={{ marginLeft: playing ? 0 : 6 }} />
        </Pressable>
        {title ? <Text numberOfLines={1} style={{ color: 'rgba(246,239,226,0.35)', fontFamily: F.bold, fontSize: 15, marginTop: 24 }}>{title}</Text> : null}
        <Pressable accessibilityRole="button" accessibilityLabel="Lights on" onPress={onClose} style={{ position: 'absolute', bottom: 48, flexDirection: 'row', alignItems: 'center', padding: 14 }}>
          <Ionicons name="sunny-outline" size={18} color="rgba(246,239,226,0.4)" />
          <Text style={{ color: 'rgba(246,239,226,0.4)', fontFamily: F.bold, fontSize: 15, marginLeft: 8 }}>Lights on</Text>
        </Pressable>
      </View>
    </Modal>
  );
}
