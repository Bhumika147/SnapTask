import { ScrollView, View, RefreshControl, StatusBar, Text, TextInput, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import QuickActionCard from '../../../components/poster/home/QuickActionCard ';
import TaskTabs from '../../../components/poster/home/TaskTabs ';
import TaskList from '../../../components/poster/home/TaskList ';
import { useState, useEffect } from 'react';
import { useApi } from '../../../util/useApi';
import { api } from "../../../util/requester";
import { useAuth } from '../../_layout';

const { width } = Dimensions.get('window');

// ─── Premium Atmospheric Palette (matches other screens) ───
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
  accent: '#1E293B',      // dark charcoal
  accentSoft: '#F1F2F6',
};

const Home = () => {
  const [activeTab, setActiveTab] = useState('active');
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { userData } = useAuth();
  const { request, data, isLoading, error } = useApi();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    return request(api.get("/poster/tasks/summary"));
  };

  const tasksData = data || { active: [], pending: [], completed: [] };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadData();
    } catch (error) {
      console.log('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
  };

  const clearSearch = () => {
    setSearchQuery("");
  };

  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      {/* Atmospheric layered gradient */}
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
        backgroundColor: '#6366F1',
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
        backgroundColor: '#4338CA',
        opacity: 0.05,
      }} />

      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        {/* Header Section – transparent, no heavy background */}
        <View style={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
            <View style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: PALETTE.surface,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 14,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.04,
              shadowRadius: 8,
              elevation: 2,
            }}>
              <Text style={{ fontSize: 22, fontWeight: '700', color: PALETTE.text }}>
                {userData?.name?.[0]?.toUpperCase() || "P"}
              </Text>
            </View>
            <View>
              <Text style={{
                fontSize: 22,
                fontWeight: '700',
                color: PALETTE.text,
                letterSpacing: -0.3,
              }}>
                {userData?.name?.split(' ')[0] || "Poster"}
              </Text>
              <Text style={{
                fontSize: 13,
                color: PALETTE.textSub,
                fontWeight: '500',
                marginTop: 2,
              }}>
                Manage your tasks
              </Text>
            </View>
          </View>

          {/* Search Bar – refined, neutral */}
          <View style={{
            backgroundColor: PALETTE.surface,
            borderRadius: 28,
            paddingHorizontal: 16,
            paddingVertical: 4,
            flexDirection: 'row',
            alignItems: 'center',
            shadowColor: '#0F172A',
            shadowOffset: { width: 0, height: isSearchFocused ? 8 : 4 },
            shadowOpacity: isSearchFocused ? 0.06 : 0.03,
            shadowRadius: isSearchFocused ? 16 : 8,
            elevation: isSearchFocused ? 4 : 2,
            borderWidth: 1,
            borderColor: isSearchFocused ? PALETTE.surfaceBorder : 'transparent',
          }}>
            <Ionicons name="search-outline" size={20} color={PALETTE.textMuted} style={{ marginRight: 12 }} />
            <TextInput
              style={{
                flex: 1,
                fontSize: 16,
                fontWeight: '500',
                color: PALETTE.text,
                paddingVertical: 12,
              }}
              placeholder="Search your tasks..."
              placeholderTextColor={PALETTE.textMuted}
              value={searchQuery}
              onChangeText={handleSearch}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              returnKeyType="search"
            />
            {searchQuery ? (
              <TouchableOpacity onPress={clearSearch} style={{ padding: 6 }}>
                <Ionicons name="close-circle" size={20} color={PALETTE.textMuted} />
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Search result hint */}
          {searchQuery ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12, marginLeft: 8 }}>
              <Ionicons name="search-outline" size={14} color={PALETTE.textMuted} />
              <Text style={{ fontSize: 12, color: PALETTE.textSub, fontWeight: '500', marginLeft: 6 }}>
                Showing results for "{searchQuery}"
              </Text>
            </View>
          ) : null}
        </View>

        {/* Main Content */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={PALETTE.textSub}
              colors={[PALETTE.textSub]}
            />
          }
        >
          <View style={{ paddingHorizontal: 24 }}>
            {/* QuickActionCard – commented out, but can be uncommented later */}
            {/* <QuickActionCard /> */}

            <TaskTabs
              activeTab={activeTab}
              onTabChange={setActiveTab}
              activeCount={tasksData.active?.length || 0}
              pendingCount={tasksData.pending?.length || 0}
              completedCount={tasksData.completed?.length || 0}
            />

            <TaskList
              activeTab={activeTab}
              searchQuery={searchQuery}
              userData={tasksData}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default Home;