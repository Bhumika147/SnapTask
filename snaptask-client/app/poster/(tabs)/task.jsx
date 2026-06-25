import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import { useEffect, useState } from "react";
import { Alert, Animated, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StatusModal from "../../../components/common/StatusModal";
import CompletedTasks from "../../../components/poster/TaskPageComponents/CompletedTasks";
import PendingTasks from "../../../components/poster/TaskPageComponents/PendingTasks";
import TabSwitcher from "../../../components/poster/TaskPageComponents/TabSwitcher";
import { api } from "../../../util/requester";
import { useApi } from "../../../util/useApi";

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
  accent: '#1E293B',
  success: '#10B981',
  warning: '#F59E0B',
  info: '#3B82F6',
  danger: '#EF4444',
};

const Tasks = () => {
  const [activeTab, setActiveTab] = useState("pending");
  const [statusVisible, setStatusVisible] = useState(false);
  const [statusData, setStatusData] = useState({
    title: "",
    message: "",
    status: 200,
  });
  const [taskData, setTaskData] = useState({
    active: [],
    pending: [],
    completed: [],
  });
  const [activeTaskData, setActiveTaskData] = useState([]);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(30));

  const { request, isLoading } = useApi();
  const router = useRouter();

  // Animation effect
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
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Load tasks
  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await request(api.get("/poster/tasks/summary"));
        if (result.ok && result.data) {
          setTaskData(result.data);
        }
      } catch (error) {
        console.error("Task fetch error:", error);
        Alert.alert("Error", error.detail || "Something went wrong.");
      }
    };
    loadData();
  }, []);

  // Combine active + pending for "pending" tab (shows both)
  useEffect(() => {
    if (taskData) {
      setActiveTaskData([
        ...(taskData.active || []),
        ...(taskData.pending || []),
      ]);
    }
  }, [taskData]);

  const handleTabChange = (tabId) => {
    if (tabId === "new") {
      router.push('/poster/tasks/NewTaskPage');
    } else {
      setActiveTab(tabId);
    }
  };

  const handleTaskCreated = (status) => {
    setStatusData(status);
    setStatusVisible(true);
    setActiveTab("pending");
    refreshTaskData();
  };

  const refreshTaskData = async () => {
    try {
      const result = await request(api.get("/poster/tasks/summary"));
      if (result.ok && result.data) {
        setTaskData(result.data);
      }
    } catch (error) {
      console.error("Task refresh error:", error);
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Loading tasks...</Text>
        </View>
      );
    }
    if (!taskData) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>No data available</Text>
        </View>
      );
    }
    switch (activeTab) {
      case "pending":
        return <PendingTasks data={activeTaskData} />;
      case "completed":
        return <CompletedTasks data={taskData.completed || []} />;
      default:
        return <PendingTasks data={activeTaskData} />;
    }
  };

  const pendingCount = taskData.pending?.length || 0;
  const activeCount = taskData.active?.length || 0;
  const completedCount = taskData.completed?.length || 0;

  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      {/* Atmospheric layered gradient */}
      <LinearGradient
        colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]}
        locations={[0, 0.5, 1]}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />

      {/* Ambient light orbs */}
      <View style={styles.orbTopRight} />
      <View style={styles.orbBottomLeft} />

      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        {/* Header – transparent, no blue gradient */}
        <View style={styles.header}>
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            <Text style={styles.headerTitle}>Tasks</Text>
            <Text style={styles.headerSubtitle}>Manage your projects</Text>
          </Animated.View>
          <TouchableOpacity style={styles.refreshButton} onPress={refreshTaskData}>
            <Ionicons name="refresh-outline" size={22} color={PALETTE.text} />
          </TouchableOpacity>
        </View>

        {/* Stats chips – inline, minimal */}
        <Animated.View style={[styles.statsRow, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={[styles.statChip, { backgroundColor: '#FFF3E0' }]}>
            <View style={[styles.statDot, { backgroundColor: PALETTE.warning }]} />
            <Text style={styles.statText}>{pendingCount} Pending</Text>
          </View>
          <View style={[styles.statChip, { backgroundColor: '#E3F2FD' }]}>
            <View style={[styles.statDot, { backgroundColor: PALETTE.info }]} />
            <Text style={styles.statText}>{activeCount} In Progress</Text>
          </View>
          <View style={[styles.statChip, { backgroundColor: '#E8F5E9' }]}>
            <View style={[styles.statDot, { backgroundColor: PALETTE.success }]} />
            <Text style={styles.statText}>{completedCount} Completed</Text>
          </View>
        </Animated.View>

        {/* Tab Switcher (redesigned component) */}
        <TabSwitcher activeTab={activeTab} onTabChange={handleTabChange} />

        {/* Main content */}
        <View style={styles.content}>
          {renderContent()}
        </View>
      </SafeAreaView>

      {/* Status Modal */}
      <StatusModal
        visible={statusVisible}
        onClose={() => setStatusVisible(false)}
        status={statusData.status}
        title={statusData.title}
        message={statusData.message}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  orbTopRight: {
    position: 'absolute',
    top: -80,
    right: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#6366F1',
    opacity: 0.07,
  },
  orbBottomLeft: {
    position: 'absolute',
    bottom: -100,
    left: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#4338CA',
    opacity: 0.05,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: PALETTE.text,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: PALETTE.textSub,
    fontWeight: '500',
  },
  refreshButton: {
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
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 8,
    gap: 12,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
    color: PALETTE.textSub,
  },
  content: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    fontSize: 14,
    color: PALETTE.textMuted,
  },
});

export default Tasks;