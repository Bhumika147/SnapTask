import React from 'react';
import {
  View,
  Text,
  useWindowDimensions,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDate } from '../../../util/helper';
import { useRouter } from 'expo-router';
import { useApi } from '../../../util/useApi';
import chatApi from '../../../util/chat-serviceApi';

// Premium neutral palette
const PALETTE = {
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',        // dark charcoal
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
};

const TaskOverview = ({
  title,
  status,
  category,
  postedOn,
  deadline,
  assignedBidInfo,
}) => {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const { request, isLoading } = useApi();

  const handleOpenChat = async () => {
    const result = await request(
      chatApi.post("/conversation", { receiverId: assignedBidInfo?.seekerId })
    );
    if (!result.ok) {
      console.log(result.error);
      return;
    }
    const conversationId = result.data.data;
    router.push({
      pathname: "/chat/[conversationId]",
      params: { conversationId: String(conversationId), name: assignedBidInfo?.seekerName },
    });
  };

  const calculateTimeRemaining = () => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const timeDiff = deadlineDate - now;

    if (timeDiff <= 0) return { text: 'Deadline passed', color: PALETTE.danger };

    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days > 0) {
      return {
        text: `${days} day${days !== 1 ? 's' : ''} left`,
        color: days <= 1 ? PALETTE.warning : PALETTE.success,
      };
    }
    return {
      text: `${hours} hour${hours !== 1 ? 's' : ''} left`,
      color: hours <= 6 ? PALETTE.danger : PALETTE.warning,
    };
  };

  const calculateProgress = () => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const startDate = postedOn ? new Date(postedOn) : new Date();
    const total = deadlineDate - startDate;
    const elapsed = now - startDate;
    if (total <= 0) return 100;
    if (elapsed <= 0) return 0;
    if (elapsed >= total) return 100;
    return Math.round((elapsed / total) * 100);
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return PALETTE.danger;
    if (progress >= 80) return PALETTE.warning;
    if (progress >= 50) return PALETTE.info;
    return PALETTE.success;
  };

  const getStatusColor = () => {
    switch (status) {
      case 'active': return PALETTE.info;
      case 'pending': return PALETTE.warning;
      case 'completed': return PALETTE.success;
      default: return PALETTE.textMuted;
    }
  };

  const getCategoryColor = () => {
    const colors = {
      Design: '#8B5CF6',
      Development: '#06B6D4',
      Writing: '#F59E0B',
      Marketing: '#EC4899',
    };
    return colors[category] || PALETTE.textMuted;
  };

  const timeRemaining = calculateTimeRemaining();
  const progress = calculateProgress();
  const progressColor = getProgressColor(progress);
  const hasAssignedBid = !!assignedBidInfo?.seekerId;
  const statusColor = getStatusColor();
  const categoryColor = getCategoryColor();

  return (
    <View
      style={{
        backgroundColor: PALETTE.surface,
        borderRadius: 28,
        marginBottom: 20,
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.04,
        shadowRadius: 20,
        elevation: 3,
        overflow: 'hidden',
        width: width - 32,
        alignSelf: 'center',
      }}
    >
      {/* Top accent line (status color) */}
      <View style={{ height: 4, width: '100%', backgroundColor: statusColor }} />

      <View style={{ padding: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: PALETTE.surfaceSoft,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 12,
            }}
          >
            <Ionicons name="document-text-outline" size={22} color={PALETTE.textSub} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 20,
                fontWeight: '800',
                color: PALETTE.text,
                marginBottom: 6,
                letterSpacing: -0.3,
              }}
              numberOfLines={2}
            >
              {title}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <View
                style={{
                  backgroundColor: statusColor,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Ionicons name={status === 'active' ? 'rocket-outline' : status === 'pending' ? 'time-outline' : 'checkmark-done-outline'} size={12} color="#FFF" />
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#FFF', textTransform: 'uppercase' }}>
                  {status}
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: categoryColor,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 16,
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#FFF' }}>
                  {category}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View
          style={{
            backgroundColor: PALETTE.surfaceSoft,
            borderRadius: 20,
            padding: 16,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: PALETTE.textMuted }}>Posted On</Text>
              <Text style={{ fontSize: 13, fontWeight: '700', color: PALETTE.text }}>
                {postedOn ? formatDate(postedOn) : 'Recently'}
              </Text>
            </View>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: PALETTE.textMuted }}>Deadline</Text>
              <Text style={{ fontSize: 13, fontWeight: '700', color: PALETTE.text }}>
                {formatDate(deadline)}
              </Text>
            </View>
          </View>

          <View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: PALETTE.textMuted }}>Time Progress</Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: timeRemaining.color }}>
                {timeRemaining.text}
              </Text>
            </View>
            <View
              style={{
                height: 6,
                backgroundColor: PALETTE.surfaceBorder,
                borderRadius: 3,
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  height: '100%',
                  width: `${progress}%`,
                  backgroundColor: progressColor,
                }}
              />
            </View>
          </View>

          {hasAssignedBid && (
            <View style={{ marginTop: 16 }}>
              <TouchableOpacity
                activeOpacity={0.85}
                disabled={isLoading}
                onPress={handleOpenChat}
                style={{
                  backgroundColor: PALETTE.accent,
                  paddingVertical: 12,
                  borderRadius: 40,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  opacity: isLoading ? 0.7 : 1,
                }}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={18} color="#FFF" />
                <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 14 }}>
                  {isLoading ? 'Opening chat...' : `Message ${assignedBidInfo?.seekerName}`}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default TaskOverview;