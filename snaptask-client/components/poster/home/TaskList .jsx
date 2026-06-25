import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useApi } from "../../../util/useApi";
import { api } from "../../../util/requester";
import { useEffect } from 'react';

// ─── Premium Atmospheric Palette (matches other screens) ───
const PALETTE = {
  bg: '#F8FAFF',
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',        // dark charcoal for primary CTAs
  accentSoft: '#E2E4F0',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#6366F1',          // kept minimal, only for status badges
};

const TaskList = ({ activeTab, searchQuery, userData }) => {
  const router = useRouter();

  // Format backend data to match our component structure
  const formatBackendData = (backendData) => {
    if (!backendData) return { active: [], pending: [], completed: [] };

    const formatTask = (task) => ({
      id: task.id,
      title: task.title,
      amount: task.budget,
      deadline: formatDeadline(task.deadline),
      bids: task.bidsCount,
      status: task.status.toLowerCase(),
      description: task.description,
      category: task.category
    });

    return {
      active: (backendData.active || []).map(formatTask),
      pending: (backendData.pending || []).map(formatTask),
      completed: (backendData.completed || []).map(formatTask)
    };
  };

  const formatDeadline = (isoDate) => {
    if (!isoDate) return 'No deadline';
    const date = new Date(isoDate);
    const now = new Date();
    const diffDays = Math.ceil((date - now) / (1000 * 60 * 60 * 24));
    if (diffDays <= 7 && diffDays >= 0) {
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Tomorrow';
      return `In ${diffDays} days`;
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const allTasks = formatBackendData(userData) || { active: [], pending: [], completed: [] };

  const filterTasks = (tasks) => {
    if (!searchQuery) return tasks;
    return tasks.filter(task => 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const getStatusStyle = (status) => {
    const s = status.toLowerCase();
    if (s === 'active') return { bg: '#E8F5E9', text: PALETTE.success, icon: 'rocket-outline' };
    if (s === 'pending') return { bg: '#FFF3E0', text: PALETTE.warning, icon: 'time-outline' };
    if (s === 'completed') return { bg: '#E3F2FD', text: PALETTE.info, icon: 'checkmark-done-outline' };
    return { bg: PALETTE.surfaceSoft, text: PALETTE.textMuted, icon: 'document-outline' };
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Graphic Design': '#8B5CF6',
      'Design': '#8B5CF6',
      'Development & IT': '#06B6D4',
      'Development': '#06B6D4',
      'Writing': '#F59E0B',
      'Content Writing': '#F59E0B',
      'Marketing': '#EC4899',
      'Other': '#6B7280'
    };
    return colors[category] || colors['Other'];
  };

  const currentTasks = filterTasks(allTasks[activeTab] || []);

  // Empty state
  if (currentTasks.length === 0) {
    return (
      <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 60 }}>
        <View style={{
          width: 80,
          height: 80,
          borderRadius: 28,
          backgroundColor: PALETTE.surfaceSoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.04,
          shadowRadius: 12,
          elevation: 2,
        }}>
          <Ionicons name={searchQuery ? "search-outline" : "document-text-outline"} size={36} color={PALETTE.textMuted} />
        </View>
        <Text style={{ fontSize: 18, fontWeight: '700', color: PALETTE.text, marginBottom: 8, textAlign: 'center' }}>
          {searchQuery ? `No tasks for "${searchQuery}"` : `No ${activeTab} tasks`}
        </Text>
        <Text style={{ fontSize: 14, color: PALETTE.textSub, textAlign: 'center', lineHeight: 20 }}>
          {searchQuery ? 'Try other keywords or browse categories' : 'Create your first task to get started'}
        </Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 18, marginBottom: 24 }}>
      {currentTasks.map((task) => {
        const statusStyle = getStatusStyle(task.status);
        const categoryColor = getCategoryColor(task.category);

        return (
          <TouchableOpacity 
            key={task.id}
            activeOpacity={0.9}
            onPress={() => router.push(`/poster/tasks/${task.id}`)}
            style={{
              backgroundColor: PALETTE.surface,
              borderRadius: 32,
              shadowColor: '#0F172A',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.04,
              shadowRadius: 28,
              elevation: 3,
              overflow: 'hidden',
            }}
          >
            {/* Top subtle accent line (status color) */}
            <View style={{ height: 4, backgroundColor: statusStyle.text, width: '100%' }} />

            <View style={{ padding: 22 }}>
              {/* Title & Status row */}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Text style={{ fontSize: 20, fontWeight: '700', color: PALETTE.text, marginBottom: 8, lineHeight: 26, letterSpacing: -0.3 }}>
                    {task.title}
                  </Text>
                  {/* Category chip */}
                  <View style={{ backgroundColor: `${categoryColor}10`, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 16, alignSelf: 'flex-start' }}>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: categoryColor }}>{task.category}</Text>
                  </View>
                </View>
                {/* Status badge */}
                <View style={{ backgroundColor: statusStyle.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Ionicons name={statusStyle.icon} size={12} color={statusStyle.text} />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: statusStyle.text, textTransform: 'capitalize' }}>
                    {task.status === 'pending' ? 'Pending' : task.status === 'active' ? 'Active' : 'Completed'}
                  </Text>
                </View>
              </View>

              {/* Description */}
              <Text style={{ fontSize: 14, color: PALETTE.textSub, lineHeight: 20, marginBottom: 20 }}>
                {task.description}
              </Text>

              {/* Stats row (budget, deadline, bids) – inline with icons */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 22, gap: 24 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Ionicons name="cash-outline" size={18} color={PALETTE.textMuted} />
                  <View>
                    <Text style={{ fontSize: 11, color: PALETTE.textMuted, fontWeight: '600' }}>Budget</Text>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: PALETTE.text }}>${task.amount}</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Ionicons name="time-outline" size={18} color={PALETTE.textMuted} />
                  <View>
                    <Text style={{ fontSize: 11, color: PALETTE.textMuted, fontWeight: '600' }}>Due</Text>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: PALETTE.text }}>{task.deadline}</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Ionicons name="people-outline" size={18} color={PALETTE.textMuted} />
                  <View>
                    <Text style={{ fontSize: 11, color: PALETTE.textMuted, fontWeight: '600' }}>Bids</Text>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: PALETTE.text }}>{task.bids}</Text>
                  </View>
                </View>
              </View>

              {/* CTA Button – dark charcoal, pill shape */}
              <TouchableOpacity
                onPress={() => router.push(`/poster/tasks/${task.id}`)}
                style={{
                  backgroundColor: PALETTE.accent,
                  paddingVertical: 14,
                  borderRadius: 40,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <Ionicons name="eye-outline" size={18} color="#FFFFFF" />
                <Text style={{ fontSize: 15, fontWeight: '700', color: '#FFFFFF' }}>View Details</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default TaskList;