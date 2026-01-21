/**
 * ProposalParticipantsScreen
 * Pantalla de gestión de participantes de una propuesta
 */

import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useProposalParticipants } from "../hooks/useProposalParticipants";
import { useProposalDetail } from "../hooks/useProposalDetail";
import { ParticipantRow } from "../components";
import { Card } from "@/components/ui/Card";
import { colors, spacing, typography } from "@/styles/theme";

export function ProposalParticipantsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const proposalId = parseInt(id || "0", 10);
  const { proposal, isOrganizer } = useProposalDetail(proposalId);
  const {
    confirmedParticipants,
    pendingParticipants,
    isLoading,
    isProcessing,
    acceptParticipant,
    rejectParticipant,
  } = useProposalParticipants(proposalId);

  const handleAccept = useCallback(
    async (participantId: number) => {
      await acceptParticipant(participantId);
    },
    [acceptParticipant]
  );

  const handleReject = useCallback(
    async (participantId: number) => {
      await rejectParticipant(participantId);
    },
    [rejectParticipant]
  );

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  const totalPlayers = proposal?.playersNeeded || 0;
  const confirmedCount = confirmedParticipants.length;
  const pendingCount = pendingParticipants.length;

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: "Participantes",
          headerBackTitle: "Volver",
          headerStyle: {
            backgroundColor: colors.light.background.primary,
          },
          headerTintColor: colors.light.text.primary,
        }}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing[6] },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Card */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{confirmedCount}</Text>
              <Text style={styles.summaryLabel}>Confirmados</Text>
            </View>
            <View style={styles.summarySeparator} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{pendingCount}</Text>
              <Text style={styles.summaryLabel}>Pendientes</Text>
            </View>
            <View style={styles.summarySeparator} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{totalPlayers}</Text>
              <Text style={styles.summaryLabel}>Necesarios</Text>
            </View>
          </View>
        </Card>

        {/* Confirmed Participants */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons
              name="checkmark-circle"
              size={20}
              color={colors.semantic.success.dark}
            />
            <Text style={styles.sectionTitle}>
              Confirmados ({confirmedCount})
            </Text>
          </View>

          {confirmedParticipants.length > 0 ? (
            confirmedParticipants.map((participant) => (
              <ParticipantRow
                key={participant.id}
                participant={participant}
                showActions={isOrganizer}
                isOrganizer={isOrganizer}
                onContact={() => {}}
              />
            ))
          ) : (
            <View style={styles.emptySection}>
              <Text style={styles.emptyText}>No hay participantes confirmados</Text>
            </View>
          )}
        </View>

        {/* Pending Participants */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons
              name="time"
              size={20}
              color={colors.semantic.warning.dark}
            />
            <Text style={styles.sectionTitle}>
              Pendientes ({pendingCount})
            </Text>
          </View>

          {pendingParticipants.length > 0 ? (
            pendingParticipants.map((participant) => (
              <ParticipantRow
                key={participant.id}
                participant={participant}
                showActions={isOrganizer}
                isOrganizer={isOrganizer}
                onAccept={() => handleAccept(participant.id)}
                onReject={() => handleReject(participant.id)}
              />
            ))
          ) : (
            <View style={styles.emptySection}>
              <Text style={styles.emptyText}>No hay solicitudes pendientes</Text>
            </View>
          )}
        </View>

        {/* Processing Indicator */}
        {isProcessing && (
          <View style={styles.processingOverlay}>
            <ActivityIndicator size="small" color={colors.brand.primary} />
            <Text style={styles.processingText}>Procesando...</Text>
          </View>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: spacing.screen.horizontal,
    paddingTop: spacing[4],
  },
  summaryCard: {
    padding: spacing.card.padding,
    marginBottom: spacing[5],
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryNumber: {
    ...typography.variants.h2,
    color: colors.brand.primary,
    marginBottom: spacing[0.5],
  },
  summaryLabel: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
  },
  summarySeparator: {
    width: 1,
    height: 40,
    backgroundColor: colors.light.border.light,
  },
  section: {
    marginBottom: spacing[5],
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  sectionTitle: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "600",
  },
  emptySection: {
    padding: spacing[4],
    backgroundColor: colors.light.background.tertiary,
    borderRadius: spacing.radius.md,
    alignItems: "center",
  },
  emptyText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.tertiary,
  },
  processingOverlay: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    paddingVertical: spacing[3],
  },
  processingText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
});
