import React from 'react';
import { View, Text, ScrollView } from 'react-native';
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
  successLight: '#F0FDF4',
  successBorder: '#A5D6A7',
  successText: '#10B981',
  warning: '#F59E0B',
  infoLight: '#F8FAFC',
  infoBorder: '#E2E4F0',
  infoText: '#475569',
};

const PreviewStep = ({ formData }) => {
  const formatDate = (date) => {
    if (!date) return 'Not set';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusIcon = (value) => {
    if (!value || value === 'Not selected' || value === 'Not set') {
      return { icon: 'alert-circle-outline', color: PALETTE.warning };
    }
    return { icon: 'checkmark-circle-outline', color: PALETTE.successText };
  };

  const getModeIcon = (mode) => {
    return mode === 'REMOTE' ? 'laptop-outline' : 'business-outline';
  };

  const InfoRow = ({ label, value, icon, isLast = false }) => {
    const status = getStatusIcon(value);
    const displayValue = label === 'Budget' 
      ? (formData.isPaid ? `₹${formData.budget || '0'}` : 'Free')
      : value;

    return (
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: PALETTE.surfaceBorder,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <Ionicons name={icon} size={18} color={PALETTE.textMuted} style={{ marginRight: 12 }} />
          <Text style={{ fontSize: 14, fontWeight: '600', color: PALETTE.textSub }}>{label}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{
            fontSize: 14,
            fontWeight: label === 'Budget' ? '700' : '500',
            color: PALETTE.text,
            marginRight: 8,
          }}>
            {displayValue}
          </Text>
          <Ionicons name={status.icon} size={14} color={status.color} />
        </View>
      </View>
    );
  };

  return (
    <ScrollView 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 80 }}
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
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>4</Text>
          </View>
          <Text style={{ 
            fontSize: 26, 
            fontWeight: '800', 
            color: PALETTE.text,
            letterSpacing: -0.5,
          }}>
            Preview & Confirm
          </Text>
        </View>
        <Text style={{ 
          fontSize: 15, 
          color: PALETTE.textSub,
          fontWeight: '500',
          marginLeft: 34,
        }}>
          Review your task before posting
        </Text>
      </View>

      {/* Task Preview Card */}
      <View style={{
        backgroundColor: PALETTE.surface,
        borderRadius: 28,
        borderWidth: 1,
        borderColor: PALETTE.surfaceBorder,
        padding: 20,
        marginBottom: 20,
      }}>
        {/* Task Title */}
        <View style={{ marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Ionicons name="document-text-outline" size={18} color={PALETTE.textMuted} />
            <Text style={{ fontSize: 16, fontWeight: '700', color: PALETTE.text, marginLeft: 8 }}>
              Task Title
            </Text>
          </View>
          <View style={{
            backgroundColor: PALETTE.surfaceSoft,
            borderRadius: 16,
            padding: 14,
            borderWidth: 1,
            borderColor: PALETTE.surfaceBorder,
          }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: PALETTE.text }}>
              {formData.title || 'No title provided'}
            </Text>
          </View>
        </View>

        {/* Task Description */}
        <View style={{ marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Ionicons name="list-outline" size={18} color={PALETTE.textMuted} />
            <Text style={{ fontSize: 16, fontWeight: '700', color: PALETTE.text, marginLeft: 8 }}>
              Description
            </Text>
          </View>
          <View style={{
            backgroundColor: PALETTE.surfaceSoft,
            borderRadius: 16,
            padding: 14,
            borderWidth: 1,
            borderColor: PALETTE.surfaceBorder,
            minHeight: 100,
          }}>
            <Text style={{ fontSize: 14, color: PALETTE.textSub, lineHeight: 20 }}>
              {formData.description || 'No description provided'}
            </Text>
          </View>
        </View>

        {/* Details Section */}
        <View style={{
          backgroundColor: PALETTE.surfaceSoft,
          borderRadius: 20,
          paddingHorizontal: 16,
          borderWidth: 1,
          borderColor: PALETTE.surfaceBorder,
        }}>
          <InfoRow 
            label="Category" 
            value={formData.category || 'Not selected'} 
            icon="pricetag-outline"
          />
          <InfoRow 
            label="Mode" 
            value={formData.mode || 'Not selected'} 
            icon={getModeIcon(formData.mode)}
          />
          <InfoRow 
            label="Deadline" 
            value={formatDate(formData.deadline)} 
            icon="calendar-outline"
          />
          <InfoRow 
            label="Budget" 
            value={formData.isPaid ? `₹${formData.budget}` : 'Free'} 
            icon="wallet-outline"
          />
          <InfoRow 
            label="Status" 
            value="Ready to Post" 
            icon="rocket-outline"
            isLast
          />
        </View>
      </View>

      {/* Success Metrics – neutral */}
      <View style={{
        backgroundColor: PALETTE.surfaceSoft,
        borderRadius: 20,
        padding: 18,
        borderWidth: 1,
        borderColor: PALETTE.surfaceBorder,
        marginBottom: 16,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
          <Ionicons name="checkmark-done-circle-outline" size={20} color={PALETTE.successText} />
          <Text style={{ fontSize: 16, fontWeight: '700', color: PALETTE.text, marginLeft: 8 }}>
            Ready to Go! 🚀
          </Text>
        </View>
        <Text style={{ fontSize: 13, color: PALETTE.textSub, lineHeight: 20, marginBottom: 12 }}>
          Your task is complete and ready to be posted. Seekers will be able to:
        </Text>
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="eye-outline" size={14} color={PALETTE.textMuted} />
            <Text style={{ fontSize: 13, color: PALETTE.textSub, marginLeft: 8 }}>View your task details</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="chatbubble-ellipses-outline" size={14} color={PALETTE.textMuted} />
            <Text style={{ fontSize: 13, color: PALETTE.textSub, marginLeft: 8 }}>Submit proposals</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="time-outline" size={14} color={PALETTE.textMuted} />
            <Text style={{ fontSize: 13, color: PALETTE.textSub, marginLeft: 8 }}>Work within your deadline</Text>
          </View>
        </View>
      </View>

      {/* Pro Tips – neutral */}
      <View style={{
        backgroundColor: PALETTE.surfaceSoft,
        borderRadius: 20,
        padding: 18,
        borderWidth: 1,
        borderColor: PALETTE.surfaceBorder,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
          <Ionicons name="bulb-outline" size={18} color={PALETTE.textMuted} />
          <Text style={{ fontSize: 15, fontWeight: '700', color: PALETTE.text, marginLeft: 8 }}>
            Pro Tips
          </Text>
        </View>
        <Text style={{ fontSize: 13, color: PALETTE.textSub, lineHeight: 20 }}>
          • Respond quickly to seeker inquiries{'\n'}
          • Review proposals carefully{'\n'}
          • Communicate clearly throughout{'\n'}
          • Provide feedback after completion
        </Text>
      </View>
    </ScrollView>
  );
};

export default PreviewStep;