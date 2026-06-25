import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  FlatList,
  StatusBar,
  StyleSheet,
  TextInput,
  Modal,
  TouchableOpacity,
  Text,
  Platform,
  TouchableWithoutFeedback,
  Dimensions,
  Animated,
  ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApi } from '../../../util/useApi';
import { api } from '../../../util/requester';
import { useAuth } from '../../_layout';

// Import existing components (reuse, not redefine)
import TabButton from '../../../components/seeker/task/TabButton';
import TaskCard from '../../../components/seeker/task/TaskCard';
import EmptyState from '../../../components/seeker/task/EmptyState';
import FloatingActionButton from '../../../components/seeker/task/FloatingActionButton';

// ─── SnapTask Atmospheric Palette (exactly from Login) ───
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

const { width: screenWidth } = Dimensions.get('window');

export default function SeekerTasksScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('new');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [customCategory, setCustomCategory] = useState('');
  const { userData } = useAuth();
  const { request } = useApi();

  const [newTaskData, setNewTaskData] = useState([]);
  const [pendingTaskData, setPendingTaskData] = useState([]);
  const [completedTaskData, setCompletedTaskData] = useState([]);
  const [newTasksLoading, setNewTasksLoading] = useState(false);
  const [newTasksError, setNewTasksError] = useState(null);
  const [pendingTasksLoading, setPendingTasksLoading] = useState(false);
  const [pendingTasksError, setPendingTasksError] = useState(null);
  const [completedTasksLoading, setCompletedTasksLoading] = useState(false);
  const [completedTasksError, setCompletedTasksError] = useState(null);

  const scrollY = useRef(new Animated.Value(0)).current;

  const categories = [
    { name: 'Design & Creative', icon: 'color-palette' },
    { name: 'Graphic Design', icon: 'color-palette' },
    { name: 'Development & IT', icon: 'code' },
    { name: 'Writing & Translation', icon: 'create' },
    { name: 'Marketing', icon: 'megaphone' },
    { name: 'Administrative', icon: 'document-text' },
    { name: 'Customer Service', icon: 'headset' },
    { name: 'Other', icon: 'ellipsis-horizontal' },
  ];

  const TABS = [
    { id: 'new', label: 'Explore' },
    { id: 'pending', label: 'Active' },
    { id: 'completed', label: 'History' },
  ];

  useEffect(() => {
    if (activeTab === 'new') fetchNewTasks();
    else if (activeTab === 'pending') fetchPendingTasks();
    else if (activeTab === 'completed') fetchCompletedTasks();
  }, [activeTab, selectedCategory]);

  const fetchNewTasks = async () => {
    setNewTasksLoading(true);
    setNewTasksError(null);
    let categoryParam = 'Development & IT';
    if (selectedCategory) {
      categoryParam = selectedCategory.name === 'Other' ? customCategory : selectedCategory.name;
    }
    const endpoint = `/seeker/tasks/summery${categoryParam ? `?category=${encodeURIComponent(categoryParam)}` : ''}`;
    const response = await request(api.get(endpoint));
    if (response.ok) {
      setNewTaskData(response.data || []);
    } else {
      setNewTasksError(response.error?.detail || 'Failed to fetch new tasks');
      setNewTaskData([]);
    }
    setNewTasksLoading(false);
  };

  const fetchPendingTasks = async () => {
    setPendingTasksLoading(true);
    setPendingTasksError(null);
    const response = await request(api.get('/seeker/tasks/assigned'));
    if (response.ok) {
      setPendingTaskData(response.data || []);
    } else {
      setPendingTasksError(response.error?.detail || 'Failed to fetch active tasks');
      setPendingTaskData([]);
    }
    setPendingTasksLoading(false);
  };

  const fetchCompletedTasks = async () => {
    setCompletedTasksLoading(true);
    setCompletedTasksError(null);
    const response = await request(api.get('/seeker/tasks/completed'));
    if (response.ok) {
      setCompletedTaskData(response.data || []);
    } else {
      setCompletedTasksError(response.error?.detail || 'Failed to fetch completed tasks');
      setCompletedTaskData([]);
    }
    setCompletedTasksLoading(false);
  };

  const getCurrentTasks = () => {
    switch (activeTab) {
      case 'new': return newTaskData;
      case 'pending': return pendingTaskData;
      case 'completed': return completedTaskData;
      default: return newTaskData;
    }
  };

  const getCurrentLoadingState = () => {
    switch (activeTab) {
      case 'new': return newTasksLoading;
      case 'pending': return pendingTasksLoading;
      case 'completed': return completedTasksLoading;
      default: return false;
    }
  };

  const getCurrentErrorState = () => {
    switch (activeTab) {
      case 'new': return newTasksError;
      case 'pending': return pendingTasksError;
      case 'completed': return completedTasksError;
      default: return null;
    }
  };

  const hasNoTasks = () => {
    return !getCurrentLoadingState() && !getCurrentErrorState() && getCurrentTasks().length === 0;
  };

  const handleCategorySelect = (category) => {
    if (category.name === 'Other') {
      setSelectedCategory(category);
      setCustomCategory('');
    } else {
      setSelectedCategory(category);
      setShowCategoryModal(false);
    }
  };

  const handleCustomCategorySubmit = () => {
    if (customCategory.trim()) {
      setSelectedCategory({ name: customCategory, icon: 'ellipsis-horizontal' });
      setShowCategoryModal(false);
    }
  };

  const clearCategoryFilter = () => {
    setSelectedCategory(null);
    setCustomCategory('');
  };

  const handleRetry = () => {
    if (activeTab === 'new') fetchNewTasks();
    else if (activeTab === 'pending') fetchPendingTasks();
    else fetchCompletedTasks();
  };

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 50],
    outputRange: [1, 0.85],
    extrapolate: 'clamp',
  });

  const headerScale = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0.96],
    extrapolate: 'clamp',
  });

  const currentLoading = getCurrentLoadingState();
  const currentError = getCurrentErrorState();
  const currentTasks = getCurrentTasks();
  const showEmptyState = hasNoTasks();

  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      {/* Atmospheric layered gradient (same as Login) */}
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

      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        {/* Animated Header */}
        <Animated.View style={[styles.header, { opacity: headerOpacity, transform: [{ scale: headerScale }] }]}>
          <View>
            <Text style={styles.greetingText}>Hello, {userData?.name?.split(' ')[0] || "Seeker"}</Text>
            <Text style={styles.headerTitle}>
              {activeTab === 'new' ? 'Find Tasks' : activeTab === 'pending' ? 'Active Work' : 'Task History'}
            </Text>
          </View>
          <TouchableOpacity style={styles.notificationButton} onPress={() => router.push('/seeker/notifications')}>
            <Ionicons name="notifications-outline" size={22} color={PALETTE.text} />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </Animated.View>

        {/* Premium Tabs */}
        <View style={styles.tabsWrapper}>
          <View style={styles.tabsContainer}>
            {TABS.map(tab => (
              <TabButton
                key={tab.id}
                label={tab.label}
                isActive={activeTab === tab.id}
                onPress={() => setActiveTab(tab.id)}
              />
            ))}
          </View>
        </View>

        {/* Filter Bar (only for Explore tab) */}
        {activeTab === 'new' && (
          <View style={styles.filterSection}>
            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => setShowCategoryModal(true)}
              disabled={currentLoading}
            >
              <Ionicons name="options-outline" size={18} color={PALETTE.textSub} />
              <Text style={styles.filterButtonText}>
                {selectedCategory ? selectedCategory.name : 'All Categories'}
              </Text>
              <Ionicons name="chevron-down" size={14} color={PALETTE.textMuted} />
            </TouchableOpacity>
            {selectedCategory && (
              <TouchableOpacity style={styles.clearFilterButton} onPress={clearCategoryFilter}>
                <Ionicons name="close-circle" size={20} color={PALETTE.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Content Area */}
        <View style={styles.content}>
          {currentLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={PALETTE.accentSoft} />
              <Text style={styles.loadingText}>Loading tasks...</Text>
            </View>
          ) : currentError ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
              <Text style={styles.errorText}>{currentError}</Text>
              <TouchableOpacity onPress={handleRetry} style={styles.retryButton}>
                <Text style={styles.retryButtonText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={currentTasks}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TaskCard task={item} status={activeTab} router={router} />
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                { useNativeDriver: false }
              )}
              ListEmptyComponent={showEmptyState ? <EmptyState status={activeTab} /> : null}
            />
          )}
        </View>
      </SafeAreaView>

      <FloatingActionButton />

      {/* Category Modal (same styling, but keep existing logic) */}
      <Modal
        visible={showCategoryModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <TouchableWithoutFeedback onPress={() => setShowCategoryModal(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Categories</Text>
                  <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                    <Ionicons name="close" size={24} color={PALETTE.text} />
                  </TouchableOpacity>
                </View>

                {selectedCategory?.name === 'Other' ? (
                  <View style={styles.customCategoryContainer}>
                    <Text style={styles.customCategoryLabel}>Custom Category</Text>
                    <TextInput
                      style={styles.customCategoryInput}
                      placeholder="Enter category name..."
                      placeholderTextColor={PALETTE.textMuted}
                      value={customCategory}
                      onChangeText={setCustomCategory}
                      autoFocus
                    />
                    <TouchableOpacity
                      style={[styles.modalSubmitButton, !customCategory.trim() && styles.disabledButton]}
                      onPress={handleCustomCategorySubmit}
                      disabled={!customCategory.trim()}
                    >
                      <Text style={styles.modalSubmitButtonText}>Filter Now</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <FlatList
                    data={categories}
                    keyExtractor={(item) => item.name}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={[
                          styles.categoryItem,
                          selectedCategory?.name === item.name && styles.categoryItemActive
                        ]}
                        onPress={() => handleCategorySelect(item)}
                      >
                        <Ionicons
                          name={item.icon}
                          size={20}
                          color={selectedCategory?.name === item.name ? PALETTE.accentSoft : PALETTE.textSub}
                        />
                        <Text style={[
                          styles.categoryItemText,
                          selectedCategory?.name === item.name && styles.categoryItemTextActive
                        ]}>
                          {item.name}
                        </Text>
                        {selectedCategory?.name === item.name && (
                          <Ionicons name="checkmark" size={20} color={PALETTE.accentSoft} />
                        )}
                      </TouchableOpacity>
                    )}
                  />
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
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
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PALETTE.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: PALETTE.surfaceBorder,
  },
  notificationBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
    borderColor: PALETTE.surface,
  },
  tabsWrapper: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F2F6',
    borderRadius: 40,
    padding: 4,
  },
  filterSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PALETTE.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: PALETTE.surfaceBorder,
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: PALETTE.textSub,
    marginHorizontal: 8,
  },
  clearFilterButton: {
    marginLeft: 12,
  },
  content: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: PALETTE.textMuted,
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 15,
    color: PALETTE.textSub,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: PALETTE.cta,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 40,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: PALETTE.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: PALETTE.text,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.surfaceBorder,
  },
  categoryItemActive: {
    backgroundColor: PALETTE.accentGhost,
  },
  categoryItemText: {
    flex: 1,
    fontSize: 16,
    color: PALETTE.textSub,
    marginLeft: 16,
    fontWeight: '500',
  },
  categoryItemTextActive: {
    color: PALETTE.accent,
    fontWeight: '600',
  },
  customCategoryContainer: {
    paddingHorizontal: 24,
  },
  customCategoryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: PALETTE.textSub,
    marginBottom: 12,
  },
  customCategoryInput: {
    backgroundColor: PALETTE.surface,
    borderWidth: 1,
    borderColor: PALETTE.surfaceBorder,
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: PALETTE.text,
    marginBottom: 20,
  },
  modalSubmitButton: {
    backgroundColor: PALETTE.cta,
    borderRadius: 40,
    padding: 16,
    alignItems: 'center',
  },
  modalSubmitButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.5,
  },
});