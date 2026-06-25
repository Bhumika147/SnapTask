import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

// Premium neutral palette
const PALETTE = {
  activeBg: '#1E293B',      // dark charcoal
  inactiveBg: '#F1F2F6',    // soft gray
  activeText: '#FFFFFF',
  inactiveText: '#475569',
  newBorder: '#94A3B8',     // muted gray border for + New Task
  newText: '#475569',
};

const TabSwitcher = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'pending', label: 'Pending' },
    { id: 'completed', label: 'Completed' },
    { id: 'new', label: '+ New Task' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.tabsWrapper}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const isNew = tab.id === 'new';
          return (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tabButton,
                isActive && styles.tabButtonActive,
                isNew && !isActive && styles.newTabButton,
              ]}
              onPress={() => onTabChange(tab.id)}
              activeOpacity={0.7}
            >
              <Text style={[
                styles.tabText,
                isActive && styles.tabTextActive,
                isNew && !isActive && styles.newTabText,
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  tabsWrapper: {
    flexDirection: 'row',
    backgroundColor: PALETTE.inactiveBg,
    borderRadius: 40,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonActive: {
    backgroundColor: PALETTE.activeBg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  newTabButton: {
    borderWidth: 1.5,
    borderColor: PALETTE.newBorder,
    backgroundColor: 'transparent',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: PALETTE.inactiveText,
  },
  tabTextActive: {
    color: PALETTE.activeText,
    fontWeight: '700',
  },
  newTabText: {
    color: PALETTE.newText,
    fontWeight: '600',
  },
});

export default TabSwitcher;