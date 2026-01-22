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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useProposalParticipants } from "../hooks/useProposalParticipants";
import { useProposalDetail } from "../hooks/useProposalDetail";
import { ParticipantRow } from "../components";
import {
  Card,
  SummaryStats,
  SectionHeader,
  LoadingState,
} from "@/components/ui";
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
    [acceptParticipant],
  );

  const handleReject = useCallback(
    async (participantId: number) => {
      await rejectParticipant(participantId);
    },
    [rejectParticipant],
  );

  if (isLoading) {
    return (
      <View style={styles.container}>
        <LoadingState />
      </View>
    );
  }

  const totalPlayers = proposal?.playersNeeded || 0;
  const confirmedCount = confirmedParticipants.length;
  const pendingCount = pendingParticipants.length;

  const summaryStats = [
    { value: confirmedCount, label: "Confirmados" },
    { value: pendingCount, label: "Pendientes" },
    { value: totalPlayers, label: "Necesarios" },
  ];

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: "Participantes",
          headerBackTitle: "Volver",
          headerStyle: { backgroundColor: colors.light.background.primary },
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
        <Card style={styles.summaryCard}>
          <SummaryStats stats={summaryStats} />
        </Card>

        <View style={styles.section}>
          <SectionHeader
            title={`Confirmados (${confirmedCount})`}
            icon="checkmark-circle"
            iconColor={colors.semantic.success.dark}
            style={styles.sectionHeader}
          />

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
              <Text style={styles.emptyText}>
                No hay participantes confirmados
              </Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <SectionHeader
            title={`Pendientes (${pendingCount})`}
            icon="time"
            iconColor={colors.semantic.warning.dark}
            style={styles.sectionHeader}
          />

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
              <Text style={styles.emptyText}>
                No hay solicitudes pendientes
              </Text>
            </View>
          )}
        </View>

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
  content: {
    padding: spacing.screen.horizontal,
    paddingTop: spacing[4],
  },
  summaryCard: {
    padding: 0,
    marginBottom: spacing[5],
  },
  section: {
    marginBottom: spacing[5],
  },
  sectionHeader: {
    paddingHorizontal: 0,
    marginBottom: spacing[3],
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
