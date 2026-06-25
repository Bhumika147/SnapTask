import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View, Dimensions, ScrollView } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Premium neutral palette (consistent with other screens)
const PALETTE = {
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',
};

const TaskMetaInfo = ({ budget, duration, mode, applicants }) => {
  const metaItems = [
    { icon: 'cash-outline', label: 'Budget', value: `₹${budget}` },
    { icon: 'time-outline', label: 'Duration', value: duration },
    { icon: 'location-outline', label: 'Mode', value: mode },
    { icon: 'people-outline', label: 'Applicants', value: applicants.toString() },
  ];

  const isSmallScreen = SCREEN_WIDTH < 375;

  if (isSmallScreen) {
    return (
      <View style={{
        backgroundColor: PALETTE.surface,
        borderRadius: 28,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.04,
        shadowRadius: 20,
        elevation: 3,
      }}>
        <Text style={{
          fontSize: 16,
          fontWeight: '700',
          color: PALETTE.text,
          marginBottom: 12,
          letterSpacing: -0.3,
        }}>
          Task Details
        </Text>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12 }}
        >
          {metaItems.map((item, index) => (
            <View 
              key={index}
              style={{
                backgroundColor: PALETTE.surfaceSoft,
                borderRadius: 20,
                padding: 14,
                alignItems: 'center',
                minWidth: 100,
              }}
            >
              <View style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: PALETTE.surface,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 8,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.02,
                shadowRadius: 2,
                elevation: 1,
              }}>
                <Ionicons name={item.icon} size={20} color={PALETTE.textSub} />
              </View>
              <Text style={{
                fontSize: 15,
                fontWeight: '700',
                color: PALETTE.text,
                marginBottom: 4,
              }}>
                {item.value}
              </Text>
              <Text style={{
                fontSize: 11,
                color: PALETTE.textMuted,
                fontWeight: '500',
              }}>
                {item.label}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>
    );
  }

  // Original layout for larger screens
  return (
    <View style={{
      backgroundColor: PALETTE.surface,
      borderRadius: 28,
      padding: 20,
      marginBottom: 16,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.04,
      shadowRadius: 20,
      elevation: 3,
    }}>
      <Text style={{
        fontSize: 18,
        fontWeight: '700',
        color: PALETTE.text,
        marginBottom: 16,
        letterSpacing: -0.3,
      }}>
        Task Details
      </Text>
      
      <View style={{ 
        flexDirection: 'row', 
        flexWrap: 'wrap',
        gap: 12,
      }}>
        {metaItems.map((item, index) => (
          <View key={index} style={{ width: '48%' }}>
            <View style={{
              backgroundColor: PALETTE.surfaceSoft,
              borderRadius: 20,
              padding: 16,
              alignItems: 'center',
            }}>
              <View style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: PALETTE.surface,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 10,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.02,
                shadowRadius: 2,
                elevation: 1,
              }}>
                <Ionicons name={item.icon} size={22} color={PALETTE.textSub} />
              </View>
              <Text style={{
                fontSize: 16,
                fontWeight: '700',
                color: PALETTE.text,
                marginBottom: 4,
              }}>
                {item.value}
              </Text>
              <Text style={{
                fontSize: 13,
                color: PALETTE.textMuted,
                fontWeight: '500',
              }}>
                {item.label}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default TaskMetaInfo;