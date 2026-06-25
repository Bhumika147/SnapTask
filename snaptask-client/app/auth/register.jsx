import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    password: '',
    role: 'POSTER'
  });

  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState('');
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const inputRefs = useRef({});
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(20))[0];
  const buttonScale = new Animated.Value(1);
  const router = useRouter();
  const { request } = useApi();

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

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    const { username, email, phone, password, role } = formData;

    if (!username || !email || !phone || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (!isValidEmail(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    if (!isTermsAccepted) {
      Alert.alert('Error', 'Please accept the terms and conditions');
      return;
    }

    setIsLoading(true);
    try {
      const body = { userName: username, email, phone, password, role };
      const { ok, data, error } = await request(api.post("/auth/signup", body));

      if (!ok) {
        Alert.alert(error?.title || "Registration Failed", error?.detail || "Unable to create account.");
        return;
      }

      await AsyncStorage.setItem("pendingVerificationEmail", email);
      router.push("/auth/validate");
    } catch (err) {
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const animatePress = (scaleValue) => {
    Animated.spring(scaleValue, { toValue: 0.97, friction: 5, useNativeDriver: true }).start();
  };
  const animateRelease = (scaleValue) => {
    Animated.spring(scaleValue, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  };

  const handleFocus = (field) => {
    setFocusedField(field);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleBlur = () => {
    setFocusedField('');
  };

  const getInputStyle = (fieldName) => ({
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: focusedField === fieldName ? PALETTE.focusBorder : PALETTE.surfaceBorder,
    borderRadius: 16,
    paddingHorizontal: 16,
    backgroundColor: focusedField === fieldName ? '#FFFFFF' : PALETTE.surface,
    height: 56,
  });

  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      {/* Atmospheric layered gradient */}
      <LinearGradient
        colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]}
        locations={[0, 0.5, 1]}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />

      {/* Ambient light orb */}
      <View style={{
        position: 'absolute',
        top: -100,
        left: -100,
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: PALETTE.accentSoft,
        opacity: 0.05,
      }} />

      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingVertical: 32 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
              {/* Header */}
              <View style={{ marginBottom: 32 }}>
                <TouchableOpacity
                  onPress={() => router.back()}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: PALETTE.surface,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 24,
                    borderWidth: 1,
                    borderColor: PALETTE.surfaceBorder,
                  }}
                >
                  <Ionicons name="arrow-back" size={22} color={PALETTE.text} />
                </TouchableOpacity>
                <Text style={{
                  fontSize: 32,
                  fontWeight: '800',
                  color: PALETTE.text,
                  marginBottom: 8,
                  letterSpacing: -1
                }}>
                  Join SnapTask
                </Text>
                <Text style={{
                  fontSize: 16,
                  color: PALETTE.textSub,
                  lineHeight: 24,
                  fontWeight: '500'
                }}>
                  Start collaborating with the high-performance workspace.
                </Text>
              </View>

              {/* Form Fields */}
              <View style={{ gap: 18 }}>
                {/* Username */}
                <View>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: PALETTE.textSub, marginBottom: 8, marginLeft: 4 }}>Username</Text>
                  <View style={getInputStyle('username')}>
                    <Ionicons name="person-outline" size={20} color={focusedField === 'username' ? PALETTE.accent : PALETTE.textMuted} />
                    <TextInput
                      style={{ flex: 1, paddingLeft: 12, fontSize: 16, color: PALETTE.text, fontWeight: '500' }}
                      ref={(ref) => inputRefs.current.username = ref}
                      onSubmitEditing={() => inputRefs.current.email.focus()}
                      placeholder="Enter username"
                      placeholderTextColor={PALETTE.textPlaceholder}
                      value={formData.username}
                      onChangeText={(v) => handleInputChange('username', v)}
                      onFocus={() => handleFocus('username')}
                      onBlur={handleBlur}
                      autoCapitalize="words"
                      returnKeyType="next"
                    />
                  </View>
                </View>

                {/* Email */}
                <View>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: PALETTE.textSub, marginBottom: 8, marginLeft: 4 }}>Email Address</Text>
                  <View style={getInputStyle('email')}>
                    <Ionicons name="mail-outline" size={20} color={focusedField === 'email' ? PALETTE.accent : PALETTE.textMuted} />
                    <TextInput
                      style={{ flex: 1, paddingLeft: 12, fontSize: 16, color: PALETTE.text, fontWeight: '500' }}
                      placeholder="name@example.com"
                      placeholderTextColor={PALETTE.textPlaceholder}
                      value={formData.email}
                      onChangeText={(v) => handleInputChange('email', v)}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      onFocus={() => handleFocus('email')}
                      onBlur={handleBlur}
                      returnKeyType="next"
                      ref={(ref) => inputRefs.current.email = ref}
                      onSubmitEditing={() => inputRefs.current.phone.focus()}
                    />
                  </View>
                </View>

                {/* Phone */}
                <View>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: PALETTE.textSub, marginBottom: 8, marginLeft: 4 }}>Phone Number</Text>
                  <View style={getInputStyle('phone')}>
                    <Ionicons name="call-outline" size={20} color={focusedField === 'phone' ? PALETTE.accent : PALETTE.textMuted} />
                    <TextInput
                      style={{ flex: 1, paddingLeft: 12, fontSize: 16, color: PALETTE.text, fontWeight: '500' }}
                      placeholder="Your phone number"
                      placeholderTextColor={PALETTE.textPlaceholder}
                      value={formData.phone}
                      onChangeText={(v) => handleInputChange('phone', v)}
                      keyboardType="phone-pad"
                      onFocus={() => handleFocus('phone')}
                      onBlur={handleBlur}
                      returnKeyType="next"
                      ref={(ref) => inputRefs.current.phone = ref}
                    />
                  </View>
                </View>

                {/* Account Type - Atmospheric Segmented Control */}
                <View>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: PALETTE.textSub, marginBottom: 8, marginLeft: 4 }}>Account Type</Text>
                  <View style={{
                    flexDirection: 'row',
                    backgroundColor: PALETTE.surface,
                    padding: 4,
                    borderRadius: 16,
                    borderWidth: 1.5,
                    borderColor: PALETTE.surfaceBorder,
                  }}>
                    {['POSTER', 'SEEKER'].map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        onPress={() => {
                          handleInputChange('role', opt);
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        }}
                        style={{
                          flex: 1,
                          height: 48,
                          borderRadius: 12,
                          backgroundColor: formData.role === opt ? '#FFFFFF' : 'transparent',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexDirection: 'row',
                          shadowColor: PALETTE.shadowAccent,
                          shadowOffset: { width: 0, height: 2 },
                          shadowOpacity: formData.role === opt ? 0.1 : 0,
                          shadowRadius: 4,
                          elevation: formData.role === opt ? 2 : 0,
                        }}
                      >
                        <Ionicons
                          name={opt === 'POSTER' ? 'briefcase-outline' : 'person-outline'}
                          size={18}
                          color={formData.role === opt ? PALETTE.accent : PALETTE.textSub}
                        />
                        <Text style={{
                          marginLeft: 8,
                          fontSize: 14,
                          fontWeight: '700',
                          color: formData.role === opt ? PALETTE.text : PALETTE.textSub
                        }}>
                          {opt === 'POSTER' ? 'Poster' : 'Seeker'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Password */}
                <View>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: PALETTE.textSub, marginBottom: 8, marginLeft: 4 }}>Password</Text>
                  <View style={getInputStyle('password')}>
                    <Ionicons name="lock-closed-outline" size={20} color={focusedField === 'password' ? PALETTE.accent : PALETTE.textMuted} />
                    <TextInput
                      style={{ flex: 1, paddingLeft: 12, fontSize: 16, color: PALETTE.text, fontWeight: '500' }}
                      placeholder="Create a password"
                      placeholderTextColor={PALETTE.textPlaceholder}
                      value={formData.password}
                      onChangeText={(v) => handleInputChange('password', v)}
                      secureTextEntry={!showPassword}
                      onFocus={() => handleFocus('password')}
                      onBlur={handleBlur}
                      ref={(ref) => inputRefs.current.password = ref}
                      onSubmitEditing={() => inputRefs.current.confirmPassword.focus()}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 4 }}>
                      <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={PALETTE.textMuted} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Confirm Password */}
                <View>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: PALETTE.textSub, marginBottom: 8, marginLeft: 4 }}>Confirm Password</Text>
                  <View style={getInputStyle('confirmPassword')}>
                    <Ionicons name="shield-checkmark-outline" size={20} color={focusedField === 'confirmPassword' ? PALETTE.accent : PALETTE.textMuted} />
                    <TextInput
                      style={{ flex: 1, paddingLeft: 12, fontSize: 16, color: PALETTE.text, fontWeight: '500' }}
                      placeholder="Repeat password"
                      placeholderTextColor={PALETTE.textPlaceholder}
                      value={confirmPassword}
                      onChangeText={(v) => setConfirmPassword(v)}
                      secureTextEntry={!showConfirmPassword}
                      onFocus={() => handleFocus('confirmPassword')}
                      onBlur={handleBlur}
                      ref={(ref) => inputRefs.current.confirmPassword = ref}
                    />
                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={{ padding: 4 }}>
                      <Ionicons name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={PALETTE.textMuted} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Terms and Conditions */}
              <TouchableOpacity
                activeOpacity={0.8}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 20,
                  marginBottom: 28,
                }}
                onPress={() => {
                  setIsTermsAccepted(!isTermsAccepted);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <View style={{
                  width: 22,
                  height: 22,
                  borderRadius: 7,
                  borderWidth: 2,
                  borderColor: isTermsAccepted ? PALETTE.accent : PALETTE.surfaceBorder,
                  backgroundColor: isTermsAccepted ? PALETTE.accent : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 12
                }}>
                  {isTermsAccepted && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                </View>
                <Text style={{ color: PALETTE.textSub, fontSize: 14, flex: 1, fontWeight: '500' }}>
                  I agree to the <Text style={{ color: PALETTE.accent, fontWeight: '700' }}>Terms</Text> and <Text style={{ color: PALETTE.accent, fontWeight: '700' }}>Privacy Policy</Text>
                </Text>
              </TouchableOpacity>

              {/* Register Button */}
              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <TouchableOpacity
                  onPressIn={() => animatePress(buttonScale)}
                  onPressOut={() => animateRelease(buttonScale)}
                  onPress={async () => {
                    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    handleRegister();
                  }}
                  disabled={isLoading || !isTermsAccepted}
                  activeOpacity={0.9}
                  style={{
                    backgroundColor: (isLoading || !isTermsAccepted) ? PALETTE.ctaDisabled : PALETTE.cta,
                    borderRadius: 100,
                    height: 56,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    shadowColor: PALETTE.shadowAccent,
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: (isLoading || !isTermsAccepted) ? 0 : 0.18,
                    shadowRadius: 20,
                    elevation: (isLoading || !isTermsAccepted) ? 0 : 6,
                  }}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={{ color: (isLoading || !isTermsAccepted) ? PALETTE.textMuted : '#FFFFFF', fontSize: 16, fontWeight: '700' }}>Create Account</Text>
                  )}
                </TouchableOpacity>
              </Animated.View>

              {/* Footer */}
              <View style={{ alignItems: 'center', marginTop: 24 }}>
                <TouchableOpacity onPress={() => router.push("/auth/login")}>
                  <Text style={{ color: PALETTE.textSub, fontSize: 15, fontWeight: '500' }}>
                    Already have an account? <Text style={{ color: PALETTE.accent, fontWeight: '700' }}>Sign In</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

export default RegisterPage;