import React from 'react';
import { View, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import EditTaskBottomSheet from './EditTaskBottomSheet';
import { useState } from 'react';
import { useApi } from "../../../util/useApi";
import { api } from "../../../util/requester";
import StatusModal from '../../common/StatusModal';

// Premium neutral palette (consistent with other screens)
const PALETTE = {
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',        // dark charcoal for primary buttons
  danger: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  dangerBg: '#FEF2F2',
};

const ActionButtons = ({ taskId, status, taskData, onTaskUpdate }) => {
  const [isEditSheetVisible, setIsEditSheetVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    status: 'info',
    title: '',
    message: '',
    primaryActionLabel: 'OK'
  });
  const { request, isLoading, error } = useApi();
  const router = useRouter();

  const showEditButton = status !== 'COMPLETED';
  const showDeleteButton = status !== 'PENDING' && status !== 'COMPLETED';
  const showCompleteButton = status === 'active';

  const showModal = (status, title, message, primaryActionLabel = 'OK') => {
    setModalConfig({
      status,
      title,
      message,
      primaryActionLabel
    });
    setModalVisible(true);
  };

  const handleEdit = () => {
    setIsEditSheetVisible(true);
  };

  const handleDelete = () => {
    showModal(
      'warning',
      'Delete Task',
      'Are you sure you want to delete this task? This action cannot be undone.',
      'Delete'
    );
  };

  const confirmDelete = async () => {
    try {
      const response = await request(
        api.delete(`/poster/delete`, { data: { taskId } })
      );
      if (response.ok) {
        showModal('success', 'Success', 'Task deleted successfully');
        setTimeout(() => {
          router.back();
        }, 1500);
      } else {
        showModal('error', 'Task Cannot Be Deleted', error);
      }
    } catch (err) {
      showModal('error', 'Error', err);
      console.error('Delete task error:', err);
    }
  };

  const handleComplete = () => {
    console.log('Mark as completed:', taskId);
  };

  const handleSaveChanges = (updatedData) => {
    console.log('Saving changes:', updatedData);
    if (onTaskUpdate) {
      onTaskUpdate();
    }
  };

  const handleModalPrimaryAction = () => {
    if (modalConfig.status === 'warning' && modalConfig.primaryActionLabel === 'Delete') {
      confirmDelete();
    }
    setModalVisible(false);
  };

  const handleModalClose = () => {
    setModalVisible(false);
  };

  return (
    <>
      <View style={{ paddingHorizontal: 20, paddingVertical: 16, backgroundColor: PALETTE.surface, borderTopWidth: 1, borderTopColor: PALETTE.surfaceBorder }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
          {/* Edit Button */}
          {showEditButton && (
            <TouchableOpacity 
              style={{ flex: 1 }}
              onPress={handleEdit}
              activeOpacity={0.8}
              disabled={isLoading}
            >
              <View style={{
                backgroundColor: PALETTE.accent,
                paddingVertical: 12,
                borderRadius: 40,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}>
                <Ionicons name="create-outline" size={16} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>Edit</Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Delete Button */}
          {showDeleteButton && (
            <TouchableOpacity 
              style={{ flex: 1 }}
              onPress={handleDelete}
              activeOpacity={0.8}
              disabled={isLoading}
            >
              <View style={{
                backgroundColor: PALETTE.dangerBg,
                paddingVertical: 12,
                borderRadius: 40,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                borderWidth: 1,
                borderColor: PALETTE.danger,
              }}>
                {isLoading ? (
                  <ActivityIndicator size="small" color={PALETTE.danger} />
                ) : (
                  <>
                    <Ionicons name="trash-outline" size={16} color={PALETTE.danger} />
                    <Text style={{ color: PALETTE.danger, fontWeight: '700', fontSize: 14 }}>Delete</Text>
                  </>
                )}
              </View>
            </TouchableOpacity>
          )}

          {/* Complete Button */}
          {showCompleteButton && (
            <TouchableOpacity 
              style={{ flex: 1 }}
              onPress={handleComplete}
              activeOpacity={0.8}
              disabled={isLoading}
            >
              <View style={{
                backgroundColor: PALETTE.success,
                paddingVertical: 12,
                borderRadius: 40,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}>
                <Ionicons name="checkmark-done" size={16} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>Complete</Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Completed placeholder */}
          {status === 'COMPLETED' && (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 13, color: PALETTE.textMuted, fontWeight: '500' }}>Task Completed</Text>
            </View>
          )}
        </View>

        {/* Status message */}
        <View style={{ marginTop: 12 }}>
          <Text style={{ fontSize: 11, color: PALETTE.textMuted, textAlign: 'center' }}>
            {status === 'PENDING' && 'Task is PENDING – Edit available only'}
            {status === 'active' && 'Task is ACTIVE – All actions available'}
            {status === 'COMPLETED' && 'Task is COMPLETED – No actions available'}
          </Text>
        </View>
      </View>

      <EditTaskBottomSheet
        visible={isEditSheetVisible}
        onClose={() => setIsEditSheetVisible(false)}
        taskData={taskData}
        onSave={handleSaveChanges}
      />

      <StatusModal
        visible={modalVisible}
        onClose={handleModalClose}
        status={modalConfig.status}
        title={modalConfig.title}
        message={modalConfig.message}
        showCloseButton={modalConfig.status === 'warning'} 
        vibration={modalConfig.status === 'error' || modalConfig.status === 'warning'}
        primaryActionLabel={modalConfig.primaryActionLabel}
        onPrimaryAction={handleModalPrimaryAction}
      />
    </>
  );
};

export default ActionButtons;