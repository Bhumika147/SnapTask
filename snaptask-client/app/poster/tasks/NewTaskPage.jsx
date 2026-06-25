import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from 'expo-linear-gradient';
import { api } from "../../../util/requester";
import { useApi } from "../../../util/useApi";
import { useRouter } from 'expo-router';

import BasicInfoStep from "../../../components/poster/TaskPageComponents/BasicInfoStep";
import CategoryStep from '../../../components/poster/TaskPageComponents/CategoryStep';
import PaymentStep from '../../../components/poster/TaskPageComponents/PaymentStep';
import PreviewStep from '../../../components/poster/TaskPageComponents/PreviewStep';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Premium neutral palette
const PALETTE = {
  bg: '#F8FAFF',
  gradientA: '#F8FAFF',
  gradientB: '#EEF1FF',
  gradientC: '#E8ECF8',
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',        // dark charcoal
  progressBg: '#E2E4F0',
  progressFill: '#1E293B',
};

const NewTaskPage = ({ navigation, onTaskCreated }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    deadline: null,
    isPaid: true,
    budget: '',
    mode: 'REMOTE'
  });

  const { request, data, isLoading, error } = useApi();
  const router = useRouter();

  const steps = [
    { id: 1, title: 'Basic Info' },
    { id: 2, title: 'Category & Deadline' },
    { id: 3, title: 'Payment' },
    { id: 4, title: 'Preview' },
  ];

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      router.back();
    }
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTaskCreated = async (formData) => {
    const payload = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      mode: formData.mode,
      deadline: formData.deadline,
      isUnpaid: !formData.isPaid,
      budget: parseFloat(formData.budget) || 0,
    };

    const response = await request(api.post("/poster/create", payload));

    if (response.ok) {
      Alert.alert(
        "Success!",
        "Your task has been posted successfully 🎉",
        [
          {
            text: "OK",
            onPress: () => {
              onTaskCreated?.({
                status: response.status,  
                title: "Success",
                message: "Task posted successfully ",
              });
              router.back();
            }
          }
        ]
      );
    } else {
      Alert.alert(
        "Error",
        response.error?.detail || response.error?.message || "Something went wrong. Please try again.",
        [{ text: "OK" }]
      );
    }
  };

  const handleSubmit = () => {
    handleTaskCreated(formData);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInfoStep 
            formData={formData} 
            updateFormData={updateFormData} 
            screenWidth={SCREEN_WIDTH}
          />
        );
      case 2:
        return (
          <CategoryStep 
            formData={formData} 
            updateFormData={updateFormData} 
            screenWidth={SCREEN_WIDTH}
          />
        );
      case 3:
        return (
          <PaymentStep 
            formData={formData} 
            updateFormData={updateFormData} 
            screenWidth={SCREEN_WIDTH}
          />
        );
      case 4:
        return (
          <PreviewStep 
            formData={formData} 
            screenWidth={SCREEN_WIDTH}
          />
        );
      default:
        return null;
    }
  };

  const progressPercentage = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      {/* Atmospheric gradient background */}
      <LinearGradient
        colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]}
        locations={[0, 0.5, 1]}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />
      {/* Ambient orbs */}
      <View style={{
        position: 'absolute',
        top: -80,
        right: -60,
        width: 260,
        height: 260,
        borderRadius: 130,
        backgroundColor: '#6366F1',
        opacity: 0.07,
      }} />
      <View style={{
        position: 'absolute',
        bottom: -100,
        left: -80,
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: '#4338CA',
        opacity: 0.05,
      }} />

      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        {/* Header – transparent, no heavy background */}
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 20,
          paddingVertical: 16,
        }}>
          <TouchableOpacity 
            onPress={handleBack}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: 'rgba(255,255,255,0.8)',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 12,
            }}
          >
            <Ionicons name="chevron-back" size={22} color={PALETTE.textSub} />
          </TouchableOpacity>
          
          <View style={{ flex: 1 }}>
            <Text style={{ 
              fontSize: 22, 
              fontWeight: '800', 
              color: PALETTE.text,
              letterSpacing: -0.3,
              marginBottom: 2,
            }}>
              Create New Task
            </Text>
            <Text style={{ 
              fontSize: 13, 
              color: PALETTE.textSub,
              fontWeight: '500',
            }}>
              Step {currentStep} of {steps.length} • {steps[currentStep - 1]?.title}
            </Text>
          </View>
        </View>

        {/* Progress bar – neutral */}
        <View style={{
          height: 3,
          backgroundColor: PALETTE.progressBg,
          width: '100%',
          marginVertical: 8,
        }}>
          <View style={{
            height: '100%',
            backgroundColor: PALETTE.progressFill,
            width: `${progressPercentage}%`,
            borderRadius: 2,
          }} />
        </View>

        {/* Content */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 16 }}>
              {renderStep()}
            </View>
          </ScrollView>

          {/* Footer buttons – pill shape, neutral */}
          <View style={{
            paddingHorizontal: 20,
            paddingVertical: 16,
            backgroundColor: 'transparent',
            borderTopWidth: 1,
            borderTopColor: PALETTE.surfaceBorder,
            paddingBottom: Platform.OS === 'ios' ? 34 : 20,
          }}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {currentStep > 1 && (
                <TouchableOpacity
                  style={{
                    flex: 1,
                    paddingVertical: 14,
                    backgroundColor: PALETTE.surfaceSoft,
                    borderRadius: 40,
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: PALETTE.surfaceBorder,
                  }}
                  onPress={prevStep}
                  disabled={isLoading}
                >
                  <Text style={{
                    fontSize: 15,
                    fontWeight: '600',
                    color: PALETTE.textSub,
                  }}>
                    Back
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={{
                  flex: 1,
                  paddingVertical: 14,
                  backgroundColor: isLoading ? PALETTE.textMuted : PALETTE.accent,
                  borderRadius: 40,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                  gap: 8,
                }}
                onPress={currentStep === steps.length ? handleSubmit : nextStep}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={{
                      fontSize: 15,
                      fontWeight: '700',
                      color: '#FFFFFF',
                    }}>
                      {currentStep === steps.length ? 'Post Task' : 'Next'}
                    </Text>
                    {currentStep === steps.length && (
                      <Ionicons name="send" size={16} color="#FFFFFF" />
                    )}
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>

        {/* Loading overlay */}
        {isLoading && (
          <View style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}>
            <View style={{
              backgroundColor: PALETTE.surface,
              padding: 24,
              borderRadius: 24,
              alignItems: 'center',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.1,
              shadowRadius: 12,
              elevation: 5,
              minWidth: 200,
            }}>
              <ActivityIndicator size="large" color={PALETTE.accent} />
              <Text style={{ 
                fontSize: 16, 
                fontWeight: '700', 
                color: PALETTE.text, 
                marginTop: 16,
                textAlign: 'center',
              }}>
                Creating your task...
              </Text>
              <Text style={{ 
                fontSize: 13, 
                color: PALETTE.textSub, 
                marginTop: 8,
                textAlign: 'center',
              }}>
                Please wait a moment
              </Text>
            </View>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
};

export default NewTaskPage;