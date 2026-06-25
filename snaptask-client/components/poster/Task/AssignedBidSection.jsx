import React from "react";
import { View, Text, TouchableOpacity, Linking, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

// Premium neutral palette (consistent with other screens)
const PALETTE = {
  surface: '#FFFFFF',
  surfaceBorder: '#E2E4F0',
  surfaceSoft: '#F5F7FF',
  text: '#1E293B',
  textSub: '#475569',
  textMuted: '#94A3B8',
  accent: '#1E293B',        
  success: '#10B981',
  warning: '#F59E0B',
  link: '#3B82F6',          
};

const AssignedBidSection = ({ info }) => {
  if (!info) return null;

  const openLink = (url) => {
    if (url) Linking.openURL(url).catch(() => console.warn("Cannot open URL:", url));
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="person-circle-outline" size={24} color={PALETTE.textSub} />
        <Text style={styles.headerTitle}>Assigned Seeker</Text>
      </View>

      {/* Seeker Info */}
      <View style={styles.section}>
        <Text style={styles.seekerName}>{info.seekerName}</Text>
        {info.seekerBio && <Text style={styles.seekerBio}>{info.seekerBio}</Text>}
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color={PALETTE.warning} />
          <Text style={styles.ratingValue}>{info.seekerRating?.toFixed(1) ?? "N/A"}</Text>
          <Text style={styles.ratingCount}>({info.seekerCompletedTasks ?? 0} tasks)</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Bid Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bid Details</Text>
        <Text style={styles.tagline}>{info.tagline}</Text>
        <Text style={styles.proposal}>{info.proposal}</Text>
        <View style={styles.bidRow}>
          <View style={styles.bidLabel}>
            <Ionicons name="cash-outline" size={18} color={PALETTE.textMuted} />
            <Text style={styles.bidLabelText}>Bid Amount</Text>
          </View>
          <Text style={styles.bidAmount}>₹{info.bidAmount}</Text>
        </View>
      </View>

      {/* Communication */}
      {info.communicationPreference && (
        <>
          <View style={styles.divider} />
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Communication</Text>
            <View style={styles.communicationRow}>
              <Ionicons name="chatbubble-ellipses-outline" size={18} color={PALETTE.textMuted} />
              <Text style={styles.communicationText}>
                <Text style={{ fontWeight: '600' }}>{info.communicationPreference}:</Text>{" "}
                {info.communicationDetail}
              </Text>
            </View>
          </View>
        </>
      )}

      {/* Similar Works */}
      {info.similarWorks?.length > 0 && (
        <>
          <View style={styles.divider} />
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Similar Works</Text>
            {info.similarWorks.map((url, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => openLink(url)}
                style={styles.linkRow}
              >
                <Ionicons name="link-outline" size={16} color={PALETTE.link} />
                <Text style={styles.linkText} numberOfLines={1}>
                  {url.replace(/(^\w+:|^)\/\//, "")}
                </Text>
                <Ionicons name="open-outline" size={14} color={PALETTE.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {/* Portfolio */}
      {info.portfolio && (
        <>
          <View style={styles.divider} />
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Portfolio</Text>
            <TouchableOpacity onPress={() => openLink(info.portfolio)} style={styles.linkRow}>
              <Ionicons name="globe-outline" size={16} color={PALETTE.textSub} />
              <Text style={styles.linkText} numberOfLines={1}>
                {info.portfolio.replace(/(^\w+:|^)\/\//, "")}
              </Text>
              <Ionicons name="open-outline" size={14} color={PALETTE.textMuted} />
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: PALETTE.surface,
    borderRadius: 28,
    padding: 20,
    marginTop: 24,
    marginBottom: 48,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: PALETTE.text,
    marginLeft: 10,
    letterSpacing: -0.3,
  },
  section: {
    marginBottom: 16,
  },
  seekerName: {
    fontSize: 18,
    fontWeight: '700',
    color: PALETTE.text,
    marginBottom: 4,
  },
  seekerBio: {
    fontSize: 14,
    color: PALETTE.textSub,
    lineHeight: 20,
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ratingValue: {
    fontSize: 14,
    fontWeight: '700',
    color: PALETTE.text,
  },
  ratingCount: {
    fontSize: 12,
    color: PALETTE.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: PALETTE.surfaceBorder,
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: PALETTE.text,
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  tagline: {
    fontSize: 15,
    fontWeight: '600',
    color: PALETTE.text,
    marginBottom: 6,
  },
  proposal: {
    fontSize: 14,
    color: PALETTE.textSub,
    lineHeight: 20,
    marginBottom: 12,
  },
  bidRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  bidLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bidLabelText: {
    fontSize: 14,
    fontWeight: '500',
    color: PALETTE.textSub,
  },
  bidAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: PALETTE.success,
  },
  communicationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  communicationText: {
    flex: 1,
    fontSize: 14,
    color: PALETTE.textSub,
    lineHeight: 20,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 8,
  },
  linkText: {
    flex: 1,
    fontSize: 13,
    color: PALETTE.link,
    textDecorationLine: 'underline',
  },
});

export default AssignedBidSection;