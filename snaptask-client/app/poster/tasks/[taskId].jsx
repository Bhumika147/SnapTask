import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, View, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import api from "../../../util/requester";
import { useApi } from "../../../util/useApi";
import ActionButtons from "../../../components/poster/Task/ActionButtons";
import AssignedBidSection from "../../../components/poster/Task/AssignedBidSection";
import BidsSection from "../../../components/poster/Task/BidsSection";
import CompletionRequestSection from "../../../components/poster/Task/CompletionRequestSection";
import StatusTimeline from "../../../components/poster/Task/StatusTimeline";
import TaskDescription from "../../../components/poster/Task/TaskDescription";
import TaskHeader from "../../../components/poster/Task/TaskHeader";
import TaskMetaInfo from "../../../components/poster/Task/TaskMetaInfo";
import TaskOverview from "../../../components/poster/Task/TaskOverview";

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
};

const TaskDetail = () => {
  const { taskId } = useLocalSearchParams();
  const { request, data, isLoading, error } = useApi();
  const [taskData, setTaskData] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (taskId) fetchTaskDetail();
  }, [taskId, refreshTrigger]);

  const fetchTaskDetail = async () => {
    const result = await request(api.get(`/poster/task/${taskId}`));
    if (result.ok) setTaskData(result.data);
    else console.log("Error fetching task:", result.error);
  };

  const handleTaskUpdate = () => setRefreshTrigger((prev) => prev + 1);

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: PALETTE.bg }}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Text style={{ color: PALETTE.textSub }}>Loading task details...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: PALETTE.bg }}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Text style={{ color: PALETTE.danger || '#EF4444' }}>Error: {error.detail || "Failed to load task details."}</Text>
      </SafeAreaView>
    );
  }

  if (!taskData) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: PALETTE.bg }}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Text style={{ color: PALETTE.textSub }}>No task data found.</Text>
      </SafeAreaView>
    );
  }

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
        <TaskHeader taskTitle={taskData.title} />

        <ScrollView 
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <View style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
            <TaskOverview
              title={taskData?.title ?? ''}
              status={taskData?.status ?? 'PENDING'}
              category={taskData?.category ?? 'Other'}
              postedOn={taskData?.postedOn ?? null}
              deadline={taskData?.deadline}
              assignedBidInfo={taskData?.assignedBidInfo ?? null}
            />

            <StatusTimeline
              status={taskData.status}
              postedOn={taskData.postedOn}
              deadline={taskData.deadline}
            />

            <TaskDescription description={taskData.description} />

            <TaskMetaInfo
              budget={taskData.budget}
              duration={taskData.duration || "N/A"}
              mode={taskData.mode}
              applicants={taskData.bidsCount || 0}
            />

            {taskData.assignedBidInfo ? (
              <AssignedBidSection info={taskData.assignedBidInfo} />
            ) : (
              <BidsSection bids={taskData.bidsList || []} />
            )}

            {taskData.status !== "COMPLETED" && taskData.taskCompletionRequest && (
              <CompletionRequestSection
                completion={taskData.taskCompletionRequest}
                taskId={taskId}
                onApproved={handleTaskUpdate}
              />
            )}
          </View>
        </ScrollView>

        <ActionButtons
          taskId={taskData.id}
          status={taskData.status}
          taskData={taskData}
          onTaskUpdate={handleTaskUpdate}
        />
      </SafeAreaView>
    </View>
  );
};

export default TaskDetail;