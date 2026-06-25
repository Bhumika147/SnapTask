import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View, TouchableOpacity, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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
  info: '#3B82F6',          // kept minimal for active
  completedBg: '#E8F5E9',
  currentBg: '#F0FDF4',
  upcomingBg: '#F8FAFC',
};

const StatusTimeline = ({ status, postedOn, deadline }) => {
  // Generate timeline based on status
  const generateTimeline = () => {
    const currentDate = new Date().toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });

    switch (status) {
      case 'ACTIVE':
        return [
          { 
            stage: 'Created', 
            description: 'Task has been created and published',
            completed: true,
            current: true,
            date: postedOn ? new Date(postedOn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : currentDate
          },
          { 
            stage: 'Assigned', 
            description: 'Waiting for someone to accept your task',
            completed: false,
            current: false,
            date: ''
          },
          { 
            stage: 'Completed', 
            description: 'Task successfully delivered',
            completed: false,
            current: false,
            date: ''
          }
        ];
      case 'PENDING':
        return [
          { 
            stage: 'Created', 
            description: 'Task has been created and published',
            completed: true,
            current: false,
            date: postedOn ? new Date(postedOn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : currentDate
          },
          { 
            stage: 'Assigned', 
            description: 'Task has been assigned and work is in progress',
            completed: true,
            current: true,
            date: currentDate
          },
          { 
            stage: 'Completed', 
            description: 'Task successfully delivered',
            completed: false,
            current: false,
            date: deadline ? new Date(deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''
          }
        ];
      case 'COMPLETED':
        return [
          { 
            stage: 'Created', 
            description: 'Task has been created and published',
            completed: true,
            current: false,
            date: postedOn ? new Date(postedOn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : currentDate
          },
          { 
            stage: 'Assigned', 
            description: 'Task was assigned and worked on',
            completed: true,
            current: false,
            date: currentDate
          },
          { 
            stage: 'Completed', 
            description: 'Task successfully delivered',
            completed: true,
            current: true,
            date: currentDate
          }
        ];
      default:
        return [
          { stage: 'Created', description: 'Task has been created', completed: false, current: true, date: '' },
          { stage: 'Assigned', description: 'Looking for the right candidate', completed: false, current: false, date: '' },
          { stage: 'Completed', description: 'Task successfully delivered', completed: false, current: false, date: '' }
        ];
    }
  };

  const timeline = generateTimeline();

  const getStageColor = (completed, isCurrent) => {
    if (completed) return PALETTE.success;
    if (isCurrent) return PALETTE.warning;
    return PALETTE.textMuted;
  };

  const getStageBackground = (completed, isCurrent) => {
    if (completed) return PALETTE.completedBg;
    if (isCurrent) return PALETTE.currentBg;
    return PALETTE.upcomingBg;
  };

  const getStageIcon = (stage, completed, isCurrent) => {
    if (completed) return 'checkmark-circle';
    if (isCurrent) {
      switch (stage) {
        case 'Created': return 'document-text-outline';
        case 'Assigned': return 'person-outline';
        case 'Completed': return 'trophy-outline';
        default: return 'ellipse';
      }
    }
    return 'ellipse-outline';
  };

  const getStatusColor = () => {
    switch (status) {
      case 'COMPLETED': return PALETTE.success;
      case 'PENDING': return PALETTE.warning;
      case 'ACTIVE': return PALETTE.info;
      default: return PALETTE.textMuted;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'COMPLETED': return 'Completed';
      case 'PENDING': return 'In Progress';
      case 'ACTIVE': return 'Active';
      default: return 'Unknown';
    }
  };

  const getResponsiveFontSize = (baseSize) => {
    if (SCREEN_WIDTH < 375) return baseSize - 1;
    if (SCREEN_WIDTH < 414) return baseSize;
    return baseSize + 1;
  };

  const paddingHorizontal = Math.max(20, SCREEN_WIDTH * 0.05);

  return (
    <View style={{
      backgroundColor: PALETTE.surface,
      borderRadius: 28,
      marginBottom: 20,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.04,
      shadowRadius: 20,
      elevation: 3,
      overflow: 'hidden',
    }}>
      {/* Subtle top accent line (status color) */}
      <View style={{
        height: 4,
        width: '100%',
        backgroundColor: getStatusColor(),
      }} />

      <View style={{ paddingHorizontal, paddingVertical: 20 }}>
        {/* Header */}
        <View style={{ 
          flexDirection: 'row', 
          alignItems: 'flex-start', 
          justifyContent: 'space-between', 
          marginBottom: 20 
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <View style={{
              width: SCREEN_WIDTH < 375 ? 40 : 44,
              height: SCREEN_WIDTH < 375 ? 40 : 44,
              borderRadius: 22,
              backgroundColor: PALETTE.surfaceSoft,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 12,
            }}>
              <Ionicons name="time-outline" size={SCREEN_WIDTH < 375 ? 20 : 22} color={PALETTE.textSub} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{
                fontSize: getResponsiveFontSize(18),
                fontWeight: '800',
                color: PALETTE.text,
                marginBottom: 2,
                letterSpacing: -0.3,
              }}>
                Task Status
              </Text>
              <Text style={{
                fontSize: getResponsiveFontSize(13),
                color: PALETTE.textSub,
                fontWeight: '500',
              }}>
                Current: {getStatusText()}
              </Text>
            </View>
          </View>
          <View style={{
            backgroundColor: PALETTE.surfaceSoft,
            paddingHorizontal: SCREEN_WIDTH < 375 ? 10 : 14,
            paddingVertical: SCREEN_WIDTH < 375 ? 5 : 7,
            borderRadius: 20,
            marginLeft: 8,
          }}>
            <Text style={{
              fontSize: SCREEN_WIDTH < 375 ? 12 : 14,
              fontWeight: '700',
              color: getStatusColor(),
              textAlign: 'center',
            }}>
              {getStatusText()}
            </Text>
          </View>
        </View>

        {/* Timeline Stages */}
        <View style={{ gap: 12 }}>
          {timeline.map((stage, index) => {
            const isCurrent = stage.current;
            const isUpcoming = !stage.completed && !isCurrent;
            const stageColor = getStageColor(stage.completed, isCurrent);
            const stageBg = getStageBackground(stage.completed, isCurrent);
            
            return (
              <View 
                key={stage.stage}
                style={{ 
                  flexDirection: 'row', 
                  alignItems: 'flex-start',
                  padding: 16,
                  borderRadius: 20,
                  backgroundColor: stageBg,
                }}
              >
                {/* Timeline Indicator */}
                <View style={{ 
                  width: 32, 
                  alignItems: 'center', 
                  marginRight: 12 
                }}>
                  <View style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: stageColor,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Ionicons 
                      name={getStageIcon(stage.stage, stage.completed, isCurrent)} 
                      size={14} 
                      color="#FFFFFF" 
                    />
                  </View>
                  {index < timeline.length - 1 && (
                    <View style={{
                      width: 2,
                      height: 20,
                      backgroundColor: stage.completed ? stageColor : PALETTE.surfaceBorder,
                      marginTop: 6,
                      borderRadius: 1,
                    }} />
                  )}
                </View>

                {/* Stage Content */}
                <View style={{ flex: 1 }}>
                  <View style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    marginBottom: 4,
                    flexWrap: 'wrap',
                    gap: 6,
                  }}>
                    <Text style={{
                      fontSize: getResponsiveFontSize(15),
                      fontWeight: '700',
                      color: stage.completed || isCurrent ? PALETTE.text : PALETTE.textMuted,
                    }}>
                      {stage.stage}
                    </Text>
                    <View style={{
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 12,
                      backgroundColor: stage.completed ? PALETTE.completedBg : 
                                     isCurrent ? PALETTE.currentBg : PALETTE.surfaceSoft,
                    }}>
                      <Text style={{
                        fontSize: 10,
                        fontWeight: '700',
                        color: stageColor,
                        textTransform: 'uppercase',
                      }}>
                        {stage.completed ? 'Completed' : 
                         isCurrent ? 'Current' : 'Upcoming'}
                      </Text>
                    </View>
                  </View>
                  <Text style={{
                    fontSize: getResponsiveFontSize(13),
                    color: PALETTE.textSub,
                    lineHeight: 20,
                    marginBottom: 6,
                  }}>
                    {stage.description}
                  </Text>
                  {stage.date && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Ionicons name="calendar-outline" size={12} color={stageColor} />
                      <Text style={{
                        fontSize: 11,
                        fontWeight: '500',
                        color: stageColor,
                      }}>
                        {stage.date}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Legend */}
        <View style={{ 
          flexDirection: 'row', 
          justifyContent: 'space-around', 
          marginTop: 20, 
          paddingTop: 16, 
          borderTopWidth: 1, 
          borderTopColor: PALETTE.surfaceBorder,
        }}>
          {[
            { color: PALETTE.success, label: 'Completed', icon: 'checkmark-circle' },
            { color: PALETTE.warning, label: 'Current', icon: 'ellipse' },
            { color: PALETTE.textMuted, label: 'Upcoming', icon: 'ellipse-outline' },
          ].map((item, index) => (
            <View key={index} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name={item.icon} size={12} color={item.color} />
              <Text style={{ fontSize: 11, fontWeight: '500', color: PALETTE.textMuted }}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default StatusTimeline;