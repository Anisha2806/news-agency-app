import { NewsDetail, newsService } from '@/services/newsService';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useNavigation, useRouter } from 'expo-router';
import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLayoutEffect } from 'react';

import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function NewsDetailScreen() {
  const router = useRouter();
const navigation = useNavigation();

useLayoutEffect(() => {
  navigation.setOptions({
    headerLeft: () => (
      <Pressable
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/news-list');
          }
        }}
        style={{ paddingHorizontal: 12 }}
      >
        <Ionicons name="arrow-back" size={24} color="#000" />
      </Pressable>
    ),
  });
}, [navigation]);

  const { id } = useLocalSearchParams<{ id: string }>();
  const [news, setNews] = useState<NewsDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchNewsDetail();
    }
  }, [id]);

  const fetchNewsDetail = async () => {
    try {
      setError(null);
      const data = await newsService.getNewsDetail(Number(id));
      setNews(data);
    } catch (err) {
      console.error('Error fetching news detail:', err);
      setError('Failed to load news details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (error || !news) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>
          {error || 'News not found'}
        </Text>
      </View>
    );
  }

  const imageUrl = newsService.getImageUrl(news.image);
  const formattedDate = formatDate(news.created_at);

  return (
    <ScrollView style={styles.container}>
      {imageUrl && (
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="contain"
        />
      )}

      <View style={styles.textContainer}>
        <Text style={styles.heading}>{news.heading}</Text>
        {formattedDate && <Text style={styles.date}>{formattedDate}</Text>}
        <View style={styles.divider} />
        <Text style={styles.contentText}>{news.content}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    maxHeight: 420,
  },
  textContainer: {
    padding: 20,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    lineHeight: 36,
    marginBottom: 8,
  },
  date: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginBottom: 16,
  },
  contentText: {
    fontSize: 16,
    color: '#444',
    lineHeight: 24,
  },
});
