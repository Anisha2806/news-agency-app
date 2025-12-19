import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Ionicons } from '@expo/vector-icons';

export default function LoginSelectionScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Ionicons name='newspaper' size={80} color='#007AFF' />
        <Text style={styles.title}>Welcome</Text>
        <Text style={styles.subtitle}>Choose how you want to continue</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>New here?</Text>
        <Button
          title='Register'
          onPress={() => router.push('/register')}
          style={styles.button}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Readers</Text>
        <Button
          title='User Login'
          onPress={() => router.push('/user-login')}
          style={styles.button}
        />
        <Button
          title='Browse News'
          onPress={() => router.push('/news-list')}
          variant='outline'
          style={styles.button}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Reporters</Text>
        <Button
          title='Reporter Login'
          onPress={() => router.push('/reporter-login')}
          style={styles.button}
        />
        <Text style={styles.note}>
          After logging in, you can register new reporters from the Post News screen.
        </Text>
        <Button
          title='Publish News'
          onPress={() => router.push('/post-news')}
          variant='outline'
          style={styles.button}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    flexGrow: 1,
    padding: 20,
    gap: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 6,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  button: {
    marginTop: 4,
  },
  note: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 4,
    marginBottom: 8,
  },
});


