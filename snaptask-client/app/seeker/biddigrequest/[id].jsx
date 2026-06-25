import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
  ActivityIndicator,
  StyleSheet,
  StatusBar
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useApi } from "../../../util/useApi";
import { api } from "../../../util/requester";
import StatusModal from "../../../components/common/StatusModal";

const PALETTE = {
  bg: '#F8FAFF',
  surface: '#FFFFFF',
  surfaceSoft: '#F1F5F9',
  surfaceBorder: '#E2E8F0',
  accent: '#0F172A',
  accentSoft: '#6366F1',
  text: '#0F172A',
  textSub: '#475569',
  textMuted: '#94A3B8',
  error: '#EF4444',
  success: '#10B981',
};

const MakeBidScreen = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const scrollViewRef = useRef(null);
  const { request, isLoading } = useApi();

  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    status: '',
    title: '',
    message: '',
    primaryActionLabel: 'OK'
  });

  const [formData, setFormData] = useState({
    tagline: "",
    bidAmount: "",
    proposal: "",
    similarWorks: [""],
    portfolio: [""], 
    canCompleteInTime: false,
    communicationPreference: "",
    communicationDetail: "",
  });

  const [validationErrors, setValidationErrors] = useState({});
  const communicationOptions = ["In-app Chat", "Email", "Phone Call"];

  const updateFormData = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleAddLink = (field) => {
    setFormData((prev) => ({ ...prev, [field]: [...prev[field], ""] }));
  };

  const handleUpdateLink = (field, index, value) => {
    const updatedLinks = [...formData[field]];
    updatedLinks[index] = value;
    setFormData((prev) => ({ ...prev, [field]: updatedLinks }));
  };

  const handleRemoveLink = (field, index) => {
    if (formData[field].length > 1) {
      const updatedLinks = formData[field].filter((_, i) => i !== index);
      setFormData((prev) => ({ ...prev, [field]: updatedLinks }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.tagline.trim()) errors.tagline = "Required";
    if (!formData.bidAmount.trim() || isNaN(formData.bidAmount) || parseFloat(formData.bidAmount) <= 0) {
      errors.bidAmount = "Invalid amount";
    }
    if (!formData.proposal.trim() || formData.proposal.length < 10) {
      errors.proposal = "Min 10 characters";
    }
    if (!formData.communicationPreference) {
      errors.communicationPreference = "Required";
    }
    if (formData.communicationPreference !== "In-app Chat" && !formData.communicationDetail.trim()) {
      errors.communicationDetail = "Required";
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    Keyboard.dismiss();
    if (!validateForm()) return;

    const filteredSimilarWorks = formData.similarWorks.filter((link) => link.trim() !== "");
    const filteredPortfolio = formData.portfolio.filter((link) => link.trim() !== "");

    const bidData = {
      taskId: id,
      tagline: formData.tagline.trim(),
      proposal: formData.proposal.trim(),
      similarWorks: filteredSimilarWorks,
      portfolio: filteredPortfolio, 
      bidAmount: parseFloat(formData.bidAmount),
      canCompleteInTime: formData.canCompleteInTime,
      communicationPreference: formData.communicationPreference,
      communicationDetail: formData.communicationPreference !== "In-app Chat" 
        ? formData.communicationDetail.trim() 
        : "In-app Chat",
    };

    try {
      const response = await request(api.post('/seeker/makeBid', bidData));
      if (response.ok) {
        setModalConfig({
          status: 'success',
          title: 'Proposal Sent',
          message: 'Your bid has been submitted successfully.',
          primaryActionLabel: 'View Tasks'
        });
        setModalVisible(true);
      } else {
        handleApiError(response.error);
      }
    } catch (err) {
      setModalConfig({
        status: 'error',
        title: 'Network Error',
        message: 'Please check your connection.',
        primaryActionLabel: 'Try Again'
      });
      setModalVisible(true);
    }
  };

  const handleApiError = (error) => {
    setModalConfig({
      status: 'error',
      title: 'Error',
      message: error?.detail || "Something went wrong.",
      primaryActionLabel: 'OK'
    });
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <SafeAreaView edges={['top']} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="close" size={24} color={PALETTE.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Submit Proposal</Text>
          <View style={{ width: 40 }} />
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>Pitch your skills</Text>
            <Text style={styles.infoSub}>Tell the poster why you're the right fit for this task.</Text>
          </View>

          {/* Form Fields */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Tagline</Text>
            <TextInput
              style={[styles.input, validationErrors.tagline && styles.inputError]}
              placeholder="e.g. Senior Mobile Architect"
              placeholderTextColor={PALETTE.textMuted}
              value={formData.tagline}
              onChangeText={(t) => updateFormData("tagline", t)}
            />
            {validationErrors.tagline && <Text style={styles.errorText}>{validationErrors.tagline}</Text>}
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Bid Amount ($)</Text>
            <TextInput
              style={[styles.input, validationErrors.bidAmount && styles.inputError]}
              placeholder="0.00"
              placeholderTextColor={PALETTE.textMuted}
              keyboardType="numeric"
              value={formData.bidAmount}
              onChangeText={(t) => updateFormData("bidAmount", t)}
            />
            {validationErrors.bidAmount && <Text style={styles.errorText}>{validationErrors.bidAmount}</Text>}
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Detailed Proposal</Text>
            <TextInput
              style={[styles.textArea, validationErrors.proposal && styles.inputError]}
              placeholder="Describe your approach, experience, and why you should be hired..."
              placeholderTextColor={PALETTE.textMuted}
              multiline
              numberOfLines={6}
              value={formData.proposal}
              onChangeText={(t) => updateFormData("proposal", t)}
            />
            <Text style={styles.charCount}>{formData.proposal.length}/500</Text>
            {validationErrors.proposal && <Text style={styles.errorText}>{validationErrors.proposal}</Text>}
          </View>

          {/* Links Section */}
          <View style={styles.sectionDivider} />
          <Text style={styles.sectionLabel}>Evidence & Portfolio</Text>

          {formData.similarWorks.map((link, i) => (
            <View key={`similar-${i}`} style={styles.linkRow}>
              <View style={{ flex: 1 }}>
                <TextInput
                  style={styles.input}
                  placeholder="Similar work link (URL)"
                  placeholderTextColor={PALETTE.textMuted}
                  value={link}
                  onChangeText={(t) => handleUpdateLink("similarWorks", i, t)}
                />
              </View>
              {formData.similarWorks.length > 1 && (
                <TouchableOpacity onPress={() => handleRemoveLink("similarWorks", i)} style={styles.removeBtn}>
                  <Ionicons name="trash-outline" size={20} color={PALETTE.error} />
                </TouchableOpacity>
              )}
            </View>
          ))}
          <TouchableOpacity onPress={() => handleAddLink("similarWorks")} style={styles.addLinkBtn}>
            <Ionicons name="add" size={18} color={PALETTE.accentSoft} />
            <Text style={styles.addLinkText}>Add another link</Text>
          </TouchableOpacity>

          {/* Communication Section */}
          <View style={styles.sectionDivider} />
          <Text style={styles.sectionLabel}>Communication</Text>
          <View style={styles.chipRow}>
            {communicationOptions.map((opt) => (
              <TouchableOpacity
                key={opt}
                onPress={() => updateFormData("communicationPreference", opt)}
                style={[
                  styles.chip,
                  formData.communicationPreference === opt && styles.chipActive
                ]}
              >
                <Text style={[
                  styles.chipText,
                  formData.communicationPreference === opt && styles.chipTextActive
                ]}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {validationErrors.communicationPreference && <Text style={styles.errorText}>{validationErrors.communicationPreference}</Text>}

          {formData.communicationPreference && formData.communicationPreference !== "In-app Chat" && (
            <View style={styles.formGroup}>
              <TextInput
                style={styles.input}
                placeholder={`Your ${formData.communicationPreference.toLowerCase()} detail`}
                placeholderTextColor={PALETTE.textMuted}
                value={formData.communicationDetail}
                onChangeText={(t) => updateFormData("communicationDetail", t)}
              />
            </View>
          )}

          <TouchableOpacity
            style={styles.commitmentRow}
            onPress={() => updateFormData("canCompleteInTime", !formData.canCompleteInTime)}
          >
            <View style={[styles.checkbox, formData.canCompleteInTime && styles.checkboxActive]}>
              {formData.canCompleteInTime && <Ionicons name="checkmark" size={14} color="#FFF" />}
            </View>
            <Text style={styles.commitmentText}>I confirm I can complete this task by the deadline.</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSubmit}
            style={[styles.submitButton, isLoading && styles.disabledButton]}
            disabled={isLoading}
          >
            {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitButtonText}>Submit Proposal</Text>}
          </TouchableOpacity>

          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      <StatusModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        status={modalConfig.status}
        title={modalConfig.title}
        message={modalConfig.message}
        primaryActionLabel={modalConfig.primaryActionLabel}
        onPrimaryAction={() => {
          setModalVisible(false);
          if (modalConfig.status === 'success') router.back();
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PALETTE.bg },
  header: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: PALETTE.surfaceBorder },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, height: 56 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: PALETTE.text },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  scrollContent: { padding: 24 },
  infoSection: { marginBottom: 32 },
  infoTitle: { fontSize: 24, fontWeight: '800', color: PALETTE.text, marginBottom: 8, letterSpacing: -0.5 },
  infoSub: { fontSize: 15, color: PALETTE.textSub, fontWeight: '500' },
  formGroup: { marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '700', color: PALETTE.textSub, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { 
    backgroundColor: '#FFFFFF', 
    borderWidth: 1, 
    borderColor: PALETTE.surfaceBorder, 
    borderRadius: 12, 
    padding: 16, 
    fontSize: 15, 
    color: PALETTE.text,
    fontWeight: '500'
  },
  textArea: { 
    backgroundColor: '#FFFFFF', 
    borderWidth: 1, 
    borderColor: PALETTE.surfaceBorder, 
    borderRadius: 12, 
    padding: 16, 
    fontSize: 15, 
    color: PALETTE.text, 
    minHeight: 120, 
    textAlignVertical: 'top',
    fontWeight: '500'
  },
  inputError: { borderColor: PALETTE.error },
  errorText: { color: PALETTE.error, fontSize: 12, marginTop: 4, fontWeight: '600' },
  charCount: { textAlign: 'right', fontSize: 12, color: PALETTE.textMuted, marginTop: 4, fontWeight: '500' },
  sectionDivider: { height: 1, backgroundColor: PALETTE.surfaceBorder, marginVertical: 32 },
  sectionLabel: { fontSize: 16, fontWeight: '700', color: PALETTE.text, marginBottom: 16 },
  linkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  removeBtn: { marginLeft: 12, width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FEF2F2', borderRadius: 12 },
  addLinkBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  addLinkText: { color: PALETTE.accentSoft, fontWeight: '700', fontSize: 14, marginLeft: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: PALETTE.surfaceBorder },
  chipActive: { backgroundColor: PALETTE.accent, borderColor: PALETTE.accent },
  chipText: { fontSize: 14, fontWeight: '600', color: PALETTE.textSub },
  chipTextActive: { color: '#FFFFFF' },
  commitmentRow: { flexDirection: 'row', alignItems: 'center', marginTop: 24, marginBottom: 40 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: PALETTE.surfaceBorder, marginRight: 12, justifyContent: 'center', alignItems: 'center' },
  checkboxActive: { backgroundColor: PALETTE.accent, borderColor: PALETTE.accent },
  commitmentText: { fontSize: 14, color: PALETTE.textSub, fontWeight: '500', flex: 1 },
  submitButton: { backgroundColor: PALETTE.accent, paddingVertical: 18, borderRadius: 16, alignItems: 'center', shadowColor: PALETTE.accent, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 4 },
  submitButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  disabledButton: { opacity: 0.6 }
});

export default MakeBidScreen;