import React, { useState } from "react";
import { View, Text, TouchableOpacity, Linking, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import StatusModal from "../../common/StatusModal";
import api from "../../../util/requester";
import { useApi } from "../../../util/useApi";

// Premium neutral palette (consistent with other screens)
const PALETTE = {
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',        // dark charcoal
  success: '#10B981',
  warning: '#F59E0B',
  link: '#3B82F6',          // kept minimal for links only
  disabledBg: '#E2E4F0',
};

const CompletionRequestSection = ({ completion, taskId, onApproved }) => {
  const { request, isLoading } = useApi();

  const [modalConfig, setModalConfig] = useState({
    visible: false,
    status: "",
    title: "",
    message: "",
  });

  const [confirmVisible, setConfirmVisible] = useState(false);

  if (!completion) return null;

  const handleApprove = async () => {
    setConfirmVisible(false);
    const response = await request(api.post(`/poster/${taskId}/approve_completion`));

    if (response.ok) {
      setModalConfig({
        visible: true,
        status: "success",
        title: "Task Approved!",
        message: "You’ve successfully approved this completion request.",
      });
      if (onApproved) onApproved(); 
    } else {
      const { error } = response;
      setModalConfig({
        visible: true,
        status: "error",
        title: "Approval Failed",
        message: error?.detail || "Unable to approve the task at this time. Please try again later.",
      });
    }
  };

  const handleCloseModal = () => {
    setModalConfig((prev) => ({ ...prev, visible: false }));
  };

  const handleCancel = () => {
    setConfirmVisible(false);
  };

  return (
    <View style={{
      backgroundColor: PALETTE.surface,
      borderRadius: 28,
      padding: 20,
      marginTop: 20,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.04,
      shadowRadius: 20,
      elevation: 3,
    }}>
      {/* Header */}
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
        <Ionicons name="checkmark-done-circle-outline" size={22} color={PALETTE.success} />
        <Text style={{ fontSize: 18, fontWeight: "700", marginLeft: 10, color: PALETTE.text, letterSpacing: -0.3 }}>
          Completion Request
        </Text>
      </View>

      {/* Note */}
      <Text style={{ fontSize: 14, color: PALETTE.textSub, lineHeight: 20, marginBottom: 8 }}>
        {completion.note || "No note provided by the seeker."}
      </Text>

      {/* Submission Links */}
      {completion.submissionLinks?.length > 0 && (
        <View style={{ marginTop: 12 }}>
          <Text style={{ fontSize: 14, fontWeight: "600", marginBottom: 8, color: PALETTE.text }}>
            Submission Links
          </Text>
          {completion.submissionLinks.map((link, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => Linking.openURL(link)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: PALETTE.surfaceSoft,
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderRadius: 16,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: PALETTE.surfaceBorder,
              }}
            >
              <Ionicons name="link-outline" size={16} color={PALETTE.link} />
              <Text
                numberOfLines={1}
                style={{
                  marginLeft: 8,
                  fontSize: 13,
                  color: PALETTE.link,
                  textDecorationLine: "underline",
                  flex: 1,
                }}
              >
                {link}
              </Text>
              <Ionicons name="open-outline" size={14} color={PALETTE.textMuted} />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Approve Button – dark charcoal pill shape */}
      <TouchableOpacity
        disabled={isLoading}
        onPress={() => setConfirmVisible(true)}
        style={{
          backgroundColor: isLoading ? PALETTE.disabledBg : PALETTE.accent,
          paddingVertical: 12,
          borderRadius: 40,
          marginTop: 16,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: 8,
        }}
      >
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <>
            <Ionicons name="checkmark-done" size={18} color="#FFFFFF" />
            <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 15 }}>
              Accept Completion
            </Text>
          </>
        )}
      </TouchableOpacity>

      {/* Confirmation Modal */}
      <StatusModal
        visible={confirmVisible}
        status="warning"
        title="Confirm Approval"
        message="Are you sure you want to accept this task completion? Once approved, you cannot undo this action."
        primaryActionLabel="Yes, Accept"
        onPrimaryAction={handleApprove}
        secondaryActionLabel="Cancel"
        onSecondaryAction={handleCancel}
        onClose={handleCancel} 
        showCloseButton={true}
      />

      {/* Result Modal */}
      <StatusModal
        visible={modalConfig.visible}
        status={modalConfig.status}
        title={modalConfig.title}
        message={modalConfig.message}
        onClose={handleCloseModal}
        showCloseButton={true}
        primaryActionLabel="OK"
        onPrimaryAction={handleCloseModal}
      />
    </View>
  );
};

export default CompletionRequestSection;