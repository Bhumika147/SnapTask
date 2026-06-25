import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../_layout';

import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "../../util/requester";
import { useApi } from "../../util/useApi";

// ─── SnapTask Atmospheric Palette ───
const PALETTE = {
  bg: '#F8FAFF',
  gradientA: '#F8FAFF',
  gradientB: '#EEF1FF',
  gradientC: '#E8ECF8',
  surface: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  card: 'rgba(255,255,255,0.82)',
  cardBorder: 'rgba(255,255,255,0.9)',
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

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState('');
  const buttonScale = new Animated.Value(1);
  const inputScale = new Animated.Value(1);
  const router = useRouter();

  const { request, isLoading } = useApi();
  const { setUserData } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (!isValidEmail(email)) {
      Alert.alert("Error", "Please enter a valid email address");
      return;
    }

    try {
      const { ok, error, data } = await request(
        api.post("/auth/login", { email, password })
      );

      if (!ok) {
        console.log("trying to login ...... ", error);
        Alert.alert("Login failed", error.detail || "Invalid credentials");
        return;
      }
      const user = data;
      await AsyncStorage.setItem("userData", JSON.stringify(user));
      setUserData(user);
    } catch (err) {
      console.error("Login error:", err);
      Alert.alert("Error", err.detail || "Something went wrong during login");
    }
  };

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const animatePress = (scaleValue) => {
    Animated.spring(scaleValue, {
      toValue: 0.97,
      friction: 5,
      useNativeDriver: true,
    }).start();
  };

  const animateRelease = (scaleValue) => {
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();
  };

  const handleFocus = (field) => {
    setFocusedField(field);
  };

  const handleBlur = () => {
    setFocusedField('');
  };

  const isDisabled = !email || !password || isLoading;

  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      {/* Atmospheric layered gradient */}
      <LinearGradient
        colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]}
        locations={[0, 0.5, 1]}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />

      {/* Ambient light orb — top right */}
      <View style={{
        position: 'absolute',
        top: -80,
        right: -60,
        width: 260,
        height: 260,
        borderRadius: 130,
        backgroundColor: PALETTE.accentSoft,
        opacity: 0.07,
      }} />

      {/* Ambient light orb — bottom left */}
      <View style={{
        position: 'absolute',
        bottom: -100,
        left: -80,
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: PALETTE.accent,
        opacity: 0.05,
      }} />

      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              paddingHorizontal: 24,
              paddingTop: 48,
              paddingBottom: 40
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* ── Brand Identity Mark ── */}
            <View style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              backgroundColor: PALETTE.accent,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 28,
              shadowColor: PALETTE.shadowAccent,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.25,
              shadowRadius: 16,
              elevation: 8,
            }}>
              <Ionicons name="flash" size={26} color="#FFFFFF" />
            </View>

            {/* Header */}
            <View style={{ marginBottom: 40 }}>
              <Text style={{
                fontSize: 36,
                fontWeight: '800',
                color: PALETTE.text,
                marginBottom: 8,
                letterSpacing: -1.2
              }}>
                Welcome back
              </Text>
              <Text style={{
                fontSize: 16,
                color: PALETTE.textSub,
                lineHeight: 24,
                fontWeight: '500'
              }}>
                Sign in to continue to SnapTask.
              </Text>
            </View>

            {/* Form Content */}
            <View style={{ gap: 20 }}>
              {/* Email Input */}
              <View>
                <Text style={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: PALETTE.textSub,
                  marginBottom: 8,
                  marginLeft: 4
                }}>
                  Email Address
                </Text>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderWidth: 1.5,
                  borderColor: focusedField === 'email' ? PALETTE.focusBorder : PALETTE.surfaceBorder,
                  borderRadius: 16,
                  paddingHorizontal: 16,
                  backgroundColor: focusedField === 'email' ? '#FFFFFF' : PALETTE.surface,
                  height: 56,
                }}>
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color={focusedField === 'email' ? PALETTE.accent : PALETTE.textMuted}
                  />
                  <TextInput
                    style={{
                      flex: 1,
                      paddingLeft: 12,
                      fontSize: 16,
                      color: PALETTE.text,
                      fontWeight: '500',
                    }}
                    placeholder="name@example.com"
                    placeholderTextColor={PALETTE.textPlaceholder}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onFocus={() => handleFocus('email')}
                    onBlur={handleBlur}
                  />
                </View>
              </View>

              {/* Password Input */}
              <View>
                <View style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                  paddingHorizontal: 4
                }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: PALETTE.textSub }}>
                    Password
                  </Text>
                  {/* <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      router.push("/auth/forgot-password");
                    }}
                  >
                    <Text style={{ color: PALETTE.accent, fontSize: 13, fontWeight: '600' }}>
                      Forgot?
                    </Text>
                  </TouchableOpacity> */}
                </View>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderWidth: 1.5,
                  borderColor: focusedField === 'password' ? PALETTE.focusBorder : PALETTE.surfaceBorder,
                  borderRadius: 16,
                  paddingHorizontal: 16,
                  backgroundColor: focusedField === 'password' ? '#FFFFFF' : PALETTE.surface,
                  height: 56,
                }}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={focusedField === 'password' ? PALETTE.accent : PALETTE.textMuted}
                  />
                  <TextInput
                    style={{
                      flex: 1,
                      paddingLeft: 12,
                      fontSize: 16,
                      color: PALETTE.text,
                      fontWeight: '500',
                    }}
                    placeholder="Enter password"
                    placeholderTextColor={PALETTE.textPlaceholder}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    onFocus={() => handleFocus('password')}
                    onBlur={handleBlur}
                  />
                  <TouchableOpacity
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setShowPassword(!showPassword);
                    }}
                    style={{ padding: 4 }}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color={PALETTE.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Login Button */}
              <Animated.View style={{ transform: [{ scale: buttonScale }], marginTop: 8 }}>
                <TouchableOpacity
                  onPressIn={() => animatePress(buttonScale)}
                  onPressOut={() => animateRelease(buttonScale)}
                  onPress={async () => {
                    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    handleLogin();
                  }}
                  disabled={isDisabled}
                  activeOpacity={0.9}
                  style={{
                    backgroundColor: isDisabled ? PALETTE.ctaDisabled : PALETTE.cta,
                    borderRadius: 100,
                    height: 56,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    shadowColor: PALETTE.shadowAccent,
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: isDisabled ? 0 : 0.18,
                    shadowRadius: 20,
                    elevation: isDisabled ? 0 : 6,
                  }}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={{
                      color: isDisabled ? PALETTE.textMuted : '#FFFFFF',
                      fontSize: 16,
                      fontWeight: '700',
                      letterSpacing: -0.2
                    }}>
                      Sign In
                    </Text>
                  )}
                </TouchableOpacity>
              </Animated.View>

              {/* Divider */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 4 }}>
                <View style={{ flex: 1, height: 1, backgroundColor: PALETTE.surfaceBorder }} />
                <Text style={{ color: PALETTE.textMuted, fontSize: 12, fontWeight: '600', marginHorizontal: 16, letterSpacing: 1 }}>
                  OR
                </Text>
                <View style={{ flex: 1, height: 1, backgroundColor: PALETTE.surfaceBorder }} />
              </View>

              {/* Secondary Actions */}
              <View style={{ gap: 12 }}>
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    router.push("/auth/register");
                  }}
                  activeOpacity={0.7}
                  style={{
                    height: 56,
                    borderRadius: 100,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: PALETTE.accentGhost,
                    borderWidth: 1,
                    borderColor: 'rgba(99,102,241,0.12)',
                  }}
                >
                  <Text style={{ color: PALETTE.accent, fontSize: 15, fontWeight: '700' }}>
                    Create Account
                  </Text>
                </TouchableOpacity>

             


                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    router.push("/auth/validateAccount");
                  }}
                  activeOpacity={0.7}
                  style={{
                    height: 56,
                    borderRadius: 100,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'transparent',
                    borderWidth: 1.5,
                    borderColor: PALETTE.surfaceBorder,
                  }}
                >
                  <Text style={{ color: PALETTE.textSub, fontSize: 15, fontWeight: '600' }}>
                    Validate Account
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Footer */}
            <View style={{ alignItems: 'center', marginTop: 'auto', paddingTop: 40 }}>
              <Text style={{ color: PALETTE.textMuted, fontSize: 13, textAlign: 'center', lineHeight: 20 }}>
                By continuing, you agree to our{'\n'}
                <Text style={{ color: PALETTE.textSub, fontWeight: '600' }}>Terms of Service</Text> and <Text style={{ color: PALETTE.textSub, fontWeight: '600' }}>Privacy Policy</Text>
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

export default Login;