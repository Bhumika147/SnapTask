import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import TaskCard from './TaskCard';

// Premium neutral palette (consistent with other screens)
const PALETTE = {
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
};

const CompletedTasks = ({ data }) => {
  // If no data or empty array
  if (!data || data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconWrapper}>
          <Ionicons name="checkmark-done-circle-outline" size={48} color={PALETTE.textMuted} />
        </View>
        <Text style={styles.emptyTitle}>No completed tasks</Text>
        <Text style={styles.emptySubtext}>
          Tasks you’ve finished will appear here
        </Text>
      </View>
    );
  }

  const renderTaskItem = ({ item }) => (
    <TaskCard task={item} type="completed" />
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        renderItem={renderTaskItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 100,
    gap: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyIconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: PALETTE.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: PALETTE.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: PALETTE.textSub,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default CompletedTasks;