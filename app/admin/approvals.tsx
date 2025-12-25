import { API_URL } from '@/config/api';
import { BorderRadius, Colors, Shadows, Spacing } from '@/constants/theme';
import { AdminNewsItem, adminService } from '@/services/adminService';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';

const TABS = ['pending', 'approved', 'rejected'] as const;

export default function Approvals() {
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>('pending');
  const [news, setNews] = useState<AdminNewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const router = useRouter();

  const loadNews = async () => {
    setLoading(true);
    try {
      const data = await adminService.getNewsByStatus(activeTab);
      setNews(data);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to load news');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, [activeTab]);

  const handleApprove = async (id: number) => {
    try {
      await adminService.approveNews(id);
      loadNews();
    } catch (error) {
      Alert.alert('Error', 'Failed to approve news');
    }
  };

  const handleReject = async (id: number) => {
    try {
      await adminService.rejectNews(id);
      loadNews();
    } catch (error) {
      Alert.alert('Error', 'Failed to reject news');
    }
  };
  
  const handleDelete = async (id: number) => {
    Alert.alert(
      'Delete Article',
      'This action is permanent. Deleted items cannot be retrieved.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminService.deleteNews(id);
              Alert.alert('Deleted', 'The article has been deleted.');
              loadNews();
            } catch (error: any) {
              const msg = error?.response?.data?.detail || 'Failed to delete news';
              Alert.alert('Error', msg);
            }
          },
        },
      ]
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return 'time-outline';
      case 'approved': return 'checkmark-circle-outline';
      case 'rejected': return 'close-circle-outline';
      default: return 'help-circle-outline';
    }
  };

  const renderItem = ({ item }: { item: AdminNewsItem }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.heading}>{item.heading}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="person-circle-outline" size={14} color={Colors.light.textSecondary} />
            <Text style={styles.meta}>
              {item.created_by} • {new Date(item.created_at).toLocaleDateString()}
            </Text>
          </View>
        </View>
        <View style={[styles.statusBadge, 
          item.status === 'approved' ? styles.badgeApproved : 
          item.status === 'rejected' ? styles.badgeRejected : styles.badgePending
        ]}>
          <Ionicons name={getStatusIcon(item.status)} size={14} color={item.status === 'pending' ? Colors.light.text : '#fff'} />
          <Text style={[styles.statusText, item.status === 'pending' && { color: Colors.light.text }]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </View>

      <Text numberOfLines={3} style={styles.content}>{item.content}</Text>
      
      {item.image && (
        <Image
          source={{ uri: item.image.startsWith('http') ? item.image : `${API_URL}/${item.image}` }}
          style={styles.newsImage}
          contentFit="contain"
          transition={200}
        />
      )}

      <View style={styles.actions}>
        <Pressable
          style={styles.readButton}
          onPress={() => router.push(`/admin/news-detail?id=${item.id}`)}
        >
          <Ionicons name="book-outline" size={16} color={Colors.light.primary} style={{ marginRight: 6 }} />
          <Text style={styles.readButtonText}>Read Full</Text>
        </Pressable>
      </View>

      {activeTab === 'pending' && (
        <View style={styles.actions}>
          <Pressable
            style={styles.approveButton}
            onPress={() => handleApprove(item.id)}
          >
            <Ionicons name="checkmark-circle-outline" size={18} color="#fff" style={{ marginRight: 6 }} />
            <Text style={styles.actionText}>Approve</Text>
          </Pressable>

          <Pressable
            style={styles.rejectButton}
            onPress={() => handleReject(item.id)}
          >
             <Ionicons name="close-circle-outline" size={18} color="#fff" style={{ marginRight: 6 }} />
            <Text style={styles.actionText}>Reject</Text>
          </Pressable>
        </View>
      )}
      
      {/* {activeTab === 'approved' && (
        <View style={styles.actions}>
          <Pressable
            style={styles.rejectButton}
            onPress={() => handleDelete(item.id)}
          >
            <Ionicons name="trash-outline" size={18} color="#fff" style={{ marginRight: 6 }} />
            <Text style={styles.actionText}>Delete</Text>
          </Pressable>
        </View>
      )} */}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.light.background} />
      
      <View style={styles.header}>
        <Text style={styles.title}>Review Queue</Text>
        <Text style={styles.subtitle}>Process content submissions</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {TABS.map(tab => (
          <Pressable 
            key={tab} 
            onPress={() => setActiveTab(tab)}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
          >
             <Ionicons 
                name={getStatusIcon(tab)} 
                size={16} 
                color={activeTab === tab ? Colors.light.primary : Colors.light.textSecondary} 
                style={{ marginRight: 6 }}
             />
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
        </View>
      ) : (
        <FlatList
          data={news}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="file-tray-outline" size={48} color={Colors.light.tabIconDefault} />
              <Text style={styles.emptyText}>No {activeTab} items found.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.light.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  tabsContainer: { 
    flexDirection: 'row', 
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    backgroundColor: Colors.light.surface,
    padding: 4,
    borderRadius: BorderRadius.lg,
    ...Shadows.small,
  },
  tab: { 
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10, 
    borderRadius: BorderRadius.md,
  },
  activeTab: { 
    backgroundColor: Colors.light.background,
    ...Shadows.small,
  },
  tabText: { 
    color: Colors.light.textSecondary,
    fontWeight: '600',
    fontSize: 14,
  },
  activeTabText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    ...Shadows.small,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 4,
    paddingRight: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  meta: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.round,
    gap: 4,
  },
  badgePending: {
    backgroundColor: Colors.light.accent,
  },
  badgeApproved: {
    backgroundColor: Colors.light.success,
  },
  badgeRejected: {
    backgroundColor: Colors.light.error,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    fontSize: 15,
    color: Colors.light.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.md,
  },
  newsImage: {
    width: '100%',
    height: 240,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    backgroundColor: Colors.light.surface,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  readButton: {
    flex: 1,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: Colors.light.primary,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.background,
  },
  readButtonText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  approveButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.light.success,
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.small,
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.light.error,
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.small,
  },
  actionText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.md,
  },
  emptyText: {
    color: Colors.light.textSecondary,
    fontSize: 16,
  },
});
