/**
 * OrganizerCard Component
 * Tarjeta del organizador de la propuesta
 *
 * Actualizado para usar ProposalOrganizerVM
 * - Eliminado rating y matchesPlayed que no existen en la BD para el contexto de propuestas
 */

import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { ProposalOrganizerVM } from "../utils/proposalMappers";

interface OrganizerCardProps {
  organizer: ProposalOrganizerVM;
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
        {organizer.phone && (
          <View style={styles.phoneRow}>
            <Ionicons
              name="call-outline"
              size={14}
              color={colors.light.text.tertiary}
            />
            <Text style={styles.phoneText}>{organizer.phone}</Text>
          </View>
        )}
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
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  phoneText: {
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
