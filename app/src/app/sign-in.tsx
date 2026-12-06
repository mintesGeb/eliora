import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SIGN_IN_SKIPPABLE } from '@/config';
import { useAuth } from '@/state/auth';
import { Body, Button, Display, F, R, Screen, Small, Tap, useTheme } from '@/ui/theme';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Parent sign-in: email, then the one-time code we email. The same steps create the account the
 * first time. Only grown-ups sign in; children use the app through Kid mode.
 */
export default function SignIn() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const auth = useAuth();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  const send = async () => {
    if (!EMAIL.test(email.trim())) return setError('Please enter your email address.');
    setBusy(true); setError(null);
    const err = await auth.sendCode(email);
    setBusy(false);
    if (err) return setError(err);
    setStep('code'); setCode('');
  };
  const verify = async (value = code) => {
    if (value.trim().length < 6) return setError('Enter the code from the email.');
    setBusy(true); setError(null);
    const err = await auth.verifyCode(email, value);
    setBusy(false);
    if (err) return setError(err);
    router.replace('/');
  };

  const input = {
    height: 58, borderRadius: R.md, borderWidth: 1, borderColor: c.border, backgroundColor: c.card,
    color: c.text, fontFamily: F.bold, fontSize: 19, paddingHorizontal: 18, marginTop: 18,
  } as const;

  return (
    <Screen>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, paddingTop: insets.top + 24, maxWidth: 520, width: '100%', alignSelf: 'center' }}>
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="moon" size={34} color={c.accentText} />
          </View>
          <Text style={{ color: c.accent, fontFamily: F.black, fontSize: 13, letterSpacing: 1.2, marginTop: 22 }}>FOR PARENTS</Text>
          {step === 'email' ? (
            <>
              <Display>Welcome to Eliora</Display>
              <Body color={c.dim} style={{ marginTop: 8 }}>
                Bedtime Bible stories and songs for your family. Sign in with your email and we'll send you a sign-in link. No password needed.
              </Body>
              <TextInput value={email} onChangeText={(t) => { setEmail(t); setError(null); }} onSubmitEditing={send}
                placeholder="Your email" placeholderTextColor={c.faint} autoCapitalize="none" autoComplete="email" keyboardType="email-address"
                textContentType="emailAddress" returnKeyType="send" accessibilityLabel="Your email" style={input} />
            </>
          ) : (
            <>
              <Display>Check your email</Display>
              <Body color={c.dim} style={{ marginTop: 8 }}>
                We sent an email to {email.trim()}. Open it on this phone and tap the sign-in link: Eliora opens, signed in. If the email shows a code instead, type it here.
              </Body>
              <TextInput value={code} onChangeText={(t) => { const v = t.replace(/\D/g, '').slice(0, 8); setCode(v); setError(null); if (v.length === 8) verify(v); }}
                onSubmitEditing={() => verify()} placeholder="Code" placeholderTextColor={c.faint} keyboardType="number-pad"
                autoComplete="one-time-code" textContentType="oneTimeCode" returnKeyType="done" accessibilityLabel="Code from the email"
                style={[input, { letterSpacing: 6, fontSize: 24 }]} />
            </>
          )}

          {auth.linkError && !error ? <Text style={{ color: c.accent, fontFamily: F.bold, fontSize: 15, marginTop: 12 }}>{auth.linkError}</Text> : null}
          {error ? <Text style={{ color: c.accent, fontFamily: F.bold, fontSize: 15, marginTop: 12 }}>{error}</Text> : null}

          <View style={{ marginTop: 20 }}>
            {busy ? <ActivityIndicator color={c.accent} style={{ height: 60 }} /> : (
              <Button kind="primary" icon={step === 'email' ? 'mail-outline' : 'log-in-outline'}
                label={step === 'email' ? 'Email me a sign-in link' : 'Sign in with the code'} onPress={step === 'email' ? send : () => verify()} />
            )}
          </View>

          {step === 'code' ? (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
              <Tap label="Use a different email" onPress={() => { setStep('email'); setError(null); }} style={{ padding: 8 }}>
                <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15 }}>Different email</Text>
              </Tap>
              <Tap label="Send a new code" onPress={async () => { await send(); setResent(true); }} style={{ padding: 8 }}>
                <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15 }}>{resent ? 'Sent again' : 'Send a new code'}</Text>
              </Tap>
            </View>
          ) : null}

          {SIGN_IN_SKIPPABLE && step === 'email' ? (
            <Tap label="Not now" onPress={() => { auth.skip(); router.replace('/'); }} style={{ alignSelf: 'center', padding: 10, marginTop: 10 }}>
              <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 15 }}>Not now, look around first</Text>
            </Tap>
          ) : null}

          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: 32 }}>
            <Ionicons name="shield-checkmark-outline" size={16} color={c.faint} style={{ marginTop: 2 }} />
            <Small style={{ marginLeft: 8, flex: 1 }}>
              Accounts are for grown-ups only. We keep your email to sign you in, and nothing about your children. No ads, no tracking.
            </Small>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
