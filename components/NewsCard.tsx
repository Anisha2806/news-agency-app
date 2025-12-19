import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from './ui/Card';
import { NewsHeadline } from '@/services/newsService';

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

  return (
    <Card onPress={onPress}>
      <View style={styles.container}>
        <Text style={styles.heading} numberOfLines={2}>
          {news.heading}
        </Text>
        {formattedDate && <Text style={styles.date}>{formattedDate}</Text>}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  heading: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    lineHeight: 24,
  },
  date: {
    fontSize: 12,
    color: '#666',
  },
});

