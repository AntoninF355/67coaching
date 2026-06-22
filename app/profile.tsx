import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
import { Avatar } from '@/components/avatar';
import { Icon } from '@/components/icon';
import { Colors, Radius, font } from '@/constants/theme';
import { useAuth } from '@/lib/auth';
import { useProfile } from '@/hooks/use-profile';
import { useUpdateProfile } from '@/hooks/use-profile-mutations';

export default function ProfileScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const router = useRouter();
  const { session, signOut } = useAuth();

  const { data: profile, isLoading } = useProfile();
  const update = useUpdateProfile();

  const [name, setName] = useState('');
  const [initials, setInitials] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Seed the form once the profile arrives.
  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setInitials(profile.initials);
    }
  }, [profile]);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const dirty = !!profile && (name.trim() !== profile.name || initials.trim().toUpperCase() !== profile.initials);

  const save = () => {
    setError(null);
    if (!name.trim()) {
      setError('Name is required.');
      return;
    }
    update.mutate(
      { name, initials },
      {
        onSuccess: () => {
          setSaved(true);
          setTimeout(() => setSaved(false), 1800);
        },
        onError: (e) => setError(e instanceof Error ? e.message : 'Could not save.'),
      },
    );
  };

  return (
    <View style={styles.root}>
      {/* Hero */}
      <View style={[styles.hero, { paddingTop: top + 6 }]}>
        <View style={styles.heroTop}>
          <TouchableOpacity style={styles.glassBtn} onPress={goBack} activeOpacity={0.8}>
            <Icon name="back" size={20} color="#fff" strokeWidth={2.2} />
          </TouchableOpacity>
          <Text style={styles.heroTitle}>Profile</Text>
          <View style={styles.glassBtn} />
        </View>

        <View style={styles.heroId}>
          <Avatar init={initials || profile?.initials || '?'} size={64} radius={18} variant="lime" />
          <View style={{ minWidth: 0, flex: 1 }}>
            <Text style={styles.heroName} numberOfLines={1}>{name || 'Your name'}</Text>
            <Text style={styles.heroEmail} numberOfLines={1}>{session?.user.email ?? ''}</Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: bottom + 24 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.forest} style={{ marginTop: 24 }} />
          ) : (
            <>
              <Text style={styles.section}>ACCOUNT</Text>

              <View style={styles.field}>
                <Text style={styles.label}>DISPLAY NAME</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Alex Moreau"
                  placeholderTextColor={Colors.ink3}
                  style={styles.input}
                  autoCapitalize="words"
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>INITIALS</Text>
                <TextInput
                  value={initials}
                  onChangeText={(t) => setInitials(t.slice(0, 3))}
                  placeholder="AM"
                  placeholderTextColor={Colors.ink3}
                  style={styles.input}
                  autoCapitalize="characters"
                  maxLength={3}
                />
                <Text style={styles.hint}>Shown on your avatar across the app.</Text>
              </View>

              {error && <Text style={styles.err}>{error}</Text>}

              <TouchableOpacity
                style={[styles.saveBtn, (!dirty || update.isPending) && { opacity: 0.5 }]}
                onPress={save}
                disabled={!dirty || update.isPending}
                activeOpacity={0.85}
              >
                {update.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveBtnText}>{saved ? 'Saved ✓' : 'Save changes'}</Text>
                )}
              </TouchableOpacity>

              <Text style={[styles.section, { marginTop: 30 }]}>SESSION</Text>
              <TouchableOpacity style={styles.signOutBtn} onPress={signOut} activeOpacity={0.85}>
                <Icon name="back" size={18} color={Colors.bad.text} strokeWidth={2.2} />
                <Text style={styles.signOutText}>Sign out</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  fill: { flex: 1 },

  hero: {
    backgroundColor: Colors.forest,
    paddingHorizontal: 22,
    paddingBottom: 24,
    borderBottomLeftRadius: Radius.hero,
    borderBottomRightRadius: Radius.hero,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  heroTitle: { fontFamily: font(800), fontSize: 17, color: '#fff', letterSpacing: -0.2 },
  glassBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroId: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  heroName: { fontFamily: font(800), fontSize: 22, letterSpacing: -0.44, color: '#fff' },
  heroEmail: { fontFamily: font(600), fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 4 },

  section: {
    fontFamily: font(800),
    fontSize: 11,
    letterSpacing: 1.3,
    color: Colors.ink3,
    marginBottom: 12,
  },
  field: { marginBottom: 16 },
  label: {
    fontFamily: font(800),
    fontSize: 10.5,
    letterSpacing: 1,
    color: Colors.ink3,
    marginBottom: 7,
  },
  input: {
    fontFamily: font(600),
    fontSize: 15.5,
    color: Colors.ink,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  hint: { fontFamily: font(600), fontSize: 12, color: Colors.ink3, marginTop: 6 },
  err: { fontFamily: font(600), fontSize: 13, color: Colors.bad.text, marginBottom: 10 },

  saveBtn: {
    backgroundColor: Colors.forest,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: { fontFamily: font(800), fontSize: 15, color: '#fff' },

  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: Colors.bad.bg,
    borderRadius: Radius.md,
    paddingVertical: 14,
  },
  signOutText: { fontFamily: font(800), fontSize: 15, color: Colors.bad.text },
});
