/**
 * OrganizerCard Component
 * Tarjeta del organizador de la propuesta
 */

import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { ProposalOrganizer } from "../data/proposals.mock";

interface OrganizerCardProps {
  organizer: ProposalOrganizer;
  onContact?: () => void;
  onViewProfile?: () => void;
}

export function OrganizerCard({
  organizer,
  onContact,
  onViewProfile,
}: OrganizerCardProps) {
  return (
    <View style={styles.container}>
      {/* Avatar */}
      <TouchableOpacity onPress={onViewProfile} activeOpacity={0.7}>
        {organizer.profilePicture ? (
          <Image
            source={{ uri: organizer.profilePicture }}
            style={styles.avatar}
          />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarText}>
              {organizer.firstName.charAt(0)}
              {organizer.lastName?.charAt(0) || ""}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {organizer.firstName} {organizer.lastName}
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Ionicons
              name="star"
              size={14}
              color={colors.semantic.warning.dark}
            />
            <Text style={styles.statText}>{organizer.rating.toFixed(1)}</Text>
          </View>
          <View style={styles.stat}>
            <Ionicons
              name="trophy-outline"
              size={14}
              color={colors.light.text.tertiary}
            />
            <Text style={styles.statText}>
              {organizer.matchesPlayed} partidos
            </Text>
          </View>
        </View>
      </View>

      {/* Contact Button */}
      <TouchableOpacity
        style={styles.contactButton}
        onPress={onContact}
        activeOpacity={0.7}
      >
        <Ionicons
          name="chatbubble-outline"
          size={20}
          color={colors.brand.primary}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: spacing[3],
  },
  avatarPlaceholder: {
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    ...typography.variants.bodyLarge,
    color: "***REMOVED***ffffff",
    fontWeight: "600",
  },
  info: {
    flex: 1,
  },
  name: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "600",
    marginBottom: spacing[1],
  },
  statsRow: {
    flexDirection: "row",
    gap: spacing[4],
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  statText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
  },
  contactButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.light.background.tertiary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.brand.primary,
  },
});
