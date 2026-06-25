import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState, useEffect } from 'react';
import { formatDate } from '../../../util/helper';
import { useApi } from '../../../util/useApi';
import { api } from '../../../util/requester';
import { Alert } from 'react-native';
import {
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const BOTTOM_SHEET_HEIGHT =
  Platform.OS === 'ios' ? SCREEN_HEIGHT * 0.92 : SCREEN_HEIGHT * 0.95;

// Premium neutral palette
const PALETTE = {
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',        // dark charcoal
  accentSoft: '#F1F2F6',
};

const EditTaskBottomSheet = ({ visible, onClose, taskData, onSave }) => {
  const insets = useSafeAreaInsets(); 

  const [formData, setFormData] = useState({
    title: taskData?.title || '',
    description: taskData?.description || '',
    budget: taskData?.budget?.toString() || '',
    duration: taskData?.duration || '',
    category: taskData?.category || 'Design',
    deadline: taskData?.deadline ? new Date(taskData.deadline) : new Date(),
    mode: taskData?.mode || 'Remote',
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const { request, isLoading } = useApi();
  const translateY = useRef(new Animated.Value(BOTTOM_SHEET_HEIGHT)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const categories = ['Design', 'Development', 'Writing', 'Marketing', 'Other'];
  const modes = ['Remote', 'On-site', 'Hybrid'];

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: BOTTOM_SHEET_HEIGHT,
          duration: 350,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const formatDateToISO = (date) => date.toISOString();

  const formatDateForDisplay = (date) =>
    date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const handleSave = async () => {
    const payload = {
      taskId: taskData?.id,
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category,
      budget: parseFloat(formData.budget) || 0,
      deadline: formatDateToISO(formData.deadline),
    };

    const result = await request(api.put('/poster/update', payload));

    if (result.ok) {
      Alert.alert('Success', 'Task updated successfully!');
      onSave && onSave();
      onClose();
    } else {
      Alert.alert('Error', result.error?.detail || 'Failed to update task. Try again.');
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setFormData((prev) => ({
        ...prev,
        deadline: selectedDate,
      }));
    }
  };

  const handleTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const currentDate = formData.deadline;
      const newDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate(),
        selectedTime.getHours(),
        selectedTime.getMinutes()
      );
      setFormData((prev) => ({
        ...prev,
        deadline: newDate,
      }));
    }
  };

  const renderInputField = (label, field, placeholder, multiline = false, keyboardType = 'default') => (
    <View style={{ marginBottom: 20 }}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          style={[styles.textInput, multiline && { minHeight: 80, textAlignVertical: 'top' }]}
          placeholder={placeholder}
          placeholderTextColor={PALETTE.textMuted}
          value={formData[field]}
          onChangeText={(value) => handleInputChange(field, value)}
          multiline={multiline}
          keyboardType={keyboardType}
        />
      </View>
    </View>
  );

  const renderDateField = () => (
    <View style={{ marginBottom: 20 }}>
      <Text style={styles.inputLabel}>Deadline</Text>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <TouchableOpacity
          onPress={() => setShowDatePicker(true)}
          style={styles.dateButton}
        >
          <Text style={styles.dateButtonText}>{formatDateForDisplay(formData.deadline)}</Text>
          <Ionicons name="calendar-outline" size={18} color={PALETTE.textSub} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setShowTimePicker(true)}
          style={styles.timeButton}
        >
          <Ionicons name="time-outline" size={18} color={PALETTE.textSub} />
        </TouchableOpacity>
      </View>
      {showDatePicker && (
        <DateTimePicker
          value={formData.deadline}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}
      {showTimePicker && (
        <DateTimePicker
          value={formData.deadline}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleTimeChange}
        />
      )}
    </View>
  );

  const renderSelectField = (label, field, options, selectedValue) => (
    <View style={{ marginBottom: 20 }}>
      <Text style={styles.inputLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {options.map((option) => {
            const isSelected = selectedValue === option;
            return (
              <TouchableOpacity
                key={option}
                onPress={() => handleInputChange(field, option)}
                style={[
                  styles.optionChip,
                  isSelected && styles.optionChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.optionChipText,
                    isSelected && styles.optionChipTextActive,
                  ]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );

  const handleBackgroundPress = () => {
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <Animated.View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', opacity: fadeAnim }}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={handleBackgroundPress} />
        <Animated.View
          style={{
            height: BOTTOM_SHEET_HEIGHT,
            transform: [{ translateY }],
            width: '100%',
          }}
        >
          <View style={styles.sheetContainer}>
            {/* Header – neutral, no gradient */}
            <View style={styles.header}>
              <View>
                <Text style={styles.headerTitle}>Edit Task</Text>
                <Text style={styles.headerSubtitle}>Update your task details</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons name="close" size={22} color={PALETTE.textSub} />
              </TouchableOpacity>
            </View>

            {/* Content */}
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={{ flex: 1 }}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
            >
              <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {renderInputField('Task Title', 'title', 'Enter task title...')}
                {renderInputField('Description', 'description', 'Describe your task...', true)}
                <View style={{ flexDirection: SCREEN_WIDTH < 375 ? 'column' : 'row', gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    {renderInputField('Budget (₹)', 'budget', 'Enter amount', false, 'number-pad')}
                  </View>
                  <View style={{ flex: 1 }}>
                    {renderInputField('Duration', 'duration', 'e.g., 3 days')}
                  </View>
                </View>
                {renderSelectField('Category', 'category', categories, formData.category)}
                {renderSelectField('Work Mode', 'mode', modes, formData.mode)}
                {renderDateField()}
              </ScrollView>
            </KeyboardAvoidingView>

            {/* Fixed Bottom Buttons */}
            <View style={[styles.footer, { paddingBottom: Platform.OS === 'ios' ? insets.bottom + 16 : insets.bottom + 12 }]}>
              <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSave}
                disabled={isLoading}
                style={[styles.saveButton, isLoading && { opacity: 0.7 }]}
              >
                {isLoading ? (
                  <Text style={styles.saveButtonText}>Saving...</Text>
                ) : (
                  <>
                    <Ionicons name="save-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.saveButtonText}>Save Changes</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = {
  sheetContainer: {
    flex: 1,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: PALETTE.surface,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.surfaceBorder,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: PALETTE.text,
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 13,
    color: PALETTE.textSub,
    marginTop: 2,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: PALETTE.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 100,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: PALETTE.textSub,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  inputWrapper: {
    backgroundColor: PALETTE.surfaceSoft,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PALETTE.surfaceBorder,
    paddingHorizontal: 16,
  },
  textInput: {
    fontSize: 15,
    color: PALETTE.text,
    fontWeight: '500',
    paddingVertical: 12,
    minHeight: 48,
  },
  dateButton: {
    flex: 1,
    backgroundColor: PALETTE.surfaceSoft,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PALETTE.surfaceBorder,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateButtonText: {
    fontSize: 15,
    color: PALETTE.text,
    fontWeight: '500',
  },
  timeButton: {
    width: 56,
    backgroundColor: PALETTE.surfaceSoft,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PALETTE.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 40,
    backgroundColor: PALETTE.surfaceSoft,
    borderWidth: 1,
    borderColor: PALETTE.surfaceBorder,
  },
  optionChipActive: {
    backgroundColor: PALETTE.accent,
    borderColor: PALETTE.accent,
  },
  optionChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: PALETTE.textSub,
  },
  optionChipTextActive: {
    color: '#FFFFFF',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: PALETTE.surface,
    borderTopWidth: 1,
    borderTopColor: PALETTE.surfaceBorder,
    paddingHorizontal: 24,
    paddingTop: 16,
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 40,
    backgroundColor: PALETTE.surfaceSoft,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: PALETTE.textSub,
  },
  saveButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 40,
    backgroundColor: PALETTE.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
};

export default EditTaskBottomSheet;