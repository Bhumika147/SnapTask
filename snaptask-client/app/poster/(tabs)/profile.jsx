import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  Text,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
  StatusBar,
  Dimensions,
  StyleSheet,
  Platform,
  Animated,
  TextInput,
  Modal,
  KeyboardAvoidingView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useAuth } from '../../_layout';
import { useApi } from "../../../util/useApi";
import { api } from "../../../util/requester";
import { useRouter } from "expo-router";
import StatusModal from '../../../components/common/StatusModal';

const { width } = Dimensions.get('window');

// ─── Neutral Premium Palette (no blue gradients) ───
const PALETTE = {
  bg: '#F8FAFF',
  gradientA: '#F8FAFF',
  gradientB: '#EEF1FF',
  gradientC: '#E8ECF8',
  surface: '#FFFFFF',
  surfaceSoft: '#F5F7FF',
  surfaceBorder: '#E2E4F0',
  text: '#1E293B',      // dark charcoal
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',    // dark charcoal
  cta: '#1E1B4B',
  danger: '#EF4444',
  success: '#10B981',
};

const ProfileScreen = () => {
  const { logout, userData } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const { request, isLoading } = useApi();
  const [refreshing, setRefreshing] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const router = useRouter();
  
  const [editFormData, setEditFormData] = useState({
    name: '',
    phone: '',
    workplace: '',
    address: '',
    skills: [],
    bio: ''
  });

  const loadProfileData = async () => {
    const response = await request(api.get(`/poster/profile`));
    if (response.ok) {
      setProfileData(response.data);
      setEditFormData({
        name: response.data.name || '',
        phone: response.data.phone || '',
        workplace: response.data.workplace || '',
        address: response.data.address || '',
        skills: response.data.skills || [],
        bio: response.data.bio || ''
      });
    }
  };

  useEffect(() => {
    loadProfileData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfileData();
    setRefreshing(false);
  };

  const fetchCurrentLocation = async () => {
    setIsFetchingLocation(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Allow location access to fetch your current address.');
        return;
      }
      let location = await Location.getCurrentPositionAsync({});
      let reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      if (reverseGeocode.length > 0) {
        const addr = reverseGeocode[0];
        const formattedAddress = `${addr.city || addr.district || ''}, ${addr.region || addr.country || ''}`.trim().replace(/^, /, '');
        setEditFormData(prev => ({ ...prev, address: formattedAddress }));
      }
    } catch (error) {
      Alert.alert('Error', 'Could not fetch location. Please try again.');
    } finally {
      setIsFetchingLocation(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!editFormData.name.trim()) {
      Alert.alert("Error", "Name is required.");
      return;
    }
    setIsSaving(true);
    try {
      const response = await api.put(`/poster/profile`, editFormData);
      if (response.status >= 200 && response.status < 300) {
        await loadProfileData();
        setIsEditModalVisible(false);
        Alert.alert("Success", "Profile updated successfully.");
      } else {
        Alert.alert("Error", "Failed to update profile.");
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoutConfirm = () => {
    setShowLogoutModal(false);
    logout();
    router.replace("/auth/login");
  };

  if (isLoading && !profileData) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator color={PALETTE.textSub} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      <LinearGradient
        colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]}
        locations={[0, 0.5, 1]}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greetingText}>My Account</Text>
            <Text style={styles.headerTitle}>Profile</Text>
          </View>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => setIsEditModalVisible(true)}
          >
            <Ionicons name="create-outline" size={20} color={PALETTE.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PALETTE.textSub} />
          }
        >
          {profileData && (
            <>
              {/* Profile header */}
              <View style={styles.profileHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarInitial}>{profileData.name?.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.profileInfo}>
                  <Text style={styles.profileName}>{profileData.name}</Text>
                  <Text style={styles.profileEmail}>{profileData.email}</Text>
                </View>
              </View>

              {/* Bio */}
              {profileData.bio ? (
                <View style={styles.bioContainer}>
                  <Ionicons name="chatbubble-ellipses-outline" size={16} color={PALETTE.textMuted} />
                  <Text style={styles.bioText}>{profileData.bio}</Text>
                </View>
              ) : (
                <TouchableOpacity 
                  style={styles.addBioContainer}
                  onPress={() => setIsEditModalVisible(true)}
                >
                  <Ionicons name="add-circle-outline" size={18} color={PALETTE.textMuted} />
                  <Text style={styles.addBioText}>Add a bio</Text>
                </TouchableOpacity>
              )}

              {/* Stats row */}
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{profileData.rating || '5.0'}</Text>
                  <Text style={styles.statLabel}>Rating</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{profileData.tasksPosted || '0'}</Text>
                  <Text style={styles.statLabel}>Tasks Posted</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>Poster</Text>
                  <Text style={styles.statLabel}>Role</Text>
                </View>
              </View>

              {/* Personal Info */}
              <View style={styles.section}>
                <Text style={styles.sectionHeader}>Personal</Text>
                <InfoRow icon="call-outline" label="Phone" value={profileData.phone || 'Not set'} />
                <InfoRow icon="school-outline" label="Organization" value={profileData.workplace || 'Not set'} />
                <InfoRow icon="location-outline" label="Location" value={profileData.address || 'Not set'} isLast />
              </View>

              {/* Skills */}
              <View style={styles.section}>
                <Text style={styles.sectionHeader}>Skills / Expertise</Text>
                <View style={styles.skillsContainer}>
                  {profileData.skills?.length > 0 ? (
                    profileData.skills.map((skill, i) => (
                      <View key={i} style={styles.skillChip}>
                        <Text style={styles.skillChipText}>{skill}</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={styles.emptyText}>No skills added yet</Text>
                  )}
                </View>
              </View>

              {/* Account Actions */}
              <View style={styles.section}>
                <Text style={styles.sectionHeader}>Account</Text>
                <TouchableOpacity 
                  style={styles.actionRow}
                  onPress={() => setShowLogoutModal(true)}
                >
                  <Ionicons name="log-out-outline" size={20} color={PALETTE.danger} />
                  <Text style={[styles.actionText, { color: PALETTE.danger }]}>Sign Out</Text>
                  <Ionicons name="chevron-forward" size={16} color={PALETTE.textMuted} style={{ marginLeft: 'auto' }} />
                </TouchableOpacity>
              </View>
            </>
          )}
          <View style={{ height: 80 }} />
        </ScrollView>
      </SafeAreaView>

      {/* Edit Modal */}
      <Modal
        visible={isEditModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalContent}
          >
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Edit Profile</Text>
                <Text style={styles.modalSub}>Update your details</Text>
              </View>
              <TouchableOpacity onPress={() => setIsEditModalVisible(false)} style={styles.closeModalBtn}>
                <Ionicons name="close" size={22} color={PALETTE.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScroll}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name</Text>
                <TextInput 
                  style={styles.textInput}
                  value={editFormData.name}
                  onChangeText={(val) => setEditFormData({...editFormData, name: val})}
                  placeholder="Enter your name"
                  placeholderTextColor={PALETTE.textMuted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <TextInput 
                  style={styles.textInput}
                  value={editFormData.phone}
                  onChangeText={(val) => setEditFormData({...editFormData, phone: val})}
                  placeholder="e.g. +1 234 567 890"
                  keyboardType="phone-pad"
                  placeholderTextColor={PALETTE.textMuted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Organization / Workplace</Text>
                <TextInput 
                  style={styles.textInput}
                  value={editFormData.workplace}
                  onChangeText={(val) => setEditFormData({...editFormData, workplace: val})}
                  placeholder="Where do you work/study?"
                  placeholderTextColor={PALETTE.textMuted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Location</Text>
                <View style={styles.locationRow}>
                  <TextInput 
                    style={[styles.textInput, styles.locationInput]}
                    value={editFormData.address}
                    onChangeText={(val) => setEditFormData({...editFormData, address: val})}
                    placeholder="e.g. New York, USA"
                    placeholderTextColor={PALETTE.textMuted}
                  />
                  <TouchableOpacity 
                    style={styles.locationBtn}
                    onPress={fetchCurrentLocation}
                    disabled={isFetchingLocation}
                  >
                    {isFetchingLocation ? (
                      <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                      <Ionicons name="location" size={20} color="#FFF" />
                    )}
                  </TouchableOpacity>
                </View>
                <Text style={styles.inputHelp}>Tap the icon to fetch current location</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>About Me</Text>
                <TextInput 
                  style={[styles.textInput, styles.textArea]}
                  value={editFormData.bio}
                  onChangeText={(val) => setEditFormData({...editFormData, bio: val})}
                  placeholder="Write a short bio..."
                  multiline
                  numberOfLines={4}
                  placeholderTextColor={PALETTE.textMuted}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.cancelBtn}
                onPress={() => setIsEditModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.saveBtn, isSaving && { opacity: 0.7 }]}
                onPress={handleSaveProfile}
                disabled={isSaving}
              >
                {isSaving ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <StatusModal
        visible={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        status="warning"
        title="Confirm Logout"
        message="Are you sure you want to logout? You'll need to sign in again to access your account."
        showCloseButton={true}
        primaryActionLabel="Logout"
        onPrimaryAction={handleLogoutConfirm}
      />
    </View>
  );
};

// Helper Component for Info Rows
const InfoRow = ({ icon, label, value, isLast }) => (
  <View style={[styles.infoRow, isLast && { borderBottomWidth: 0 }]}>
    <Ionicons name={icon} size={20} color={PALETTE.textSub} style={styles.infoIcon} />
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: PALETTE.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 20,
  },
  greetingText: {
    fontSize: 14,
    fontWeight: '500',
    color: PALETTE.textSub,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: PALETTE.text,
    letterSpacing: -0.5,
  },
  editButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PALETTE.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  // Profile header
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
    paddingVertical: 8,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 28,
    backgroundColor: '#E2E4F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 18,
  },
  avatarInitial: {
    fontSize: 28,
    fontWeight: '700',
    color: PALETTE.text,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
    color: PALETTE.text,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: PALETTE.textSub,
    fontWeight: '500',
  },
  bioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PALETTE.surfaceSoft,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    marginBottom: 20,
    gap: 10,
  },
  bioText: {
    flex: 1,
    fontSize: 14,
    color: PALETTE.textSub,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  addBioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PALETTE.surfaceSoft,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    marginBottom: 20,
    gap: 8,
    borderWidth: 1,
    borderColor: PALETTE.surfaceBorder,
    borderStyle: 'dashed',
  },
  addBioText: {
    fontSize: 14,
    color: PALETTE.textMuted,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: PALETTE.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: PALETTE.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: PALETTE.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: PALETTE.surfaceBorder,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: PALETTE.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    paddingLeft: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.surfaceBorder,
  },
  infoIcon: {
    width: 32,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: PALETTE.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
    color: PALETTE.text,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  skillChip: {
    backgroundColor: PALETTE.surfaceSoft,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  skillChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: PALETTE.textSub,
  },
  emptyText: {
    fontSize: 14,
    color: PALETTE.textMuted,
    fontStyle: 'italic',
    marginTop: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 16,
    flex: 1,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    height: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  modalTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: PALETTE.text,
    letterSpacing: -0.5,
  },
  modalSub: {
    fontSize: 14,
    color: PALETTE.textSub,
    fontWeight: '500',
    marginTop: 4,
  },
  closeModalBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: PALETTE.surfaceSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalScroll: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: PALETTE.textSub,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: PALETTE.surfaceSoft,
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: PALETTE.text,
    fontWeight: '500',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  locationInput: {
    flex: 1,
  },
  locationBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: PALETTE.text,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputHelp: {
    fontSize: 11,
    color: PALETTE.textMuted,
    marginTop: 6,
    fontWeight: '500',
    fontStyle: 'italic',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: PALETTE.surfaceBorder,
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 40,
    backgroundColor: PALETTE.surfaceSoft,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: PALETTE.text,
    fontWeight: '700',
    fontSize: 16,
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 40,
    backgroundColor: PALETTE.text,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
});

export default ProfileScreen;