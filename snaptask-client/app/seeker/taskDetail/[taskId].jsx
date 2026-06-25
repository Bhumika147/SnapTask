import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState, useRef } from "react";
import CompletionRequestSheet from "../../../components/seeker/task/CompletionRequestSheet";
import {
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  StatusBar,
  Platform,
  Modal,
  ActivityIndicator,
  Animated
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { api } from "../../../util/requester";
import { useApi } from "../../../util/useApi";
import chatApi from "../../../util/chat-serviceApi";

const { width: screenWidth } = Dimensions.get('window');

// ─── Premium Atmospheric Palette (matches other screens) ───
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
  accent: '#1E293B',      // dark charcoal (no blue)
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
};

const TaskDetailScreen = () => {
  const router = useRouter();
  const { taskId } = useLocalSearchParams();
  const [taskData, setTaskData] = useState(null);
  const { request, isLoading, error } = useApi();
  const [showCompletionSheet, setShowCompletionSheet] = useState(false);
  const [isCreatingChat, setIsCreatingChat] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchTaskDetails();
  }, [taskId]);

  const fetchTaskDetails = async () => {
    try {
      const response = await request(api.get(`/seeker/tasks/${taskId}`));
      if (response.ok) {
        setTaskData(response.data);
      }
    } catch (err) {
      console.error("Error fetching task details:", err);
    }
  };

  const handleOpenChat = async () => {
    if (!taskData?.postedBy?.posterId) return;
    setIsCreatingChat(true);
    try {
      const result = await request(chatApi.post("/conversation", { receiverId: taskData.postedBy.posterId }));
      if (result.ok) {
        const conversationId = result.data.data;
        router.push({
          pathname: "/chat/[conversationId]",
          params: { conversationId: String(conversationId), name: taskData.postedBy?.name || "Poster" },
        });
      }
    } catch (err) {
      console.error("Error in handleOpenChat:", err);
    } finally {
      setIsCreatingChat(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator color={PALETTE.textSub} />
      </View>
    );
  }

  if (error || !taskData) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={PALETTE.danger} />
        <Text style={styles.errorText}>Failed to load task</Text>
        <TouchableOpacity onPress={fetchTaskDetails} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      {/* Atmospheric layered gradient */}
      <LinearGradient
        colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]}
        locations={[0, 0.5, 1]}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />

      {/* Ambient orbs */}
      <View style={styles.orbTopRight} />
      <View style={styles.orbBottomLeft} />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        {/* Header – minimal, no heavy background */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color={PALETTE.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{taskData.title}</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false }
          )}
        >
          {/* Main Info Card – organic shape */}
          <View style={styles.mainCard}>
            <View style={styles.statusRow}>
              <View style={[styles.statusBadge, { backgroundColor: '#F0FDF4' }]}>
                <View style={[styles.statusDot, { backgroundColor: PALETTE.success }]} />
                <Text style={[styles.statusText, { color: PALETTE.success }]}>{taskData.status}</Text>
              </View>
              <Text style={styles.postedTime}>Posted {taskData.postedTime}</Text>
            </View>

            <Text style={styles.taskTitle}>{taskData.title}</Text>
            
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Ionicons name="cash-outline" size={20} color={PALETTE.textSub} />
                <View style={styles.summaryTextContainer}>
                  <Text style={styles.summaryLabel}>Budget</Text>
                  <Text style={styles.summaryValue}>{taskData.budget}</Text>
                </View>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Ionicons name="calendar-outline" size={20} color={PALETTE.textSub} />
                <View style={styles.summaryTextContainer}>
                  <Text style={styles.summaryLabel}>Deadline</Text>
                  <Text style={styles.summaryValue}>{taskData.deadline}</Text>
                </View>
              </View>
            </View>

            {taskData.assignedToMe && (
              <TouchableOpacity
                style={[styles.chatButton, isCreatingChat && styles.disabledButton]}
                onPress={handleOpenChat}
                disabled={isCreatingChat}
              >
                {isCreatingChat ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <>
                    <Ionicons name="chatbubble-ellipses-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.chatButtonText}>Message Poster</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          {/* Description Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.descriptionText}>{taskData.description}</Text>
          </View>

          {/* Skills Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Required Skills</Text>
            <View style={styles.skillsRow}>
              {taskData.skills.map((skill, index) => (
                <View key={index} style={styles.skillBadge}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Poster Info Card – organic */}
          <View style={styles.posterCard}>
            <Text style={styles.sectionTitle}>About the Poster</Text>
            <View style={styles.posterHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarInitial}>{taskData.postedBy.name.charAt(0)}</Text>
              </View>
              <View style={styles.posterInfo}>
                <Text style={styles.posterName}>{taskData.postedBy.name}</Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={14} color={PALETTE.warning} />
                  <Text style={styles.ratingValue}>{taskData.postedBy.rating}</Text>
                  <Text style={styles.reviewCount}>({taskData.postedBy.reviews} reviews)</Text>
                </View>
              </View>
            </View>
            <View style={styles.posterStats}>
              <View style={styles.posterStatItem}>
                <Text style={styles.posterStatLabel}>Completed</Text>
                <Text style={styles.posterStatValue}>{taskData.postedBy.completedTasks} Tasks</Text>
              </View>
              <View style={styles.posterStatDivider} />
              <View style={styles.posterStatItem}>
                <Text style={styles.posterStatLabel}>Response</Text>
                <Text style={styles.posterStatValue}>{taskData.postedBy.responseTime}</Text>
              </View>
            </View>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Bottom Action Bar – refined */}
        <View style={styles.bottomBar}>
          {taskData.status?.toLowerCase() !== "completed" && (
            taskData.assignedToMe ? (
              <TouchableOpacity
                onPress={() => setShowCompletionSheet(true)}
                style={styles.primaryAction}
              >
                <Ionicons name="checkmark-done-circle" size={20} color="#FFFFFF" />
                <Text style={styles.primaryActionText}>Mark as Completed</Text>
              </TouchableOpacity>
            ) : !taskData.alredyMadebid ? (
              <TouchableOpacity
                onPress={() => router.push(`/seeker/biddigrequest/${taskData.id}`)}
                style={styles.primaryAction}
              >
                <Text style={styles.primaryActionText}>Submit Proposal</Text>
                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            ) : (
              <View style={styles.submittedBadge}>
                <Ionicons name="checkmark-circle" size={18} color={PALETTE.success} />
                <Text style={styles.submittedText}>Proposal Submitted</Text>
              </View>
            )
          )}
        </View>
      </SafeAreaView>

      {/* Completion Modal */}
     <Modal
  visible={showCompletionSheet}
  transparent={true}
  animationType="slide"
  onRequestClose={() => setShowCompletionSheet(false)}
>
  <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
    <View style={{ backgroundColor: 'white', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Complete Task</Text>
      <Text>Are you sure you want to mark this task as completed?</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 }}>
        <TouchableOpacity onPress={() => setShowCompletionSheet(false)} style={{ padding: 12, backgroundColor: '#E2E4F0', borderRadius: 12 }}>
          <Text>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {
          // handle completion
          setShowCompletionSheet(false);
        }} style={{ padding: 12, backgroundColor: '#1E293B', borderRadius: 12 }}>
          <Text style={{ color: 'white' }}>Confirm</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
</Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: PALETTE.bg,
  },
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: PALETTE.text,
    textAlign: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  mainCard: {
    backgroundColor: PALETTE.surface,
    borderRadius: 32,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 28,
    elevation: 3,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  postedTime: {
    fontSize: 12,
    color: PALETTE.textMuted,
    fontWeight: '500',
  },
  taskTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: PALETTE.text,
    marginBottom: 20,
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  summaryGrid: {
    flexDirection: 'row',
    marginBottom: 24,
    backgroundColor: PALETTE.surfaceSoft,
    borderRadius: 20,
    padding: 16,
  },
  summaryItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryTextContainer: {
    marginLeft: 12,
  },
  summaryLabel: {
    fontSize: 11,
    color: PALETTE.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '700',
    color: PALETTE.text,
  },
  summaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: PALETTE.surfaceBorder,
    marginHorizontal: 16,
  },
  chatButton: {
    backgroundColor: PALETTE.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 40,
    gap: 8,
  },
  chatButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: PALETTE.text,
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  descriptionText: {
    fontSize: 15,
    color: PALETTE.textSub,
    lineHeight: 24,
    fontWeight: '400',
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  skillBadge: {
    backgroundColor: PALETTE.surfaceSoft,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  skillText: {
    fontSize: 14,
    color: PALETTE.textSub,
    fontWeight: '500',
  },
  posterCard: {
    backgroundColor: PALETTE.surface,
    borderRadius: 32,
    padding: 24,
    marginBottom: 40,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 28,
    elevation: 3,
  },
  posterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: PALETTE.surfaceSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarInitial: {
    fontSize: 20,
    fontWeight: '700',
    color: PALETTE.textSub,
  },
  posterName: {
    fontSize: 17,
    fontWeight: '700',
    color: PALETTE.text,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingValue: {
    fontSize: 13,
    fontWeight: '700',
    color: PALETTE.text,
    marginLeft: 4,
  },
  reviewCount: {
    fontSize: 13,
    color: PALETTE.textMuted,
    marginLeft: 4,
  },
  posterStats: {
    flexDirection: 'row',
    backgroundColor: PALETTE.surfaceSoft,
    borderRadius: 20,
    padding: 16,
  },
  posterStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  posterStatDivider: {
    width: 1,
    height: '100%',
    backgroundColor: PALETTE.surfaceBorder,
  },
  posterStatLabel: {
    fontSize: 11,
    color: PALETTE.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  posterStatValue: {
    fontSize: 14,
    fontWeight: '700',
    color: PALETTE.text,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: PALETTE.surface,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    borderTopWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 5,
  },
  primaryAction: {
    backgroundColor: PALETTE.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 100,
    gap: 8,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  submittedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  submittedText: {
    color: PALETTE.success,
    fontWeight: '700',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.5)",
  },
  errorText: {
    fontSize: 16,
    color: PALETTE.textSub,
    marginVertical: 16,
  },
  retryButton: {
    backgroundColor: PALETTE.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 100,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
});

export default TaskDetailScreen;