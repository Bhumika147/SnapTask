import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
  ActivityIndicator
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "../../../util/requester";
import { useApi } from "../../../util/useApi";
import StatusModal from "../../common/StatusModal";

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

const CompletionRequestSheet = ({ taskId, onClose }) => {
  const insets = useSafeAreaInsets();
  const { request, isLoading } = useApi();
  const [note, setNote] = useState("");
  const [submissionLinks, setSubmissionLinks] = useState([""]);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    status: "info",
    title: "",
    message: "",
  });

  const handleAddLink = () => setSubmissionLinks([...submissionLinks, ""]);

  const handleLinkChange = (text, index) => {
    const updated = [...submissionLinks];
    updated[index] = text;
    setSubmissionLinks(updated);
  };

  const handleRemoveLink = (index) => {
    setSubmissionLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    const filteredLinks = submissionLinks.filter(l => l.trim() !== "");
    const payload = { taskId, note, submissionLinks: filteredLinks };
    const response = await request(api.post("/seeker/task/complete_request", payload));

    if (response.ok) {
      setModalConfig({
        status: "success",
        title: "Request Submitted",
        message: "Your completion request has been successfully sent to the poster.",
      });
      setModalVisible(true);
      setTimeout(() => {
        setModalVisible(false);
        onClose();
      }, 1800);
    } else {
      setModalConfig({
        status: "error",
        title: "Submission Failed",
        message: response.error?.detail || "Could not process your request.",
      });
      setModalVisible(true);
    }
  };

  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={[
          styles.sheetContainer,
          { paddingBottom: insets.bottom > 0 ? insets.bottom : 20 },
        ]}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={{ flex: 1 }}>
            <View style={styles.handle} />
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>Finish Task</Text>
                <Text style={styles.subtitle}>Submit your work for review</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color={PALETTE.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
              <View style={styles.field}>
                <Text style={styles.label}>Notes to Poster</Text>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  placeholder="Describe what you've completed..."
                  placeholderTextColor={PALETTE.textMuted}
                  style={styles.textArea}
                  multiline
                  maxLength={500}
                />
                <Text style={styles.charCount}>{note.length}/500</Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Deliverable Links</Text>
                {submissionLinks.map((link, index) => (
                  <View key={index} style={styles.linkRow}>
                    <View style={styles.inputContainer}>
                      <Ionicons name="link-outline" size={16} color={PALETTE.textMuted} style={styles.linkIcon} />
                      <TextInput
                        value={link}
                        onChangeText={(text) => handleLinkChange(text, index)}
                        placeholder="https://..."
                        placeholderTextColor={PALETTE.textMuted}
                        style={styles.linkInput}
                      />
                    </View>
                    {submissionLinks.length > 1 && (
                      <TouchableOpacity onPress={() => handleRemoveLink(index)} style={styles.removeBtn}>
                        <Ionicons name="trash-outline" size={18} color={PALETTE.error} />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
                <TouchableOpacity onPress={handleAddLink} style={styles.addLinkButton}>
                  <Ionicons name="add" size={18} color={PALETTE.accentSoft} />
                  <Text style={styles.addLinkText}>Add another deliverable</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            <View style={styles.footer}>
              <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={isLoading}
                onPress={handleSubmit}
                style={[styles.submitButton, isLoading && styles.disabledButton]}
              >
                {isLoading ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={styles.submitText}>Submit Work</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      <StatusModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        status={modalConfig.status}
        title={modalConfig.title}
        message={modalConfig.message}
        showCloseButton={!isLoading}
      />
    </>
  );
};

const styles = StyleSheet.create({
  sheetContainer: {
    backgroundColor: "white",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 12,
    maxHeight: '85%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: PALETTE.surfaceSoft,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: PALETTE.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: PALETTE.textSub,
    fontWeight: '500',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: PALETTE.surfaceSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollBody: {
    paddingBottom: 20,
  },
  field: {
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: PALETTE.textSub,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textArea: {
    backgroundColor: PALETTE.surfaceSoft,
    borderRadius: 16,
    padding: 16,
    minHeight: 120,
    textAlignVertical: "top",
    color: PALETTE.text,
    fontSize: 15,
    fontWeight: '500',
  },
  charCount: {
    textAlign: "right",
    color: PALETTE.textMuted,
    fontSize: 12,
    marginTop: 6,
    fontWeight: '500',
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PALETTE.surfaceSoft,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  linkIcon: {
    marginRight: 8,
  },
  linkInput: {
    flex: 1,
    paddingVertical: 12,
    color: PALETTE.text,
    fontSize: 14,
    fontWeight: '500',
  },
  removeBtn: {
    marginLeft: 12,
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addLinkButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  addLinkText: {
    color: PALETTE.accentSoft,
    marginLeft: 8,
    fontWeight: "700",
    fontSize: 14,
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: PALETTE.surfaceBorder,
  },
  cancelButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: PALETTE.surfaceSoft,
  },
  submitButton: {
    flex: 2,
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: PALETTE.accent,
  },
  cancelText: {
    color: PALETTE.text,
    fontWeight: "700",
    fontSize: 15,
  },
  submitText: {
    color: "white",
    fontWeight: "700",
    fontSize: 15,
  },
  disabledButton: {
    opacity: 0.6,
  },
});

export default CompletionRequestSheet;
