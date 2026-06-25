import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, Dimensions, ActivityIndicator, StatusBar,StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApi } from "../../../util/useApi";
import { api } from "../../../util/requester";
import { RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Premium neutral palette (matches other screens)
const PALETTE = {
  bg: '#F8FAFF',
  gradientA: '#F8FAFF',
  gradientB: '#EEF1FF',
  gradientC: '#E8ECF8',
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',
  success: '#10B981',
  warning: '#F59E0B',
  info: '#3B82F6',        // kept minimal for bid
  danger: '#EF4444',
  bidBg: '#E3F2FD',
  completedBg: '#E8F5E9',
  defaultBg: '#F1F2F6',
};

const NotificationsTab = () => {
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { request, data, isLoading, error } = useApi();
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = async () => {
    await request(api.get("/poster/profile/notifications"));
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    if (data) setNotifications(data);
  }, [data]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const handleNotificationPress = (notification) => {
    setSelectedNotification(notification);
    setModalVisible(true);
  };

  const getNotificationConfig = (type) => {
    switch (type) {
      case 'bid':
        return {
          icon: 'hand-left-outline',
          gradient: [PALETTE.info, PALETTE.info],
          bg: PALETTE.bidBg,
          title: 'New Bid',
          subtitle: ' wants to work on your task'
        };
      case 'completed':
        return {
          icon: 'checkmark-done-circle-outline',
          gradient: [PALETTE.success, PALETTE.success],
          bg: PALETTE.completedBg,
          title: 'Task Completed',
          subtitle: ' has completed your task'
        };
      default:
        return {
          icon: 'notifications-outline',
          gradient: [PALETTE.textMuted, PALETTE.textMuted],
          bg: PALETTE.defaultBg,
          title: 'Notification',
          subtitle: ''
        };
    }
  };

  // Loading State
  if (isLoading && !refreshing) {
    return (
      <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
        <LinearGradient
          colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
        />
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={PALETTE.textSub} />
          <Text style={{ marginTop: 12, color: PALETTE.textMuted }}>Loading notifications...</Text>
        </SafeAreaView>
      </View>
    );
  }

  // Error State
  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
        <LinearGradient colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]} style={StyleSheet.absoluteFill} />
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }}>
          <Ionicons name="alert-circle-outline" size={64} color={PALETTE.danger} />
          <Text style={{ fontSize: 18, fontWeight: '700', color: PALETTE.text, marginTop: 16, textAlign: 'center' }}>
            Failed to load notifications
          </Text>
          <Text style={{ fontSize: 14, color: PALETTE.textSub, marginTop: 8, textAlign: 'center' }}>
            {error.message || 'Please try again later'}
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: PALETTE.accent, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 40, marginTop: 24 }}
            onPress={loadNotifications}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Try Again</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    );
  }

  // Empty State
  if (!isLoading && (!notifications || notifications.length === 0)) {
    return (
      <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
        <LinearGradient colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]} style={StyleSheet.absoluteFill} />
        <View style={styles.orbTopRight} />
        <View style={styles.orbBottomLeft} />
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <SafeAreaView style={{ flex: 1 }}>
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Notifications</Text>
              <Text style={styles.headerSubtitle}>Bids and task updates</Text>
            </View>
            <TouchableOpacity style={styles.refreshButton} onPress={loadNotifications}>
              <Ionicons name="refresh-outline" size={22} color={PALETTE.text} />
            </TouchableOpacity>
          </View>
          <ScrollView
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PALETTE.textSub} />}
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingBottom: 100 }}
          >
            <View style={{ alignItems: 'center', paddingHorizontal: 32 }}>
              <Ionicons name="notifications-off-outline" size={80} color={PALETTE.textMuted} />
              <Text style={{ fontSize: 22, fontWeight: '700', color: PALETTE.text, marginTop: 20, textAlign: 'center' }}>
                No notifications yet
              </Text>
              <Text style={{ fontSize: 14, color: PALETTE.textSub, marginTop: 8, textAlign: 'center' }}>
                When you receive bids or task updates, they'll appear here
              </Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  // Main Content
  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      <LinearGradient colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]} style={StyleSheet.absoluteFill} />
      <View style={styles.orbTopRight} />
      <View style={styles.orbBottomLeft} />
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Notifications</Text>
            <Text style={styles.headerSubtitle}>{notifications.length} updates</Text>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={loadNotifications}>
            <Ionicons name="refresh-outline" size={22} color={PALETTE.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PALETTE.textSub} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          <View style={{ paddingHorizontal: 20, paddingTop: 8, gap: 16 }}>
            {notifications.map((notification, index) => {
              const config = getNotificationConfig(notification.type?.toLowerCase());
              return (
                <TouchableOpacity
                  key={notification.id || index}
                  style={styles.notificationCard}
                  onPress={() => handleNotificationPress(notification)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.cardAccent, { backgroundColor: config.gradient[0] }]} />
                  <View style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                      <View style={[styles.iconContainer, { backgroundColor: config.bg }]}>
                        <Ionicons name={config.icon} size={22} color={config.gradient[0]} />
                      </View>
                      <View style={styles.cardHeaderText}>
                        <Text style={styles.cardTitle}>{config.title}</Text>
                        <Text style={styles.cardTime}>{notification.time || 'Recently'}</Text>
                      </View>
                    </View>
                    <Text style={styles.cardMessage}>
                      <Text style={{ fontWeight: '700', color: PALETTE.text }}>{notification.seekerName || 'Someone'}</Text>
                      {config.subtitle}
                    </Text>
                    <View style={styles.taskChip}>
                      <Text style={styles.taskChipText}>“{notification.taskTitle || 'Unknown Task'}”</Text>
                    </View>
                    {notification.type === 'bid' && (
                      <View style={styles.bidFooter}>
                        <Ionicons name="cash-outline" size={16} color={PALETTE.success} />
                        <Text style={styles.bidText}>{notification.bidAmount || 'N/A'}</Text>
                        <View style={styles.newBadge}>
                          <Text style={styles.newBadgeText}>NEW</Text>
                        </View>
                      </View>
                    )}
                    {notification.type === 'completed' && (
                      <View style={styles.completedFooter}>
                        <Ionicons name="checkmark-done-circle-outline" size={16} color={PALETTE.success} />
                        <Text style={styles.completedText}>Completed</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Modal (redesigned premium bottom sheet) */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <TouchableOpacity style={styles.modalClose} onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={22} color={PALETTE.textMuted} />
            </TouchableOpacity>
            {selectedNotification && (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                <View style={styles.modalBody}>
                  <View style={styles.modalHeader}>
                    <View style={styles.modalIconContainer}>
                      <Ionicons
                        name={getNotificationConfig(selectedNotification.type?.toLowerCase()).icon}
                        size={28}
                        color="#FFFFFF"
                      />
                    </View>
                    <View style={{ flex: 1, marginLeft: 16 }}>
                      <Text style={styles.modalTitle}>
                        {getNotificationConfig(selectedNotification.type?.toLowerCase()).title}
                      </Text>
                      <Text style={styles.modalTime}>{selectedNotification.time || 'Recently'}</Text>
                    </View>
                  </View>

                  <View style={styles.seekerCard}>
                    <View style={styles.seekerAvatar}>
                      <Text style={styles.seekerInitial}>{selectedNotification.seekerName?.charAt(0) || 'U'}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.seekerName}>{selectedNotification.seekerName || 'Unknown User'}</Text>
                      <View style={styles.seekerStats}>
                        <Ionicons name="star" size={14} color={PALETTE.warning} />
                        <Text style={styles.seekerStatText}>{selectedNotification.seekerRating || '0'} rating</Text>
                        <Ionicons name="checkmark-done-circle-outline" size={14} color={PALETTE.success} />
                        <Text style={styles.seekerStatText}>{selectedNotification.completedTasks || 0} tasks</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.taskCard}>
                    <Text style={styles.taskCardLabel}>Task</Text>
                    <Text style={styles.taskCardTitle}>{selectedNotification.taskTitle || 'Unknown Task'}</Text>
                    {selectedNotification.type === 'bid' && (
                      <View style={styles.bidRow}>
                        <View>
                          <Text style={styles.bidLabel}>Proposed Budget</Text>
                          <Text style={styles.bidValue}>{selectedNotification.bidAmount || 'N/A'}</Text>
                        </View>
                        <View>
                          <Text style={styles.bidLabel}>Timeline</Text>
                          <Text style={styles.bidValue}>{selectedNotification.timeline || 'No timeline'}</Text>
                        </View>
                      </View>
                    )}
                  </View>

                  <View style={styles.messageCard}>
                    <Text style={styles.messageLabel}>Message from seeker</Text>
                    <Text style={styles.messageText}>“{selectedNotification.message || 'No message provided'}”</Text>
                  </View>

                  <View style={styles.modalActions}>
                    {selectedNotification.type === 'bid' && (
                      <>
                        <TouchableOpacity style={styles.declineButton} onPress={() => setModalVisible(false)}>
                          <Text style={styles.declineButtonText}>Decline</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.acceptButton} onPress={() => setModalVisible(false)}>
                          <Text style={styles.acceptButtonText}>Accept Bid</Text>
                        </TouchableOpacity>
                      </>
                    )}
                    {selectedNotification.type === 'completed' && (
                      <TouchableOpacity style={styles.reviewButton} onPress={() => setModalVisible(false)}>
                        <Text style={styles.reviewButtonText}>Review Work</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  orbTopRight: {
    position: 'absolute',
    top: -80,
    right: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#6366F1',
    opacity: 0.07,
  },
  orbBottomLeft: {
    position: 'absolute',
    bottom: -100,
    left: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#4338CA',
    opacity: 0.05,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: PALETTE.text,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: PALETTE.textSub,
    fontWeight: '500',
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PALETTE.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },
  notificationCard: {
    backgroundColor: PALETTE.surface,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 3,
  },
  cardAccent: {
    height: 4,
    width: '100%',
  },
  cardContent: {
    padding: 18,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: PALETTE.text,
    marginBottom: 2,
  },
  cardTime: {
    fontSize: 12,
    color: PALETTE.textMuted,
  },
  cardMessage: {
    fontSize: 14,
    color: PALETTE.textSub,
    lineHeight: 20,
    marginBottom: 10,
  },
  taskChip: {
    backgroundColor: PALETTE.surfaceSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  taskChipText: {
    fontSize: 12,
    color: PALETTE.textSub,
    fontStyle: 'italic',
  },
  bidFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bidText: {
    fontSize: 14,
    fontWeight: '700',
    color: PALETTE.success,
  },
  newBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    marginLeft: 8,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: PALETTE.warning,
  },
  completedFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  completedText: {
    fontSize: 14,
    fontWeight: '600',
    color: PALETTE.success,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: PALETTE.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 12,
    paddingBottom: 20,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: PALETTE.surfaceBorder,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalClose: {
    position: 'absolute',
    right: 20,
    top: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: PALETTE.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  modalBody: {
    paddingHorizontal: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PALETTE.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: PALETTE.text,
    letterSpacing: -0.5,
  },
  modalTime: {
    fontSize: 13,
    color: PALETTE.textMuted,
    marginTop: 2,
  },
  seekerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PALETTE.surfaceSoft,
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
  },
  seekerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: PALETTE.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  seekerInitial: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  seekerName: {
    fontSize: 16,
    fontWeight: '700',
    color: PALETTE.text,
    marginBottom: 4,
  },
  seekerStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  seekerStatText: {
    fontSize: 12,
    color: PALETTE.textSub,
    fontWeight: '500',
  },
  taskCard: {
    backgroundColor: PALETTE.surfaceSoft,
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
  },
  taskCardLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: PALETTE.textMuted,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  taskCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: PALETTE.text,
    marginBottom: 12,
  },
  bidRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: PALETTE.surfaceBorder,
  },
  bidLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: PALETTE.textMuted,
    marginBottom: 4,
  },
  bidValue: {
    fontSize: 16,
    fontWeight: '700',
    color: PALETTE.text,
  },
  messageCard: {
    backgroundColor: '#F8FAFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
  },
  messageLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: PALETTE.textMuted,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  messageText: {
    fontSize: 15,
    color: PALETTE.textSub,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  declineButton: {
    flex: 1,
    backgroundColor: PALETTE.surfaceSoft,
    paddingVertical: 14,
    borderRadius: 40,
    alignItems: 'center',
  },
  declineButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: PALETTE.textSub,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: PALETTE.accent,
    paddingVertical: 14,
    borderRadius: 40,
    alignItems: 'center',
  },
  acceptButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  reviewButton: {
    flex: 1,
    backgroundColor: PALETTE.success,
    paddingVertical: 14,
    borderRadius: 40,
    alignItems: 'center',
  },
  reviewButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default NotificationsTab;