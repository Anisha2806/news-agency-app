import { BorderRadius, Colors, Shadows, Spacing } from '@/constants/theme';
import { NewsHeadline, newsService } from '@/services/newsService';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface NewsCardProps {
  news: NewsHeadline;
  onPress: () => void;
}

export const NewsCard = ({ news, onPress }: NewsCardProps) => {
  const formatDate = (dateString?: string | null) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formattedDate = formatDate(news.created_at);
  const imageUrl = newsService.getImageUrl(news.image || null);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed
      ]}
    >
      {imageUrl && (
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          contentFit="contain"
          transition={200}
        />
      )}
      <View style={styles.content}>
        <View style={styles.metaRow}>
          <Text style={styles.date}>{formattedDate}</Text>
          {news.created_by && (
            <View style={styles.authorContainer}>
              <Ionicons name="person-circle-outline" size={14} color={Colors.light.textSecondary} />
              <Text style={styles.author}>{news.created_by}</Text>
            </View>
          )}
        </View>
        
        <Text style={styles.heading} numberOfLines={3}>
          {news.heading}
        </Text>
        
        {news.content && (
          <Text numberOfLines={3} style={styles.preview}>
            {news.content}
          </Text>
        )}

        <View style={styles.footer}>
          <Text style={styles.readMore}>Read full story</Text>
          <Ionicons name="arrow-forward" size={16} color={Colors.light.primary} />
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    ...Shadows.small,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  image: {
    width: '100%',
    height: 220,
    backgroundColor: Colors.light.surface,
  },
  content: {
    padding: Spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  date: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  author: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    fontWeight: '500',
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
    lineHeight: 28,
    marginBottom: Spacing.sm,
    letterSpacing: -0.3,
  },
  preview: {
    fontSize: 15,
    color: Colors.light.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.md,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readMore: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.primary,
  },
});
