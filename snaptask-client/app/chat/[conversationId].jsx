import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard,
  StatusBar,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../_layout';
import { Ionicons } from '@expo/vector-icons';
import chatApi from '../../util/chat-serviceApi';
import { useApi } from '../../util/useApi';
import { SafeAreaView } from 'react-native-safe-area-context';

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
  accent: '#1E293B',      // dark charcoal for own messages & buttons
  accentSoft: '#F1F2F6',
  sentBubble: '#1E293B',
  receivedBubble: '#FCFCFD',
};

const ChatScreen = () => {
  const { conversationId, name } = useLocalSearchParams();
  const router = useRouter();
  const socket = useSocket();
  const { userData } = useAuth();
  const { request } = useApi();

  // Refs
  const flatListRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const isAtBottomRef = useRef(true);

  // State
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [page, setPage] = useState(1);
  const [istyping, setIstyping] = useState(false);
  const [otherUsertyping, setOtherUsertyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [otherUserId, setOtherUserId] = useState(null);
  const [otherUserName, setOtherUserName] = useState(name || 'Chat');

  useEffect(() => {
    if (name) setOtherUserName(name);
  }, [name]);

  // Fetch messages with pagination
  const fetchMessages = useCallback(
    async (pageNumber = 1) => {
      if (pageNumber === 1) setIsLoading(true);
      else setIsLoadingMore(true);

      const result = await request(
        chatApi.get(`/conversation/${conversationId}/message`, {
          params: { page: pageNumber, limit: 20 },
        })
      );

      if (!result.ok) {
        Alert.alert('Error', result.error?.message || 'Failed to load messages');
        setIsLoading(false);
        setIsLoadingMore(false);
        return;
      }

      const { messages: msgs = [], pagination } = result.data.data;
      if (msgs.length > 0 && !otherUserId) {
        const first = msgs[0];
        const other = first.senderId === userData?.id ? first.receiverId : first.senderId;
        setOtherUserId(other);
      }

      if (pageNumber === 1) setMessages(msgs);
      else setMessages(prev => [...msgs, ...prev]);

      setHasMoreMessages(pagination.page < pagination.totalPages);
      setPage(pageNumber);
      setIsLoading(false);
      setIsLoadingMore(false);
    },
    [conversationId, userData?.id, otherUserId, request]
  );

  const loadOlderMessages = useCallback(async () => {
    if (!hasMoreMessages || isLoadingMore || isLoading) return;
    await fetchMessages(page + 1);
  }, [fetchMessages, hasMoreMessages, isLoadingMore, isLoading, page]);

  // Socket event handlers
  const handleNewMessage = useCallback(
    (message) => {
      setMessages(prev => {
        const exists = prev.some(m => m._id === message._id || m._id === `temp-${message._id}`);
        if (exists) return prev.map(m => (m._id === `temp-${message._id}` ? message : m));
        return [...prev, message];
      });
      if (message.senderId !== userData?.id && !otherUserId) setOtherUserId(message.senderId);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      if (message.receiverId === userData?.id) socket?.emit('mark_seen', { conversationId });
    },
    [socket, conversationId, userData?.id, otherUserId]
  );

  const handleTypingEvent = useCallback(
    ({ userId, isTyping }) => {
      if (userId !== userData?.id) setOtherUsertyping(isTyping);
    },
    [userData?.id]
  );

  const markMessagesAsSeen = useCallback(() => {
    if (!socket) return;
    const unseen = messages.filter(m => m.senderId !== userData?.id && !m.seen);
    if (unseen.length) {
      socket.emit('mark_seen', { conversationId });
      setMessages(prev =>
        prev.map(m => (m.senderId !== userData?.id ? { ...m, seen: true } : m))
      );
    }
  }, [messages, conversationId, socket, userData?.id]);

  // Send message
  const sendMessage = useCallback(async () => {
    if (!inputText.trim() || isSending || !socket) return;
    const content = inputText.trim();
    setInputText('');
    setIsSending(true);
    try {
      socket.emit('send_message', { conversationId, content });
      socket.emit('typing_stop', { conversationId });
      Keyboard.dismiss();
    } catch (err) {
      Alert.alert('Error', 'Failed to send message.');
    } finally {
      setIsSending(false);
    }
  }, [inputText, isSending, socket, conversationId]);

  const handleTyping = useCallback(
    text => {
      setInputText(text);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (!socket) return;
      if (text.trim()) {
        socket.emit('typing_start', { conversationId });
        setIstyping(true);
        typingTimeoutRef.current = setTimeout(() => {
          socket.emit('typing_stop', { conversationId });
          setIstyping(false);
        }, 2000);
      } else {
        socket.emit('typing_stop', { conversationId });
        setIstyping(false);
      }
    },
    [conversationId, socket]
  );

  // Effects
  useEffect(() => {
    if (!socket || !conversationId) return;
    socket.emit('join_conversation', { conversationId });
    markMessagesAsSeen();
    socket.on('new_message', handleNewMessage);
    socket.on('typing', handleTypingEvent);
    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('typing', handleTypingEvent);
      socket.emit('typing_stop', { conversationId });
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [socket, conversationId, handleNewMessage, handleTypingEvent, markMessagesAsSeen]);

  useEffect(() => {
    if (conversationId) fetchMessages();
  }, [conversationId, fetchMessages]);

  useEffect(() => {
    if (messages.length && !isLoading) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: false }), 100);
    }
  }, [messages.length, isLoading]);

  // Render helpers
  const renderMessage = ({ item }) => {
    const isOwn = item.senderId === userData?.id;
    return (
      <View style={[styles.messageRow, isOwn ? styles.ownRow : styles.otherRow]}>
        <View style={[styles.bubble, isOwn ? styles.ownBubble : styles.otherBubble]}>
          <Text style={[styles.messageText, isOwn ? styles.ownText : styles.otherText]}>
            {item.content}
          </Text>
          <View style={styles.messageFooter}>
            <Text style={[styles.timestamp, isOwn ? styles.ownTimestamp : styles.otherTimestamp]}>
              {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            {isOwn && (
              <View style={styles.seenIcon}>
                {item.seen ? (
                  <Ionicons name="checkmark-done" size={14} color="#8E9AAB" />
                ) : (
                  <Ionicons name="checkmark" size={14} color="#C9D0DB" />
                )}
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderTypingIndicator = () => {
    if (!otherUsertyping) return null;
    return (
      <View style={[styles.messageRow, styles.otherRow]}>
        <View style={[styles.bubble, styles.otherBubble, styles.typingBubble]}>
          <View style={styles.typingDots}>
            <View style={styles.typingDot} />
            <View style={styles.typingDot} />
            <View style={styles.typingDot} />
          </View>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]} style={StyleSheet.absoluteFill} />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color={PALETTE.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Loading...</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator color={PALETTE.textSub} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={[PALETTE.gradientA, PALETTE.gradientB, PALETTE.gradientC]} style={StyleSheet.absoluteFill} />
      <View style={styles.orbTopRight} />
      <View style={styles.orbBottomLeft} />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color={PALETTE.text} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {otherUserName}
            </Text>
            {otherUsertyping && <Text style={styles.typingStatus}>typing...</Text>}
          </View>
          <View style={{ width: 40 }} />
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={item => item._id}
            style={styles.messageList}
            contentContainerStyle={styles.messageListContent}
            onEndReached={loadOlderMessages}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              <>
                {renderTypingIndicator()}
                {isLoadingMore && (
                  <View style={styles.loadMoreContainer}>
                    <ActivityIndicator size="small" color={PALETTE.textMuted} />
                  </View>
                )}
              </>
            }
            ListHeaderComponent={
              !hasMoreMessages && messages.length > 0 ? (
                <View style={styles.chatStartContainer}>
                  <Text style={styles.chatStartText}>Start of conversation</Text>
                </View>
              ) : null
            }
            onScroll={({ nativeEvent }) => {
              const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
              isAtBottomRef.current = layoutMeasurement.height + contentOffset.y >= contentSize.height - 20;
            }}
            scrollEventThrottle={16}
            onContentSizeChange={() => isAtBottomRef.current && flatListRef.current?.scrollToEnd({ animated: false })}
          />

          {/* Input Bar */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                value={inputText}
                onChangeText={handleTyping}
                placeholder="Type a message..."
                placeholderTextColor={PALETTE.textMuted}
                multiline
                maxLength={1000}
              />
              <TouchableOpacity
                style={[styles.sendButton, (!inputText.trim() || isSending) && styles.sendButtonDisabled]}
                onPress={sendMessage}
                disabled={!inputText.trim() || isSending}
              >
                {isSending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="send" size={20} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PALETTE.bg },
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: PALETTE.text,
    textAlign: 'center',
  },
  typingStatus: {
    fontSize: 11,
    color: PALETTE.textMuted,
    fontStyle: 'italic',
    marginTop: 2,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageList: { flex: 1 },
  messageListContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    paddingBottom: 40,
  },
  messageRow: {
    marginVertical: 4,
    maxWidth: '80%',
  },
  ownRow: { alignSelf: 'flex-end' },
  otherRow: { alignSelf: 'flex-start' },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  ownBubble: {
    backgroundColor: PALETTE.sentBubble,
    borderBottomRightRadius: 6,
  },
  otherBubble: {
    backgroundColor: PALETTE.receivedBubble,
    borderBottomLeftRadius: 6,
  },
  typingBubble: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  ownText: { color: '#FFFFFF' },
  otherText: { color: PALETTE.text },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  timestamp: { fontSize: 10 },
  ownTimestamp: { color: 'rgba(255,255,255,0.6)' },
  otherTimestamp: { color: PALETTE.textMuted },
  seenIcon: { marginLeft: 6 },
  typingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 20,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PALETTE.textMuted,
    marginHorizontal: 2,
    opacity: 0.6,
  },
  loadMoreContainer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  chatStartContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    marginBottom: 10,
  },
  chatStartText: {
    fontSize: 12,
    color: PALETTE.textMuted,
    backgroundColor: PALETTE.surfaceSoft,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  inputContainer: {
    backgroundColor: PALETTE.surface,
    borderTopWidth: 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: PALETTE.surfaceSoft,
    borderRadius: 32,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 10,
    paddingHorizontal: 4,
    color: PALETTE.text,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: PALETTE.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    marginBottom: 4,
  },
  sendButtonDisabled: {
    backgroundColor: PALETTE.textMuted,
    opacity: 0.5,
  },
});

export default ChatScreen;