import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const EmptyState = ({ status }) => {
  const getEmptyConfig = () => {
    switch (status) {
      case 'new':
        return {
          icon: 'sparkles-outline',
          title: 'No tasks found',
          message: 'Try adjusting your filters or check back in a bit for new opportunities.',
        };
      case 'pending':
        return {
          icon: 'briefcase-outline',
          title: 'No active work',
          message: "You don't have any tasks in progress. Explore the marketplace to get started.",
        };
      case 'completed':
        return {
          icon: 'checkmark-circle-outline',
          title: 'No history yet',
          message: 'Tasks you complete will be archived here for your records.',
        };
      default:
        return {
          icon: 'document-text-outline',
          title: 'Nothing here',
          message: 'There are no tasks available in this category.',
        };
    }
  };

  const config = getEmptyConfig();

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <View style={styles.iconCircle}>
          <Ionicons name={config.icon} size={32} color="#0F172A" />
        </View>
        <View style={styles.pulseRing} />
      </View>
      <Text style={styles.title}>{config.title}</Text>
      <Text style={styles.message}>{config.message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
    paddingHorizontal: 48,
  },
  iconContainer: {
    marginBottom: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    zIndex: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  pulseRing: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    zIndex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  message: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },
});

export default EmptyState;
