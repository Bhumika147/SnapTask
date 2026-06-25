import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

// Premium neutral palette (consistent with other screens)
const PALETTE = {
  text: '#1E293B',
  textSub: '#475569',
};

const TaskHeader = ({ taskTitle }) => {
  const router = useRouter();
  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 12,
      // No background, no border – transparent
    }}>
      <TouchableOpacity 
        onPress={() => router.back()}
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(255,255,255,0.8)', // subtle translucent so it's visible on gradient
          marginRight: 12,
        }}
      >
        <Ionicons name="chevron-back" size={22} color={PALETTE.textSub} />
      </TouchableOpacity>
      <View style={{ flex: 1 }}>
        <Text style={{
          fontSize: 18,
          fontWeight: '700',
          color: PALETTE.text,
          letterSpacing: -0.3,
        }}>
          Task Details
        </Text>
        <Text style={{
          fontSize: 14,
          color: PALETTE.textSub,
          marginTop: 2,
          fontWeight: '500',
        }}>
          {taskTitle}
        </Text>
      </View>
      {/* Three‑dots button removed */}
    </View>
  );
};

export default TaskHeader;