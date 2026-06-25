import React from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';

// Premium neutral palette (consistent with other screens)
const PALETTE = {
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',        // dark charcoal
};

const BasicInfoStep = ({ formData, updateFormData }) => {
  return (
    <ScrollView 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Header */}
      <View style={{ marginBottom: 28 }}>
        <Text style={{ 
          fontSize: 26, 
          fontWeight: '800', 
          color: PALETTE.text,
          letterSpacing: -0.5,
          marginBottom: 6,
        }}>
          Basic Information
        </Text>
        <Text style={{ 
          fontSize: 15, 
          color: PALETTE.textSub,
          fontWeight: '500',
        }}>
          Tell us about your task
        </Text>
      </View>

      {/* Task Title Input */}
      <View style={{ marginBottom: 28 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
          <View style={{
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: PALETTE.accent,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 10,
          }}>
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>1</Text>
          </View>
          <Text style={{ 
            fontSize: 16, 
            fontWeight: '700', 
            color: PALETTE.text,
            letterSpacing: -0.2,
          }}>
            Task Title *
          </Text>
        </View>
        <TextInput
          style={{
            backgroundColor: PALETTE.surface,
            borderWidth: 1,
            borderColor: PALETTE.surfaceBorder,
            borderRadius: 20,
            paddingHorizontal: 18,
            paddingVertical: 14,
            fontSize: 15,
            color: PALETTE.text,
            fontWeight: '500',
          }}
          placeholder="e.g., Design a logo for my business"
          placeholderTextColor={PALETTE.textMuted}
          value={formData.title}
          onChangeText={(text) => updateFormData('title', text)}
          maxLength={50}
        />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <Text style={{ fontSize: 12, color: PALETTE.textMuted, fontWeight: '500' }}>
            Keep it clear and concise
          </Text>
          <View style={{ backgroundColor: PALETTE.surfaceSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 16 }}>
            <Text style={{ fontSize: 11, fontWeight: '600', color: PALETTE.textSub }}>
              {formData.title.length}/50
            </Text>
          </View>
        </View>
      </View>

      {/* Description Input */}
      <View style={{ marginBottom: 28 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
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
            fontSize: 16, 
            fontWeight: '700', 
            color: PALETTE.text,
            letterSpacing: -0.2,
          }}>
            Description *
          </Text>
        </View>
        <TextInput
          style={{
            backgroundColor: PALETTE.surface,
            borderWidth: 1,
            borderColor: PALETTE.surfaceBorder,
            borderRadius: 20,
            paddingHorizontal: 18,
            paddingVertical: 14,
            fontSize: 15,
            color: PALETTE.text,
            fontWeight: '500',
            minHeight: 140,
            textAlignVertical: 'top',
          }}
          placeholder="Describe your task in detail... What needs to be done? What are your expectations? Any specific requirements?"
          placeholderTextColor={PALETTE.textMuted}
          value={formData.description}
          onChangeText={(text) => updateFormData('description', text)}
          multiline
          numberOfLines={6}
          maxLength={500}
        />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <Text style={{ fontSize: 12, color: PALETTE.textMuted, fontWeight: '500' }}>
            Be specific to get better matches
          </Text>
          <View style={{ backgroundColor: PALETTE.surfaceSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 16 }}>
            <Text style={{ fontSize: 11, fontWeight: '600', color: PALETTE.textSub }}>
              {formData.description.length}/500
            </Text>
          </View>
        </View>
      </View>

      {/* Tips section – soft gray, no heavy colors */}
      <View style={{
        backgroundColor: PALETTE.surfaceSoft,
        borderRadius: 20,
        padding: 16,
        marginTop: 12,
        borderWidth: 1,
        borderColor: PALETTE.surfaceBorder,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
          <Text style={{ fontSize: 14, fontWeight: '700', color: PALETTE.text }}>💡 Pro Tip</Text>
        </View>
        <Text style={{ fontSize: 13, color: PALETTE.textSub, lineHeight: 20 }}>
          Great task descriptions include: clear objectives, specific requirements, and expected deliverables. This helps seekers understand exactly what you need.
        </Text>
      </View>
    </ScrollView>
  );
};

export default BasicInfoStep;