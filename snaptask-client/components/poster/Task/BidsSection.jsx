// components/tasks/BidsSection.js
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

// Premium neutral palette (consistent with other screens)
const PALETTE = {
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',        // dark charcoal for primary buttons
  success: '#10B981',
  warning: '#F59E0B',
  acceptedBg: '#E8F5E9',
  acceptedBorder: '#A5D6A7',
};

const BidsSection = ({ bids }) => {
  const [selectedBids, setSelectedBids] = useState([]);
  const isAccepted = (bidId) => selectedBids.includes(bidId);
  const router = useRouter();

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
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Text style={{
          fontSize: 18,
          fontWeight: '700',
          color: PALETTE.text,
          letterSpacing: -0.3,
        }}>
          Bids Received ({bids.length})
        </Text>
        <Text style={{
          fontSize: 13,
          color: PALETTE.textMuted,
          fontWeight: '500',
        }}>
          View All
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }}>
        <View style={{ flexDirection: 'row', paddingHorizontal: 20, gap: 16 }}>
          {bids.map((bid) => (
            <View key={bid.id} style={{
              width: 320,
              borderRadius: 24,
              padding: 18,
              overflow: 'hidden',
              position: 'relative',
              backgroundColor: isAccepted(bid.id) ? PALETTE.acceptedBg : PALETTE.surface,
              borderWidth: 1,
              borderColor: isAccepted(bid.id) ? PALETTE.acceptedBorder : PALETTE.surfaceBorder,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.03,
              shadowRadius: 8,
              elevation: 2,
            }}>
              {/* Accepted badge */}
              {isAccepted(bid.id) && (
                <View style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderBottomLeftRadius: 12,
                  backgroundColor: PALETTE.success,
                  zIndex: 1,
                }}>
                  <Text style={{ 
                    color: '#FFFFFF', 
                    fontSize: 10, 
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                  }}>
                    Accepted
                  </Text>
                </View>
              )}

              {/* Bid Header */}
              <View style={{ 
                flexDirection: 'row', 
                alignItems: 'center', 
                marginBottom: 14,
                paddingTop: isAccepted(bid.id) ? 10 : 0,
              }}>
                <View style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: PALETTE.surfaceSoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 14,
                }}>
                  <Text style={{ 
                    fontSize: 18, 
                    fontWeight: '700', 
                    color: PALETTE.textSub,
                    textTransform: 'uppercase',
                  }}>
                    {bid.seekerName?.charAt(0) || 'S'}
                  </Text>
                </View>
                
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={{ 
                    fontSize: 16, 
                    fontWeight: '700', 
                    color: PALETTE.text,
                    marginBottom: 2,
                  }}>
                    {bid.seekerName}
                  </Text>
                  <Text style={{ 
                    fontSize: 13, 
                    color: PALETTE.textSub, 
                    lineHeight: 18,
                  }}>
                    {bid.tagline}
                  </Text>
                </View>
                
                <View style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center',
                  backgroundColor: '#FFF3E0',
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 16,
                }}>
                  <Ionicons name="star" size={14} color={PALETTE.warning} />
                  <Text style={{ 
                    fontSize: 13, 
                    fontWeight: '700', 
                    color: '#92400E',
                    marginLeft: 4,
                  }}>
                    {bid.rating}
                  </Text>
                </View>
              </View>

              {/* Bid Details Card */}
              <View style={{ 
                backgroundColor: PALETTE.surfaceSoft,
                borderRadius: 16,
                padding: 12,
                marginBottom: 16,
              }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text style={{ fontSize: 12, color: PALETTE.textMuted, fontWeight: '600' }}>Bid Amount</Text>
                  <Text style={{ fontSize: 15, color: PALETTE.success, fontWeight: '700' }}>{bid.bidAmount}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text style={{ fontSize: 12, color: PALETTE.textMuted, fontWeight: '600' }}>Timeline</Text>
                  <Text style={{ fontSize: 14, color: PALETTE.text, fontWeight: '600' }}>{bid.timeline}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 12, color: PALETTE.textMuted, fontWeight: '600' }}>Completed Tasks</Text>
                  <Text style={{ fontSize: 14, color: PALETTE.text, fontWeight: '600' }}>{bid.completedTasks}</Text>
                </View>
              </View>

              {/* View Button – dark charcoal */}
              <TouchableOpacity 
                onPress={() => router.push(`poster/bidDetails/${bid.id}`)}
                activeOpacity={0.8}
                style={{
                  backgroundColor: PALETTE.accent,
                  paddingVertical: 12,
                  borderRadius: 40,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <Ionicons name="eye-outline" size={18} color="#FFFFFF" />
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                  View Bid Details
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default BidsSection;