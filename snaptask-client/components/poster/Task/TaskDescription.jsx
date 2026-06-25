import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

// Premium neutral palette (consistent with other screens)
const PALETTE = {
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',        // dark charcoal for buttons
  descriptionBg: '#F8FAFC',
};

const TaskDescription = ({ description }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const maxLength = 200;

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const displayText = isExpanded
    ? description
    : description.length > maxLength
      ? description.substring(0, maxLength) + '...'
      : description;

  const shouldShowReadMore = description.length > maxLength;

  const copyToClipboard = async () => {
    await Clipboard.setStringAsync(description);
    Alert.alert('Copied!', 'Description copied to clipboard');
  };

  return (
    <View style={{
      backgroundColor: PALETTE.surface,
      borderRadius: 28,
      marginBottom: 20,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.04,
      shadowRadius: 20,
      elevation: 3,
      overflow: 'hidden',
    }}>
      {/* Subtle top accent line (neutral gray) */}
      <View style={{
        height: 4,
        width: '100%',
        backgroundColor: PALETTE.textMuted,
      }} />

      <View style={{ padding: 22 }}>
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 18 }}>
          <View style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: PALETTE.surfaceSoft,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 14,
          }}>
            <Ionicons name="document-text-outline" size={22} color={PALETTE.textSub} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{
              fontSize: 20,
              fontWeight: '800',
              color: PALETTE.text,
              marginBottom: 4,
              letterSpacing: -0.3,
            }}>
              Task Description
            </Text>
            <Text style={{
              fontSize: 13,
              color: PALETTE.textSub,
              fontWeight: '500',
            }}>
              Details about what needs to be done
            </Text>
          </View>
        </View>

        {/* Description Text Box */}
        <View style={{
          backgroundColor: PALETTE.descriptionBg,
          borderRadius: 20,
          padding: 18,
          borderWidth: 1,
          borderColor: PALETTE.surfaceBorder,
        }}>
          <Text style={{
            fontSize: 15,
            color: PALETTE.textSub,
            lineHeight: 24,
            letterSpacing: 0.2,
          }}>
            {displayText}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
          {shouldShowReadMore && (
            <TouchableOpacity
              onPress={toggleExpand}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 40,
                backgroundColor: PALETTE.surfaceSoft,
              }}
            >
              <Ionicons
                name={isExpanded ? 'chevron-up-outline' : 'chevron-down-outline'}
                size={16}
                color={PALETTE.textSub}
              />
              <Text style={{
                marginLeft: 6,
                fontSize: 13,
                fontWeight: '600',
                color: PALETTE.textSub,
              }}>
                {isExpanded ? 'Read Less' : 'Read More'}
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={copyToClipboard}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 40,
              backgroundColor: PALETTE.surfaceSoft,
            }}
          >
            <Ionicons name="copy-outline" size={16} color={PALETTE.textSub} />
            <Text style={{
              marginLeft: 6,
              fontSize: 13,
              fontWeight: '600',
              color: PALETTE.textSub,
            }}>
              Copy Text
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stats (words, characters, read time) */}
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-around',
          marginTop: 20,
          paddingTop: 16,
          borderTopWidth: 1,
          borderTopColor: PALETTE.surfaceBorder,
        }}>
          <View style={{ alignItems: 'center' }}>
            <Ionicons name="chatbubble-ellipses-outline" size={18} color={PALETTE.textMuted} />
            <Text style={{ fontSize: 16, fontWeight: '700', color: PALETTE.text, marginTop: 4 }}>
              {description.split(' ').length}
            </Text>
            <Text style={{ fontSize: 11, color: PALETTE.textMuted, fontWeight: '500' }}>Words</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Ionicons name="text-outline" size={18} color={PALETTE.textMuted} />
            <Text style={{ fontSize: 16, fontWeight: '700', color: PALETTE.text, marginTop: 4 }}>
              {description.length}
            </Text>
            <Text style={{ fontSize: 11, color: PALETTE.textMuted, fontWeight: '500' }}>Characters</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Ionicons name="time-outline" size={18} color={PALETTE.textMuted} />
            <Text style={{ fontSize: 16, fontWeight: '700', color: PALETTE.text, marginTop: 4 }}>
              {Math.ceil(description.split(' ').length / 200)}
            </Text>
            <Text style={{ fontSize: 11, color: PALETTE.textMuted, fontWeight: '500' }}>Read Time (min)</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default TaskDescription;