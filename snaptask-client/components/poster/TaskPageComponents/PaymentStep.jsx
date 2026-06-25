import React from 'react';
import { View, Text, TextInput, TouchableOpacity, Switch, ScrollView } from 'react-native';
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
  infoLight: '#F8FAFC',
  infoBorder: '#E2E4F0',
  infoText: '#475569',
  tipLight: '#F5F7FF',
  tipBorder: '#E2E4F0',
  tipText: '#475569',
};

const PaymentStep = ({ formData, updateFormData }) => {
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
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>3</Text>
          </View>
          <Text style={{ 
            fontSize: 26, 
            fontWeight: '800', 
            color: PALETTE.text,
            letterSpacing: -0.5,
          }}>
            Payment Details
          </Text>
        </View>
        <Text style={{ 
          fontSize: 15, 
          color: PALETTE.textSub,
          fontWeight: '500',
          marginLeft: 34,
        }}>
          Set your budget or offer for free
        </Text>
      </View>

      {/* Paid Task Toggle */}
      <View style={{ marginBottom: 28 }}>
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: PALETTE.surface,
          borderRadius: 24,
          padding: 16,
          borderWidth: 1,
          borderColor: PALETTE.surfaceBorder,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons 
              name={formData.isPaid ? "wallet-outline" : "gift-outline"} 
              size={22} 
              color={formData.isPaid ? PALETTE.accent : PALETTE.textMuted} 
            />
            <View style={{ marginLeft: 12 }}>
              <Text style={{ 
                fontSize: 16, 
                fontWeight: '700', 
                color: PALETTE.text,
                letterSpacing: -0.2,
              }}>
                {formData.isPaid ? 'Paid Task' : 'Free Task'}
              </Text>
              <Text style={{ 
                fontSize: 13, 
                color: PALETTE.textSub,
                marginTop: 2,
              }}>
                {formData.isPaid 
                  ? 'Set a budget for quality work' 
                  : 'Offer as volunteer opportunity'
                }
              </Text>
            </View>
          </View>
          <Switch
            value={formData.isPaid}
            onValueChange={(value) => updateFormData('isPaid', value)}
            trackColor={{ false: PALETTE.surfaceBorder, true: PALETTE.accent }}
            thumbColor="#FFFFFF"
            ios_backgroundColor={PALETTE.surfaceBorder}
          />
        </View>
      </View>

      {/* Budget Input */}
      {formData.isPaid && (
        <View style={{ marginBottom: 28 }}>
          <Text style={{ 
            fontSize: 16, 
            fontWeight: '700', 
            color: PALETTE.text,
            marginBottom: 12,
            letterSpacing: -0.2,
          }}>
            Budget (₹) *
          </Text>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: PALETTE.surface,
            borderWidth: 1,
            borderColor: PALETTE.surfaceBorder,
            borderRadius: 20,
            paddingHorizontal: 16,
            paddingVertical: 12,
          }}>
            <Ionicons name="cash-outline" size={20} color={PALETTE.textSub} />
            <Text style={{ fontSize: 18, fontWeight: '700', color: PALETTE.text, marginLeft: 8, marginRight: 4 }}>₹</Text>
            <TextInput
              style={{
                flex: 1,
                fontSize: 16,
                fontWeight: '600',
                color: PALETTE.text,
                paddingVertical: 8,
              }}
              placeholder="Enter amount"
              placeholderTextColor={PALETTE.textMuted}
              value={formData.budget}
              onChangeText={(text) => updateFormData('budget', text)}
              keyboardType="numeric"
            />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
            <Text style={{ fontSize: 12, color: PALETTE.textMuted, fontWeight: '500' }}>
              Suggested range: ₹500 – ₹50,000
            </Text>
            {formData.budget && (
              <View style={{ backgroundColor: PALETTE.surfaceSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 16 }}>
                <Text style={{ fontSize: 11, fontWeight: '600', color: PALETTE.textSub }}>
                  ₹{formData.budget}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Info Cards – neutral, no colored backgrounds */}
      <View style={{ gap: 16 }}>
        {formData.isPaid ? (
          <View style={{
            backgroundColor: PALETTE.surfaceSoft,
            borderRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: PALETTE.surfaceBorder,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Ionicons name="checkmark-done-circle-outline" size={18} color={PALETTE.successText} />
              <Text style={{ fontSize: 14, fontWeight: '700', color: PALETTE.text, marginLeft: 8 }}>
                Paid Task Benefits
              </Text>
            </View>
            <Text style={{ fontSize: 13, color: PALETTE.textSub, lineHeight: 20 }}>
              • Attracts professional seekers{'\n'}
              • Higher quality submissions{'\n'}
              • Faster completion times{'\n'}
              • Better commitment from seekers
            </Text>
          </View>
        ) : (
          <View style={{
            backgroundColor: PALETTE.surfaceSoft,
            borderRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: PALETTE.surfaceBorder,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Ionicons name="information-circle-outline" size={18} color={PALETTE.infoText} />
              <Text style={{ fontSize: 14, fontWeight: '700', color: PALETTE.text, marginLeft: 8 }}>
                Free Task Information
              </Text>
            </View>
            <Text style={{ fontSize: 13, color: PALETTE.textSub, lineHeight: 20 }}>
              • Great for simple tasks{'\n'}
              • Attracts volunteers and beginners{'\n'}
              • Builds community engagement{'\n'}
              • Perfect for non-profit projects
            </Text>
          </View>
        )}

        {/* Tips Card – neutral */}
        <View style={{
          backgroundColor: PALETTE.surfaceSoft,
          borderRadius: 20,
          padding: 16,
          borderWidth: 1,
          borderColor: PALETTE.surfaceBorder,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Ionicons name="bulb-outline" size={18} color={PALETTE.textMuted} />
            <Text style={{ fontSize: 14, fontWeight: '700', color: PALETTE.text, marginLeft: 8 }}>
              💡 Pricing Tips
            </Text>
          </View>
          <Text style={{ fontSize: 13, color: PALETTE.textSub, lineHeight: 20 }}>
            • Consider task complexity and time required{'\n'}
            • Research similar tasks for market rates{'\n'}
            • Higher budgets attract experienced seekers{'\n'}
            • Set clear deliverables for better value
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

export default PaymentStep;