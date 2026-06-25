import React, { useEffect, useRef } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  TouchableOpacity, 
  Animated,
  Easing,
  Vibration,
  StyleSheet,
  Dimensions,
  Platform,
  StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width: screenWidth } = Dimensions.get('window');

const PALETTE = {
  success: {
    primary: '#10B981',
    bg: '#F0FDF4',
    icon: 'checkmark-circle-outline'
  },
  error: {
    primary: '#EF4444',
    bg: '#FEF2F2',
    icon: 'close-circle-outline'
  },
  warning: {
    primary: '#F59E0B',
    bg: '#FFFBEB',
    icon: 'warning-outline'
  },
  info: {
    primary: '#6366F1',
    bg: '#F5F7FF',
    icon: 'information-circle-outline'
  }
};

const StatusModal = ({
  visible,
  onClose,
  status,
  title,
  message,
  showCloseButton = true,
  vibration = true,
  primaryActionLabel = 'OK',
  onPrimaryAction,
}) => {
  const router = useRouter();
  const scaleValue = useRef(new Animated.Value(0)).current;
  const fadeValue = useRef(new Animated.Value(0)).current;

  const getStatusKey = () => {
    if (status === 'success' || status === 200 || status === 201) return 'success';
    if (status === 'error' || (typeof status === 'number' && status >= 400 && status !== 401)) return 'error';
    if (status === 'warning' || status === 401) return 'warning';
    return 'info';
  };

  const statusKey = getStatusKey();
  const config = PALETTE[statusKey];

  useEffect(() => {
    if (visible) {
      if (vibration && (statusKey === 'error' || statusKey === 'warning')) {
        Vibration.vibrate(Platform.OS === 'android' ? 100 : 1);
      }

      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 1,
          tension: 100,
          friction: 10,
          useNativeDriver: true,
        }),
        Animated.timing(fadeValue, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(scaleValue, {
        toValue: 0.8,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeValue, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const handlePrimaryAction = () => {
    if (status === 401) {
      handleClose();
      setTimeout(() => router.replace('/auth/login'), 300);
    } else if (onPrimaryAction) {
      onPrimaryAction();
    } else {
      handleClose();
    }
  };

  return (
    <Modal
      animationType="none"
      transparent
      visible={visible}
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Animated.View style={[styles.backdrop, { opacity: fadeValue }]} />
        
        <Animated.View 
          style={[
            styles.modalContent,
            {
              opacity: fadeValue,
              transform: [{ scale: scaleValue }]
            }
          ]}
        >
          <View style={[styles.iconContainer, { backgroundColor: config.bg }]}>
            <Ionicons name={config.icon} size={48} color={config.primary} />
          </View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.footer}>
            <TouchableOpacity
              onPress={handlePrimaryAction}
              style={[styles.primaryButton, { backgroundColor: config.primary }]}
            >
              <Text style={styles.primaryButtonText}>
                {status === 401 ? 'Sign In' : primaryActionLabel}
              </Text>
            </TouchableOpacity>
            
            {showCloseButton && status !== 401 && (
              <TouchableOpacity
                onPress={handleClose}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Dismiss</Text>
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  modalContent: {
    width: screenWidth * 0.85,
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 10,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  message: {
    fontSize: 15,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
    fontWeight: '500',
  },
  footer: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
  },
  secondaryButtonText: {
    color: '#475569',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default StatusModal;