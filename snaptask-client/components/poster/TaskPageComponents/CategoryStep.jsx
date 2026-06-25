import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Platform, ScrollView } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';

// Premium neutral palette
const PALETTE = {
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',        // dark charcoal
  accentGhost: 'rgba(30,41,59,0.05)',
};

const CategoryStep = ({ formData, updateFormData }) => {
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  const categories = [
    { name: 'Design & Creative', icon: 'color-palette-outline' },
    { name: 'Development & IT', icon: 'code-outline' },
    { name: 'Writing & Translation', icon: 'create-outline' },
    { name: 'Marketing', icon: 'megaphone-outline' },
    { name: 'Administrative', icon: 'document-text-outline' },
    { name: 'Customer Service', icon: 'headset-outline' },
    { name: 'Other', icon: 'ellipsis-horizontal-outline' }
  ];

  const modes = [
    { name: 'REMOTE', icon: 'laptop-outline' },
    { name: 'ONSITE', icon: 'business-outline' }
  ];

  const formatDate = (date) => {
    if (!date) return 'Select deadline';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      updateFormData('deadline', selectedDate);
    }
  };

  const isCategorySelected = (categoryName) => formData.category === categoryName;
  const isModeSelected = (modeName) => formData.mode === modeName;

  return (
    <ScrollView 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Header */}
      <View style={{ marginBottom: 28 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <View style={{
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: PALETTE.accent,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 10,
          }}>
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>2</Text>
          </View>
          <Text style={{ 
            fontSize: 26, 
            fontWeight: '800', 
            color: PALETTE.text,
            letterSpacing: -0.5,
          }}>
            Category & Deadline
          </Text>
        </View>
        <Text style={{ 
          fontSize: 15, 
          color: PALETTE.textSub,
          fontWeight: '500',
          marginLeft: 34,
        }}>
          Choose category and set timeline
        </Text>
      </View>

      {/* Category Selection */}
      <View style={{ marginBottom: 28 }}>
        <Text style={{ 
          fontSize: 16, 
          fontWeight: '700', 
          color: PALETTE.text,
          marginBottom: 14,
          letterSpacing: -0.2,
        }}>
          Category *
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.name}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: 40,
                backgroundColor: isCategorySelected(category.name) ? PALETTE.accent : PALETTE.surfaceSoft,
                borderWidth: 1,
                borderColor: isCategorySelected(category.name) ? PALETTE.accent : PALETTE.surfaceBorder,
              }}
              onPress={() => updateFormData('category', category.name)}
            >
              <Ionicons 
                name={category.icon} 
                size={16} 
                color={isCategorySelected(category.name) ? '#FFFFFF' : PALETTE.textSub} 
              />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '600',
                  marginLeft: 8,
                  color: isCategorySelected(category.name) ? '#FFFFFF' : PALETTE.textSub,
                }}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Mode Selection */}
      <View style={{ marginBottom: 28 }}>
        <Text style={{ 
          fontSize: 16, 
          fontWeight: '700', 
          color: PALETTE.text,
          marginBottom: 14,
          letterSpacing: -0.2,
        }}>
          Mode *
        </Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {modes.map((mode) => (
            <TouchableOpacity
              key={mode.name}
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 12,
                borderRadius: 40,
                backgroundColor: isModeSelected(mode.name) ? PALETTE.accent : PALETTE.surfaceSoft,
                borderWidth: 1,
                borderColor: isModeSelected(mode.name) ? PALETTE.accent : PALETTE.surfaceBorder,
              }}
              onPress={() => updateFormData('mode', mode.name)}
            >
              <Ionicons 
                name={mode.icon} 
                size={16} 
                color={isModeSelected(mode.name) ? '#FFFFFF' : PALETTE.textSub} 
              />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '600',
                  marginLeft: 8,
                  color: isModeSelected(mode.name) ? '#FFFFFF' : PALETTE.textSub,
                }}
              >
                {mode.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Deadline Selection */}
      <View style={{ marginBottom: 24 }}>
        <Text style={{ 
          fontSize: 16, 
          fontWeight: '700', 
          color: PALETTE.text,
          marginBottom: 12,
          letterSpacing: -0.2,
        }}>
          Deadline
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: PALETTE.surface,
            borderWidth: 1,
            borderColor: PALETTE.surfaceBorder,
            borderRadius: 20,
            paddingHorizontal: 16,
            paddingVertical: 14,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
          onPress={() => setShowDatePicker(true)}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="calendar-outline" size={18} color={PALETTE.textSub} />
            <Text
              style={{
                marginLeft: 10,
                fontSize: 15,
                fontWeight: '500',
                color: formData.deadline ? PALETTE.text : PALETTE.textMuted,
              }}
            >
              {formatDate(formData.deadline)}
            </Text>
          </View>
          <Ionicons name="chevron-down-outline" size={18} color={PALETTE.textMuted} />
        </TouchableOpacity>
        {showDatePicker && (
          <DateTimePicker
            value={formData.deadline || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
            minimumDate={new Date()}
          />
        )}
      </View>

      {/* Pro Tip – neutral soft card */}
      <View style={{
        backgroundColor: PALETTE.surfaceSoft,
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: PALETTE.surfaceBorder,
        marginTop: 8,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
          <Text style={{ fontSize: 14, fontWeight: '700', color: PALETTE.text }}>💡 Pro Tip</Text>
        </View>
        <Text style={{ fontSize: 13, color: PALETTE.textSub, lineHeight: 20 }}>
          Setting a realistic deadline helps you get better quality submissions from seekers.
        </Text>
      </View>
    </ScrollView>
  );
};

export default CategoryStep;