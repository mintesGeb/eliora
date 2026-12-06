import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useOffline } from '@/state/offline';
import { F, R, Small, Tap, useTheme } from './theme';

/** Story page row: save this story's pictures and audio to the phone, or remove them. */
export function SaveOffline({ storyId }: { storyId: string }) {
  const { c } = useTheme();
  const off = useOffline();
  const [error, setError] = useState<string | null>(null);
  if (!off.available) return null;
  const saved = off.isSaved(storyId);
  const p = off.progress(storyId);

  return (
    <View style={{ marginTop: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.card, borderRadius: R.lg, borderWidth: 1, borderColor: c.border, padding: 14 }}>
        <Ionicons name={saved ? 'checkmark-circle' : 'cloud-download-outline'} size={24} color={saved ? c.accent : c.dim} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={{ color: c.text, fontFamily: F.heavy, fontSize: 15 }}>
            {p !== undefined ? `Saving… ${Math.round(p * 100)}%` : saved ? 'Saved on this phone' : 'Save for offline'}
          </Text>
          <Small>{saved ? 'Plays with no Wi-Fi or data.' : 'For bedtime with weak Wi-Fi, the car or a plane.'}</Small>
        </View>
        {p !== undefined ? <ActivityIndicator color={c.accent} /> : saved ? (
          <Tap label="Remove from this phone" onPress={() => off.remove(storyId)} style={{ padding: 8 }}>
            <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 14 }}>Remove</Text>
          </Tap>
        ) : (
          <Tap label="Save for offline" onPress={async () => { setError(null); setError(await off.save(storyId)); }}
            style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: R.pill, backgroundColor: c.accentSoft }}>
            <Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 14 }}>Save</Text>
          </Tap>
        )}
      </View>
      {error ? <Text style={{ color: c.accent, fontFamily: F.bold, fontSize: 14, marginTop: 6 }}>{error}</Text> : null}
    </View>
  );
}
