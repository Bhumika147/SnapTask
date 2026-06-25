import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
  Platform,
  StatusBar,
  TouchableWithoutFeedback
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useApi } from '../../../util/useApi';
import { api } from '../../../util/requester';
import StatusModal from '../../../components/common/StatusModal';
import { useAuth } from '../../_layout';
import { SafeAreaView } from 'react-native-safe-area-context';

// ─── Premium Atmospheric Palette (matches Login) ───
const PALETTE = {
  bg: '#F8FAFF',
  gradientA: '#F8FAFF',
  gradientB: '#EEF1FF',
  gradientC: '#E8ECF8',
  surface: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  accent: '#4338CA',
  accentSoft: '#6366F1',
  accentGhost: 'rgba(67,56,202,0.06)',
  cta: '#1E1B4B',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  bidGrad: ['#6366F1', '#4338CA'],
  updateGrad: ['#10B981', '#059669'],
};

const Notifications = () => {
  const router = useRouter();
  const { request, isLoading, error } = useApi();
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const { userData } = useAuth();

  const [modalConfig, setModalConfig] = useState({
    visible: false,
    status: '',
    title: '',
    message: '',
    primaryActionLabel: 'OK'
  });

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await request(api.get('/seeker/profile/notifications'));
      if (response.ok) setNotifications(response.data);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchNotifications();
    setRefreshing(false);
  }, []);

  const handleNotificationPress = (notification) => {
    setSelectedNotification(notification);
    setModalVisible(true);
  };

  const getNotificationConfig = (type) => {
    switch (type) {
      case 'bid':
        return { icon: 'briefcase', gradient: PALETTE.bidGrad, title: 'New Opportunity' };
      case 'update':
        return { icon: 'refresh', gradient: PALETTE.updateGrad, title: 'Task Update' };
      default:
        return { icon: 'notifications', gradient: [PALETTE.textMuted, PALETTE.textSub], title: 'Notification' };
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'Recently';
    const now = new Date();
    const notificationTime = new Date(timestamp);
    const diffInHours = Math.floor((now - notificationTime) / (1000 * 60 * 60));
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      {/* Atmospheric layered gradient (same as Login) */}
      <LinearGradient
        colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]}
        locations={[0, 0.5, 1]}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />

      {/* Ambient light orb — top right */}
      <View style={{
        position: 'absolute',
        top: -80,
        right: -60,
        width: 260,
        height: 260,
        borderRadius: 130,
        backgroundColor: PALETTE.accentSoft,
        opacity: 0.07,
      }} />

      {/* Ambient light orb — bottom left */}
      <View style={{
        position: 'absolute',
        bottom: -100,
        left: -80,
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: PALETTE.accent,
        opacity: 0.05,
      }} />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greetingText}>Alerts & Updates</Text>
            <Text style={styles.headerTitle}>Notifications</Text>
          </View>
          <TouchableOpacity 
            onPress={fetchNotifications}
            style={styles.refreshBtn}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={PALETTE.text} />
            ) : (
              <Ionicons name="refresh-outline" size={20} color={PALETTE.text} />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PALETTE.accentSoft} />
          }
        >
          {notifications.length === 0 && !isLoading ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="notifications-off-outline" size={32} color={PALETTE.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>All caught up</Text>
              <Text style={styles.emptySub}>You don't have any new notifications at the moment.</Text>
            </View>
          ) : (
            notifications.map((notif) => {
              const config = getNotificationConfig(notif.type);
              return (
                <TouchableOpacity
                  key={notif.id}
                  style={styles.notifCard}
                  onPress={() => handleNotificationPress(notif)}
                  activeOpacity={0.7}
                >
                  {/* Left accent bar - gradient vertical line */}
                  <LinearGradient
                    colors={config.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={styles.accentBar}
                  />
                  
                  <View style={styles.cardInner}>
                    <View style={styles.iconWrapper}>
                      <LinearGradient
                        colors={config.gradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.notifIcon}
                      >
                        <Ionicons name={config.icon} size={16} color="#FFF" />
                      </LinearGradient>
                    </View>
                    
                    <View style={styles.contentArea}>
                      <View style={styles.titleRow}>
                        <Text style={styles.notifTypeTitle}>{config.title}</Text>
                        <Text style={styles.notifTime}>{formatTime(notif.timestamp || notif.time)}</Text>
                      </View>
                      <Text style={styles.notifMessage}>
                        <Text style={styles.posterName}>{notif.posterName}</Text> {notif.type === 'bid' ? 'posted a new task' : 'updated the task'}
                      </Text>
                      <View style={styles.taskChip}>
                        <Text style={styles.taskTitleText} numberOfLines={1}>“{notif.taskTitle}”</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Modal (unchanged, same as before) */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
            <View style={{ flex: 1 }} />
          </TouchableWithoutFeedback>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            {selectedNotification && (
              <View style={styles.modalBody}>
                <View style={styles.modalHeaderRow}>
                  <LinearGradient
                    colors={getNotificationConfig(selectedNotification.type).gradient}
                    style={styles.modalLargeIcon}
                  >
                    <Ionicons name={getNotificationConfig(selectedNotification.type).icon} size={28} color="#FFF" />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalTitle}>{getNotificationConfig(selectedNotification.type).title}</Text>
                    <Text style={styles.modalTime}>{formatTime(selectedNotification.timestamp || selectedNotification.time)}</Text>
                  </View>
                </View>

                <View style={styles.modalInfoBox}>
                  <Text style={styles.modalTaskTitle}>{selectedNotification.taskTitle}</Text>
                  <Text style={styles.modalMessage}>{selectedNotification.message}</Text>
                  
                  {selectedNotification.type === 'bid' && (
                    <View style={styles.bidDetails}>
                      <View style={styles.bidDetailItem}>
                        <Text style={styles.bidDetailLabel}>Budget</Text>
                        <Text style={styles.bidDetailValue}>{selectedNotification.budget}</Text>
                      </View>
                      <View style={styles.bidDetailItem}>
                        <Text style={styles.bidDetailLabel}>Deadline</Text>
                        <Text style={styles.bidDetailValue}>{selectedNotification.deadline}</Text>
                      </View>
                    </View>
                  )}
                </View>

                {selectedNotification.type === 'bid' && (
                  <TouchableOpacity
                    style={styles.modalActionBtn}
                    onPress={() => {
                      setModalVisible(false);
                      router.push(`/seeker/taskDetail/${selectedNotification.taskId}`);
                    }}
                  >
                    <Text style={styles.modalActionText}>View Full Details</Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFF" />
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        </View>
      </Modal>

      <StatusModal
        visible={modalConfig.visible}
        onClose={() => setModalConfig({ ...modalConfig, visible: false })}
        status={modalConfig.status}
        title={modalConfig.title}
        message={modalConfig.message}
        primaryActionLabel={modalConfig.primaryActionLabel}
        onPrimaryAction={() => setModalConfig({ ...modalConfig, visible: false })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 20,
  },
  greetingText: {
    fontSize: 14,
    fontWeight: '500',
    color: PALETTE.textSub,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: PALETTE.text,
    letterSpacing: -0.5,
  },
  refreshBtn: {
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
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 120,
  },
  emptyIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: PALETTE.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: PALETTE.text,
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 14,
    color: PALETTE.textSub,
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 20,
  },
  // Notification card – distinct from task cards
  notifCard: {
    backgroundColor: PALETTE.surface,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    elevation: 2,
    position: 'relative',
    overflow: 'hidden',
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  cardInner: {
    flexDirection: 'row',
    padding: 16,
    paddingLeft: 20, // leave space for accent bar
  },
  iconWrapper: {
    marginRight: 14,
    alignSelf: 'flex-start',
  },
  notifIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentArea: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notifTypeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: PALETTE.text,
  },
  notifTime: {
    fontSize: 11,
    color: PALETTE.textMuted,
    fontWeight: '500',
  },
  notifMessage: {
    fontSize: 14,
    color: PALETTE.textSub,
    lineHeight: 20,
    marginBottom: 6,
  },
  posterName: {
    fontWeight: '700',
    color: PALETTE.text,
  },
  taskChip: {
    backgroundColor: PALETTE.accentGhost,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  taskTitleText: {
    fontSize: 12,
    color: PALETTE.accentSoft,
    fontWeight: '600',
    fontStyle: 'italic',
  },
  // Modal styles (unchanged from previous premium version)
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
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 5,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: PALETTE.surfaceBorder,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 24,
  },
  modalBody: {
    paddingHorizontal: 24,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalLargeIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: PALETTE.text,
    letterSpacing: -0.5,
  },
  modalTime: {
    fontSize: 14,
    color: PALETTE.textMuted,
    fontWeight: '500',
    marginTop: 4,
  },
  modalInfoBox: {
    backgroundColor: PALETTE.bg,
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: PALETTE.surfaceBorder,
  },
  modalTaskTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: PALETTE.text,
    marginBottom: 12,
  },
  modalMessage: {
    fontSize: 15,
    color: PALETTE.textSub,
    lineHeight: 24,
  },
  bidDetails: {
    flexDirection: 'row',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: PALETTE.surfaceBorder,
  },
  bidDetailItem: {
    flex: 1,
  },
  bidDetailLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: PALETTE.textMuted,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  bidDetailValue: {
    fontSize: 16,
    fontWeight: '700',
    color: PALETTE.text,
  },
  modalActionBtn: {
    backgroundColor: PALETTE.cta,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 100,
    gap: 12,
    shadowColor: PALETTE.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  modalActionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default Notifications;