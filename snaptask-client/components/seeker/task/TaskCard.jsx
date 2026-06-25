import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const TaskCard = ({ task, status, router }) => {
  const scaleValue = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const formatTaskData = (task) => {
    const getApplicantsText = () => {
      if (status === 'new') return `${task.applicantsCount} Applicants`;
      if (status === 'pending') return 'In Progress';
      if (status === 'completed') return 'Completed';
      return `${task.applicantsCount} Applicants`;
    };

    const getRelativeTime = (dateString) => {
      const date = new Date(dateString);
      const now = new Date();
      const diffInMs = now - date;
      const diffInHours = diffInMs / (1000 * 60 * 60);
      const diffInDays = diffInHours / 24;

      if (diffInHours < 1) return 'Just now';
      if (diffInHours < 24) return `${Math.floor(diffInHours)}h ago`;
      return `${Math.floor(diffInDays)}d ago`;
    };

    const getDeadlineText = (dateString) => {
      if (status === 'completed') return 'Ended';
      const deadline = new Date(dateString);
      const now = new Date();
      const diffInMs = deadline - now;
      const diffInDays = diffInMs / (1000 * 60 * 60 * 24);

      if (diffInDays < 0) return 'Overdue';
      if (diffInDays < 1) return 'Due today';
      return `${Math.floor(diffInDays)}d left`;
    };

    // Determine status color for accent
    const getStatusAccent = () => {
      if (status === 'new') return ['#4F46E5', '#6366F1']; // indigo
      if (status === 'pending') return ['#F59E0B', '#F97316']; // amber/orange
      if (status === 'completed') return ['#10B981', '#34D399']; // emerald
      return ['#4F46E5', '#6366F1'];
    };

    return {
      id: task.id,
      title: task.title,
      description: task.description,
      budget: `$${task.budget}`,
      location: task.location,
      deadline: getDeadlineText(task.deadline),
      postedTime: getRelativeTime(task.postedTime),
      applicants: getApplicantsText(),
      skills: task.skills || [],
      statusAccent: getStatusAccent(),
    };
  };

  const formattedTask = formatTaskData(task);

  return (
    <Animated.View style={{ transform: [{ scale: scaleValue }], marginBottom: 20 }}>
      <TouchableOpacity
        style={styles.card}
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => router.push(`/seeker/taskDetail/${formattedTask.id}`)}
      >
        {/* Subtle top gradient overlay for depth */}
        <LinearGradient
          colors={['rgba(255,255,255,0.8)', 'rgba(255,255,255,0)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.topGradient}
        />

        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={1}>{formattedTask.title}</Text>
            <View style={styles.metaRow}>
              {/* Status chip with gradient */}
              <LinearGradient
                colors={formattedTask.statusAccent}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.statusChip}
              >
                <Text style={styles.statusChipText}>
                  {status === 'new' ? 'Open' : status === 'pending' ? 'Active' : 'Done'}
                </Text>
              </LinearGradient>
              <View style={styles.dot} />
              <Text style={styles.metaText}>{formattedTask.location}</Text>
            </View>
          </View>
          {/* Gradient budget badge */}
          <LinearGradient
            colors={['#F1F5F9', '#E9EEF5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.budgetBadge}
          >
            <Text style={styles.budgetText}>{formattedTask.budget}</Text>
          </LinearGradient>
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {formattedTask.description}
        </Text>

        <View style={styles.footer}>
          <View style={styles.footerLeft}>
            <View style={styles.statItem}>
              <Ionicons name="people-outline" size={14} color="#6C7A91" />
              <Text style={styles.statText}>{formattedTask.applicants}</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={14} color="#6C7A91" />
              <Text style={styles.statText}>{formattedTask.deadline}</Text>
            </View>
          </View>
          
          <TouchableOpacity 
            style={styles.ctaButton}
            onPress={() => router.push(`/seeker/taskDetail/${formattedTask.id}`)}
          >
            <Text style={styles.ctaText}>View</Text>
            <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Organic bottom curve */}
        <View style={styles.bottomCurve} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FCFCFD',
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    padding: 24,
    paddingBottom: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 28,
    elevation: 3,
    position: 'relative',
    overflow: 'visible',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 80,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    zIndex: 0,
  },
  bottomCurve: {
    position: 'absolute',
    bottom: -6,
    left: '10%',
    width: '80%',
    height: 12,
    backgroundColor: '#FCFCFD',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    zIndex: -1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    zIndex: 1,
  },
  titleContainer: {
    flex: 1,
    marginRight: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginRight: 8,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#C9D0DB',
    marginHorizontal: 8,
  },
  metaText: {
    fontSize: 12,
    color: '#6C7A91',
    fontWeight: '500',
  },
  budgetBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  budgetText: {
    color: '#111827',
    fontWeight: '700',
    fontSize: 14,
  },
  description: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 22,
    marginBottom: 20,
    zIndex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
    zIndex: 1,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  statText: {
    fontSize: 12,
    color: '#6C7A91',
    fontWeight: '500',
    marginLeft: 6,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000000',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 1,
  },
  ctaText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
    marginRight: 6,
    letterSpacing: -0.2,
  },
});

export default TaskCard;