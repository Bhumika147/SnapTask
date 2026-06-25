import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { formatDate } from '../../../util/helper';

// Premium neutral palette (matches other screens)
const PALETTE = {
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',           // dark charcoal for primary buttons
  success: '#10B981',
  warning: '#F59E0B',
  info: '#3B82F6',             // kept minimal for active status
  danger: '#EF4444',
  pendingBg: '#FFF3E0',
  completedBg: '#E8F5E9',
  activeBg: '#E3F2FD',
};

const TaskCard = ({ task, type }) => {
  const router = useRouter();

  const getStatusStyle = (status) => {
    switch (status) {
      case 'PENDING':
        return { bg: PALETTE.pendingBg, text: PALETTE.warning, icon: 'time-outline' };
      case 'COMPLETED':
        return { bg: PALETTE.completedBg, text: PALETTE.success, icon: 'checkmark-done-outline' };
      case 'ACTIVE':
        return { bg: PALETTE.activeBg, text: PALETTE.info, icon: 'rocket-outline' };
      default:
        return { bg: PALETTE.surfaceSoft, text: PALETTE.textMuted, icon: 'help-circle-outline' };
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'PENDING': return 'Pending';
      case 'COMPLETED': return 'Completed';
      case 'ACTIVE': return 'Active';
      default: return status;
    }
  };

  const formatCurrency = (amount) => {
    return `₹${amount?.toFixed(0) || '0'}`;
  };

  const statusStyle = getStatusStyle(task.status);

  return (
    <TouchableOpacity 
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => router.push(`/poster/tasks/${task.id}`)}
    >
      {/* Top subtle accent line (status color) */}
      <View style={[styles.accentLine, { backgroundColor: statusStyle.text }]} />

      <View style={styles.cardContent}>
        {/* Header: Title + Status Badge */}
        <View style={styles.headerRow}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{task.title}</Text>
            <Text style={styles.description} numberOfLines={2}>{task.description}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <Ionicons name={statusStyle.icon} size={12} color={statusStyle.text} />
            <Text style={[styles.statusText, { color: statusStyle.text }]}>{getStatusText(task.status)}</Text>
          </View>
        </View>

        {/* Category */}
        <View style={styles.categoryRow}>
          <Ionicons name="pricetag-outline" size={14} color={PALETTE.textMuted} />
          <Text style={styles.categoryText}>{task.category || 'General'}</Text>
        </View>

        {/* Metadata: Created, Deadline, Bids */}
        <View style={styles.metadataContainer}>
          <View style={styles.metadataRow}>
            <Ionicons name="calendar-outline" size={14} color={PALETTE.textMuted} />
            <Text style={styles.metadataText}>Created: {formatDate(task.createdAt)}</Text>
          </View>
          {task.deadline && (
            <View style={styles.metadataRow}>
              <Ionicons name="hourglass-outline" size={14} color={PALETTE.textMuted} />
              <Text style={styles.metadataText}>Deadline: {formatDate(task.deadline)}</Text>
            </View>
          )}
          <View style={styles.metadataRow}>
            <Ionicons name="people-outline" size={14} color={PALETTE.textMuted} />
            <Text style={styles.metadataText}>{task.bidsCount || 0} {task.bidsCount === 1 ? 'bid' : 'bids'}</Text>
          </View>
        </View>

        {/* Footer: Budget + Actions */}
        <View style={styles.footerRow}>
          <View style={styles.budgetContainer}>
            <Ionicons name="wallet-outline" size={18} color={PALETTE.success} />
            <Text style={styles.budgetText}>{formatCurrency(task.budget)}</Text>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.primaryButton}
              onPress={() => router.push(`/poster/tasks/${task.id}`)}
            >
              <Text style={styles.primaryButtonText}>View Details</Text>
              <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
            </TouchableOpacity>

            {(task.status === 'PENDING' || task.status === 'ACTIVE') && task.bidsCount > 0 && (
              <TouchableOpacity 
                style={styles.secondaryButton}
                onPress={() => router.push(`/poster/tasks/${task.id}/bids`)}
              >
                <Text style={styles.secondaryButtonText}>{task.bidsCount} Bids</Text>
              </TouchableOpacity>
            )}

            {task.status === 'COMPLETED' && (
              <TouchableOpacity style={styles.reviewButton}>
                <Text style={styles.reviewButtonText}>⭐ Review</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: PALETTE.surface,
    borderRadius: 28,
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 3,
    overflow: 'hidden',
  },
  accentLine: {
    height: 4,
    width: '100%',
  },
  cardContent: {
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: PALETTE.text,
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 14,
    color: PALETTE.textSub,
    lineHeight: 20,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  categoryText: {
    fontSize: 13,
    color: PALETTE.textSub,
    fontWeight: '500',
  },
  metadataContainer: {
    marginBottom: 16,
    gap: 8,
  },
  metadataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metadataText: {
    fontSize: 13,
    color: PALETTE.textSub,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  budgetContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: PALETTE.surfaceSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  budgetText: {
    fontSize: 16,
    fontWeight: '700',
    color: PALETTE.success,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryButton: {
    backgroundColor: PALETTE.accent,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 40,
    gap: 6,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  secondaryButton: {
    backgroundColor: PALETTE.surfaceSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: PALETTE.surfaceBorder,
  },
  secondaryButtonText: {
    color: PALETTE.textSub,
    fontWeight: '600',
    fontSize: 13,
  },
  reviewButton: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 40,
  },
  reviewButtonText: {
    color: PALETTE.warning,
    fontWeight: '600',
    fontSize: 13,
  },
});

export default TaskCard;