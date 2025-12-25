import { Button } from '@/components/ui/Button';
import { API_URL } from '@/config/api';
import { BorderRadius, Colors, Shadows, Spacing } from '@/constants/theme';
import { AdminNewsItem, adminService } from '@/services/adminService';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function AdminNewsDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<AdminNewsItem | null>(null);
  const [loading, setLoading] = useState(true);
  const newsId = Number(id);

  const load = async () => {
    try {
      const data = await adminService.getNewsDetail(newsId);
      setItem(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (newsId) load();
  }, [newsId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>News not found</Text>
      </View>
    );
  }

  const imageUri = item.image
    ? (item.image.startsWith('http') ? item.image : `${API_URL}/${item.image}`)
    : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>{item.heading}</Text>
        <View style={styles.metaRow}>
          <Ionicons name="person-circle-outline" size={16} color={Colors.light.textSecondary} />
          <Text style={styles.meta}>
            {item.created_by} • {new Date(item.created_at).toLocaleString()}
          </Text>
        </View>
      </View>

      {imageUri && (
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: imageUri }}
            style={styles.image}
            contentFit="contain"
            transition={200}
          />
        </View>
      )}

      <Text style={styles.contentText}>{item.content}</Text>

      {item.status === 'pending' && (
        <View style={styles.actions}>
          <Button
            title="Approve"
            onPress={async () => {
              await adminService.approveNews(item.id);
              router.back();
            }}
            style={styles.approve}
            icon={<Ionicons name="checkmark-circle-outline" size={18} color="#fff" />}
          />
          <Button
            title="Reject"
            onPress={async () => {
              await adminService.rejectNews(item.id);
              router.back();
            }}
            style={styles.reject}
            icon={<Ionicons name="close-circle-outline" size={18} color="#fff" />}
          />
        </View>
      )}
      
      {/* {item.status === 'approved' && (
        <View style={styles.actions}>
          <Button
            title="Delete"
            onPress={() =>
              Alert.alert(
                'Delete Article',
                'This action is permanent. Deleted items cannot be retrieved.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                      await adminService.deleteNews(item.id);
                      Alert.alert('Deleted', 'The article has been deleted.');
                      router.back();
                    },
                  },
                ]
              )
            }
            style={styles.reject}
            icon={<Ionicons name="trash-outline" size={18} color="#fff" />}
          />
        </View>
      )} */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { marginBottom: Spacing.md },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.light.text,
    letterSpacing: -0.3,
    marginBottom: Spacing.xs,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { color: Colors.light.textSecondary, fontSize: 13, fontWeight: '500' },
  imageWrapper: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.light.surface,
    ...Shadows.small,
    borderWidth: 1,
    borderColor: Colors.light.border,
    marginBottom: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: 260,
    backgroundColor: Colors.light.background,
  },
  contentText: {
    fontSize: 16,
    color: Colors.light.text,
    lineHeight: 24,
  },
  actions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xl },
  approve: { flex: 1, backgroundColor: Colors.light.success },
  reject: { flex: 1, backgroundColor: Colors.light.error },
  error: { color: Colors.light.error },
});
