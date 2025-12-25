import { Button } from '@/components/ui/Button';
import { BorderRadius, Colors, Shadows, Spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';

export default function LoginSelectionScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.light.background} />
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name='newspaper' size={64} color={Colors.light.primary} />
        </View>
        <Text style={styles.title}>News Agency</Text>
        <Text style={styles.subtitle}>Your trusted source for daily news</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="person-add-outline" size={24} color={Colors.light.primary} />
          <Text style={styles.sectionTitle}>New here?</Text>
        </View>
        <Button
          title='Register Account'
          onPress={() => router.push('/register')}
          style={styles.button}
        />
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="people-outline" size={24} color={Colors.light.primary} />
          <Text style={styles.sectionTitle}>Readers</Text>
        </View>
        <Button
          title='User Login'
          onPress={() => router.push('/user-login')}
          style={styles.button}
        />
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="mic-outline" size={24} color={Colors.light.primary} />
          <Text style={styles.sectionTitle}>Reporters</Text>
        </View>
        <Button
          title='Reporter Login'
          onPress={() => router.push('/reporter-login')}
          style={styles.button}
        />
        <Text style={styles.note}>
          Authorized reporters can publish news after logging in.
        </Text>
      </View>

      {/* Admin */}
      <View style={[styles.card, styles.adminCard]}>
        <View style={styles.cardHeader}>
          <Ionicons name="shield-checkmark-outline" size={24} color={Colors.light.textSecondary} />
          <Text style={[styles.sectionTitle, { color: Colors.light.textSecondary }]}>Administration</Text>
        </View>
        <Button
          title='Admin Portal'
          variant='outline'
          onPress={() => router.push('/admin/login')}
          style={styles.button}
        />
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    flexGrow: 1,
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.md,
    marginTop: Spacing.xl,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.light.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    ...Shadows.medium,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.light.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.small,
    gap: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  adminCard: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.light.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.light.text,
  },
  button: {
    width: '100%',
  },
  note: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
