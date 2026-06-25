import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';

// Premium neutral palette
const PALETTE = {
  activeBg: '#1E293B',      // dark charcoal
  inactiveBg: '#F1F2F6',    // soft gray
  activeText: '#FFFFFF',
  inactiveText: '#475569',
  activeShadow: '#1E293B',
};

const TaskTabs = ({ activeTab, onTabChange, activeCount, pendingCount, completedCount }) => {
  const tabs = [
    { id: 'active', label: 'Active', count: activeCount },
    { id: 'pending', label: 'Pending Review', count: pendingCount },
    { id: 'completed', label: 'Completed', count: completedCount }
  ];

  return (
    <View style={{ marginBottom: 20 }}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 20 }}
      >
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => onTabChange(tab.id)}
                activeOpacity={0.8}
                style={{
                  backgroundColor: isActive ? PALETTE.activeBg : PALETTE.inactiveBg,
                  paddingHorizontal: 18,
                  paddingVertical: 10,
                  borderRadius: 40,          // pill shape
                  minWidth: 100,
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: isActive ? PALETTE.activeShadow : 'transparent',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: isActive ? 0.08 : 0,
                  shadowRadius: 4,
                  elevation: isActive ? 2 : 0,
                }}
              >
                <Text style={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: isActive ? PALETTE.activeText : PALETTE.inactiveText,
                  textAlign: 'center',
                }}>
                  {tab.label} ({tab.count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

export default TaskTabs;