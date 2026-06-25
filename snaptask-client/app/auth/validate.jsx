import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from "../../util/requester";
import { useApi } from "../../util/useApi";

const OTP_LENGTH = 6;

// ─── SnapTask Atmospheric Palette ───
const PALETTE = {
  bg: '#F8FAFF',
  gradientA: '#F8FAFF',
  gradientB: '#EEF1FF',
  gradientC: '#E8ECF8',
  surface: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  accent: '#4338CA',
  accentSoft: '#6366F1',
  accentGhost: 'rgba(67,56,202,0.06)',
  cta: '#1E1B4B',
  ctaDisabled: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  textPlaceholder: '#A0A8C0',
  focusBorder: '#6366F1',
  shadowAccent: '#4338CA',
};

const Validate = () => {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [isFocused, setIsFocused] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(20))[0];
  const buttonScale = new Animated.Value(1);
  const hiddenInputRef = useRef(null);
  const router = useRouter();
  const { request } = useApi();
  const mounted = useRef(true);

  useEffect(() => {
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => hiddenInputRef.current?.focus(), 600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setIsFocused(false);
      hiddenInputRef.current?.blur();
    });
    return () => hideSub.remove();
  }, []);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  const animatePress = () => {
    Animated.spring(buttonScale, { toValue: 0.97, friction: 5, useNativeDriver: true }).start();
  };
  const animateRelease = () => {
    Animated.spring(buttonScale, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  };

  const handleChange = (text) => {
    const digits = text.replace(/\D/g, '').slice(0, OTP_LENGTH);
    setCode(digits);
    if (digits.length === OTP_LENGTH) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleVerify = async () => {
    if (isLoading) return;
    if (code.length !== OTP_LENGTH) {
      Alert.alert("Invalid Code", "Please enter a valid 6-digit OTP.");
      return;
    }

    setIsLoading(true);
    try {
      const email = await AsyncStorage.getItem("pendingVerificationEmail");
      if (!email) throw new Error("No email found for verification.");

      const body = { email, otp: code };
      const { ok, data, error } = await request(api.post("/auth/verify", body));

      if (!ok) throw error;

      Alert.alert(data.title || "Success", data.detail || "Verified successfully 🎉");
      await AsyncStorage.removeItem("pendingVerificationEmail");
      setTimeout(() => router.replace("/auth/login"), 300);
    } catch (err) {
      Alert.alert("Verification Failed", err?.detail || "Invalid or expired OTP.");
    } finally {
      if (mounted.current) setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const email = await AsyncStorage.getItem("pendingVerificationEmail");
      if (!email) {
        Alert.alert("Error", "No email found. Please register again.");
        return;
      }
      const { ok, error } = await request(api.post("/auth/verify/resend-verification", { email }));
      if (!ok) throw error;
      setResendTimer(30);
      Alert.alert("Code Sent", "A new verification code has been sent to your email.");
    } catch (err) {
      Alert.alert("Resend Failed", err?.detail || "Failed to resend code.");
    }
  };

  const focusHidden = () => {
    hiddenInputRef.current?.focus();
    setIsFocused(true);
  };

  const renderBox = (index) => {
    const char = code[index] || '';
    const isActive = isFocused && index === Math.min(code.length, OTP_LENGTH - 1);
    const isFilled = char.length > 0;

    return (
      <TouchableOpacity
        key={index}
        activeOpacity={1}
        onPress={focusHidden}
        style={{
          flex: 1,
          height: 64,
          borderRadius: 16,
          backgroundColor: isActive ? '#FFFFFF' : PALETTE.surface,
          borderWidth: 2,
          borderColor: isActive ? PALETTE.focusBorder : PALETTE.surfaceBorder,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: PALETTE.shadowAccent,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: isActive ? 0.12 : 0,
          shadowRadius: 12,
          elevation: isActive ? 4 : 0,
        }}
      >
        <Text style={{
          fontSize: 28,
          fontWeight: '800',
          color: isFilled ? PALETTE.text : PALETTE.textPlaceholder,
          letterSpacing: -1
        }}>
          {char || '0'}
        </Text>
        {isActive && (
          <View style={{
            position: 'absolute',
            bottom: 10,
            width: 18,
            height: 2.5,
            backgroundColor: PALETTE.accent,
            borderRadius: 2,
          }} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      <LinearGradient
        colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]}
        locations={[0, 0.5, 1]}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />

      {/* Ambient lighting */}
      <View style={{
        position: 'absolute',
        top: -50,
        right: -50,
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: PALETTE.accent,
        opacity: 0.04,
      }} />

      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingVertical: 40 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
              {/* Header */}
              <View style={{ marginBottom: 40 }}>
                <TouchableOpacity
                  onPress={() => router.back()}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: PALETTE.surface,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 28,
                    borderWidth: 1,
                    borderColor: PALETTE.surfaceBorder,
                  }}
                >
                  <Ionicons name="arrow-back" size={22} color={PALETTE.text} />
                </TouchableOpacity>

                <Text style={{
                  fontSize: 34,
                  fontWeight: '800',
                  color: PALETTE.text,
                  marginBottom: 10,
                  letterSpacing: -1.2
                }}>
                  Verify account
                </Text>
                <Text style={{
                  fontSize: 16,
                  color: PALETTE.textSub,
                  lineHeight: 24,
                  fontWeight: '500'
                }}>
                  Enter the 6-digit code we sent to your secure inbox.
                </Text>
              </View>

              {/* OTP Boxes */}
              <View style={{ flexDirection: 'row', gap: 10, marginBottom: 36 }}>
                {Array.from({ length: OTP_LENGTH }).map((_, i) => renderBox(i))}
              </View>

              {/* Hidden Input */}
              <TextInput
                ref={hiddenInputRef}
                value={code}
                onChangeText={handleChange}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                maxLength={OTP_LENGTH}
                style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
              />

              {/* Resend Pill */}
              <View style={{ alignItems: 'center', marginBottom: 36 }}>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: PALETTE.accentGhost,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 100,
                  borderWidth: 1,
                  borderColor: 'rgba(99,102,241,0.08)',
                }}>
                  <Text style={{ color: PALETTE.textSub, fontSize: 13, fontWeight: '600' }}>
                    Didn't get it?{' '}
                  </Text>
                  <TouchableOpacity
                    disabled={resendTimer > 0}
                    onPress={handleResend}
                    activeOpacity={0.7}
                  >
                    <Text style={{
                      color: resendTimer > 0 ? PALETTE.textMuted : PALETTE.accent,
                      fontSize: 13,
                      fontWeight: '800'
                    }}>
                      {resendTimer > 0 ? `Wait ${resendTimer}s` : 'Resend Code'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Verify Button */}
              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <TouchableOpacity
                  onPressIn={animatePress}
                  onPressOut={animateRelease}
                  onPress={handleVerify}
                  disabled={isLoading || code.length !== OTP_LENGTH}
                  activeOpacity={0.9}
                  style={{
                    backgroundColor: (isLoading || code.length !== OTP_LENGTH) ? PALETTE.ctaDisabled : PALETTE.cta,
                    borderRadius: 100,
                    height: 56,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    shadowColor: PALETTE.shadowAccent,
                    shadowOffset: { width: 0, height: 10 },
                    shadowOpacity: (isLoading || code.length !== OTP_LENGTH) ? 0 : 0.22,
                    shadowRadius: 20,
                    elevation: (isLoading || code.length !== OTP_LENGTH) ? 0 : 8,
                  }}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={{
                      color: (isLoading || code.length !== OTP_LENGTH) ? PALETTE.textMuted : '#FFFFFF',
                      fontSize: 16,
                      fontWeight: '700',
                      letterSpacing: -0.2
                    }}>
                      Verify Identity
                    </Text>
                  )}
                </TouchableOpacity>
              </Animated.View>

              {/* Footer */}
              <View style={{ alignItems: 'center', marginTop: 32 }}>
                <Text style={{
                  color: PALETTE.textMuted,
                  fontSize: 13,
                  textAlign: 'center',
                  lineHeight: 20,
                  fontWeight: '500'
                }}>
                  SnapTask Secure Authentication.{'\n'}
                  Your session is private and encrypted.
                </Text>
              </View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

export default Validate;