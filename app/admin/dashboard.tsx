import { Button } from '@/components/ui/Button';
import { BorderRadius, Colors, Shadows, Spacing } from '@/constants/theme';
import { adminService, Reporter } from '@/services/adminService';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';

export default function AdminDashboard() {
  const router = useRouter();
  const navigation = useNavigation();
  const [reporters, setReporters] = useState<Reporter[]>([]);
  const [stats, setStats] = useState({ totalReporters: 0, pending: 0, approved: 0 });
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [reportersData, pendingNews, approvedNews] = await Promise.all([
        adminService.getReporters(),
        adminService.getNewsByStatus('pending'),
        adminService.getNewsByStatus('approved')
      ]);

      setReporters(reportersData);
      setStats({
        totalReporters: reportersData.filter(r => r.status === 'active').length,
        pending: pendingNews.length,
        approved: approvedNews.length
      });
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const handleToggleStatus = async (reporter: Reporter) => {
    try {
      const result = await adminService.toggleReporterStatus(reporter.id);
      // Alert.alert('Success', result.message);
      loadData(); // Refresh list without alert for smoother UX
    } catch (error) {
      Alert.alert('Error', 'Failed to update status');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.light.background} />
      
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Overview & Management</Text>
      </View>

      {/* Tabs / Navigation */}
      <View style={styles.navTabs}>
        <Pressable style={[styles.navTab, styles.activeNavTab]}>
          <Ionicons name="people" size={18} color={Colors.light.primary} />
          <Text style={styles.activeNavTabText}>Reporters</Text>
        </Pressable>
        <Pressable 
          style={styles.navTab}
          onPress={() => navigation.navigate('admin/approvals' as never)}
        >
          <Ionicons name="documents-outline" size={18} color={Colors.light.textSecondary} />
          <Text style={styles.navTabText}>Approvals</Text>
        </Pressable>
      </View>

      {/* Metrics */}
      <View style={styles.cardRow}>
        <Metric 
          title="Active Reporters" 
          value={stats.totalReporters.toString()} 
          icon="people-circle"
          color={Colors.light.primary}
        />
        <Metric 
          title="Pending Reviews" 
          value={stats.pending.toString()} 
          icon="time"
          color={Colors.light.accent}
        />
        <Metric 
          title="Published" 
          value={stats.approved.toString()} 
          icon="checkmark-circle"
          color={Colors.light.success}
        />
      </View>

      {/* Reporter management */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Reporter List</Text>
            <Text style={styles.sectionSubtitle}>Manage access and accounts</Text>
          </View>
          <Button
            title="Add New"
            onPress={() => router.push('/register-reporter')}
            style={styles.addButton}
            textStyle={styles.addButtonText}
            icon={<Ionicons name="add" size={16} color="#FFF" />}
          />
        </View>

        {/* Reporter List */}
        <View style={styles.listContainer}>
          {reporters.map((reporter) => (
            <View key={reporter.id} style={styles.reporterCard}>
              <View style={styles.reporterInfo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{reporter.username.charAt(0).toUpperCase()}</Text>
                </View>
                <View>
                  <Text style={styles.reporterName}>{reporter.username}</Text>
                  <Text style={styles.reporterEmail}>{reporter.email}</Text>
                </View>
              </View>
              
              <View style={styles.reporterActions}>
                <View style={styles.dateContainer}>
                  <Ionicons name="calendar-outline" size={12} color={Colors.light.textSecondary} />
                  <Text style={styles.dateText}>
                    {new Date(reporter.created_at).toLocaleDateString()}
                  </Text>
                </View>
                
                <Pressable 
                  style={[
                    styles.statusBadge, 
                    reporter.status === 'active' ? styles.statusActive : styles.statusInactive
                  ]}
                  onPress={() => handleToggleStatus(reporter)}
                >
                  <Text style={[
                    styles.statusText,
                    reporter.status === 'active' ? styles.statusTextActive : styles.statusTextInactive
                  ]}>
                    {reporter.status === 'active' ? 'Active' : 'Inactive'}
                  </Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

/* -------------------- Metric Card -------------------- */
const Metric = ({ title, value, icon, color }: { title: string; value: string; icon: any; color: string }) => (
  <View style={styles.metric}>
    <View style={[styles.metricIcon, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricTitle}>{title}</Text>
    </View>
  </View>
);

/* -------------------- Styles -------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: Spacing.lg,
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
  navTabs: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
    backgroundColor: Colors.light.surface,
    padding: 4,
    borderRadius: BorderRadius.lg,
    ...Shadows.small,
  },
  navTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    gap: 8,
  },
  activeNavTab: {
    backgroundColor: Colors.light.background,
    ...Shadows.small,
  },
  navTabText: {
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  activeNavTabText: {
    fontWeight: '700',
    color: Colors.light.primary,
  },
  cardRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  metric: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.light.surface,
    ...Shadows.small,
    gap: Spacing.md,
    minHeight: 110,
  },
  metricIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.light.text,
  },
  metricTitle: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    fontWeight: '600',
  },
  section: {
    gap: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  addButton: {
    minHeight: 36,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  addButtonText: {
    fontSize: 14,
  },
  listContainer: {
    gap: Spacing.md,
  },
  reporterCard: {
    backgroundColor: Colors.light.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    ...Shadows.small,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reporterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.light.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.primary,
  },
  reporterName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.light.text,
  },
  reporterEmail: {
    fontSize: 13,
    color: Colors.light.textSecondary,
  },
  reporterActions: {
    alignItems: 'flex-end',
    gap: 8,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: Colors.light.textSecondary,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.round,
    minWidth: 70,
    alignItems: 'center',
  },
  statusActive: {
    backgroundColor: Colors.light.success + '20', // 20% opacity
  },
  statusInactive: {
    backgroundColor: Colors.light.textSecondary + '20',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusTextActive: {
    color: Colors.light.success,
  },
  statusTextInactive: {
    color: Colors.light.textSecondary,
  },
});
