import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radius, font } from '@/constants/theme';
import { useAuth } from '@/lib/auth';

type Mode = 'signin' | 'signup';

export default function LoginScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isSignup = mode === 'signup';

  async function submit() {
    setError(null);
    setNotice(null);
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    if (isSignup && !name.trim()) {
      setError('Tell us your name so clients know their coach.');
      return;
    }
    setBusy(true);
    try {
      if (isSignup) {
        await signUp(email.trim(), password, name.trim());
        // If email confirmation is on, there's no session yet.
        setNotice('Account created. If asked, confirm your email, then sign in.');
        setMode('signin');
      } else {
        await signIn(email.trim(), password);
        // On success the auth listener flips the route automatically.
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: top + 48, paddingBottom: bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand */}
        <Text style={styles.eyebrow}>67 COACHING</Text>
        <Text style={styles.title}>
          {isSignup ? 'Create your\ncoaching account.' : 'Welcome back,\ncoach.'}
        </Text>

        {/* Card */}
        <View style={styles.card}>
          {isSignup && (
            <Field
              label="NAME"
              value={name}
              onChangeText={setName}
              placeholder="Alex Moreau"
              autoCapitalize="words"
            />
          )}
          <Field
            label="EMAIL"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <Field
            label="PASSWORD"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
            autoCapitalize="none"
          />

          {error && <Text style={styles.error}>{error}</Text>}
          {notice && <Text style={styles.notice}>{notice}</Text>}

          <TouchableOpacity
            style={[styles.primary, busy && { opacity: 0.6 }]}
            onPress={submit}
            disabled={busy}
            activeOpacity={0.85}
          >
            {busy ? (
              <ActivityIndicator color={Colors.lime} />
            ) : (
              <Text style={styles.primaryText}>{isSignup ? 'Create account' : 'Sign in'}</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Mode toggle */}
        <TouchableOpacity
          style={styles.switch}
          onPress={() => {
            setMode(isSignup ? 'signin' : 'signup');
            setError(null);
            setNotice(null);
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.switchText}>
            {isSignup ? 'Already have an account? ' : "Don't have an account? "}
            <Text style={styles.switchLink}>{isSignup ? 'Sign in' : 'Sign up'}</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  ...input
}: { label: string } & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholderTextColor={Colors.ink3}
        {...input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.forest },
  scroll: { flexGrow: 1, paddingHorizontal: 24, justifyContent: 'center' },

  eyebrow: {
    fontFamily: font(800),
    fontSize: 12,
    letterSpacing: 1.8,
    color: Colors.lime,
  },
  title: {
    fontFamily: font(800),
    fontSize: 30,
    lineHeight: 34,
    letterSpacing: -0.6,
    color: '#fff',
    marginTop: 10,
    marginBottom: 26,
  },

  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    padding: 20,
  },
  field: { marginBottom: 14 },
  fieldLabel: {
    fontFamily: font(800),
    fontSize: 10.5,
    letterSpacing: 1,
    color: Colors.ink3,
    marginBottom: 7,
  },
  input: {
    fontFamily: font(600),
    fontSize: 16,
    color: Colors.ink,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },

  error: {
    fontFamily: font(600),
    fontSize: 13,
    color: Colors.bad.text,
    marginBottom: 12,
  },
  notice: {
    fontFamily: font(600),
    fontSize: 13,
    color: Colors.forest2,
    marginBottom: 12,
  },

  primary: {
    backgroundColor: Colors.forest,
    borderRadius: Radius.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryText: { fontFamily: font(800), fontSize: 15, color: '#fff' },

  switch: { marginTop: 22, alignItems: 'center' },
  switchText: { fontFamily: font(600), fontSize: 13.5, color: 'rgba(255,255,255,0.7)' },
  switchLink: { fontFamily: font(800), color: Colors.lime },
});
