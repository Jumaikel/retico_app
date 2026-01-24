/**
 * ProposalParticipantsScreen
 * Pantalla de gestión de participantes de una propuesta
 *
 * PR2: Añadido integración con chat (navigación usando applicationId)
 */

import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useProposalParticipantsQuery } from "../hooks/useProposalParticipantsQuery";
import { useProposalMutations } from "../hooks/useProposalMutations";
import { ParticipantRow } from "../components";
import {
  Card,
  SummaryStats,
  SectionHeader,
  LoadingState,
} from "@/components/ui";
import { colors, spacing, typography } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";

export function ProposalParticipantsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const currentUserId = useAuthStore((state) => state.user?.id);

  const proposalId = parseInt(id || "0", 10);

  const {
    confirmedParticipants,
    pendingParticipants,
    isOrganizer,
    maxPlayers,
    confirmedCount,
    pendingCount,
    isLoading,
    refetch,
  } = useProposalParticipantsQuery({
    challengeId: proposalId || 0,
    currentUserId,
  });

  const {
    acceptApplication,
    rejectApplication,
    isAccepting,
    isRejecting,
  } = useProposalMutations({
    currentUserId,
    challengeId: proposalId,
    onSuccess: () => {
      refetch();
    },
  });

  const handleAccept = useCallback(
    async (applicationId: number) => {
      Alert.alert(
        "Confirmar participante",
        "¿Deseas confirmar a este participante para el partido?",
        [
          { text: "No", style: "cancel" },
          {
            text: "Sí, confirmar",
            onPress: async () => {
              await acceptApplication(applicationId);
            },
          },
        ],
      );
    },
    [acceptApplication],
  );

  const handleReject = useCallback(
    async (applicationId: number) => {
      Alert.alert(
        "Rechazar solicitud",
        "¿Estás seguro de que deseas rechazar esta solicitud?",
        [
          { text: "No", style: "cancel" },
          {
            text: "Sí, rechazar",
            style: "destructive",
            onPress: async () => {
              await rejectApplication(applicationId);
            },
          },
        ],
      );
    },
    [rejectApplication],
  );

  /**
   * Navigate to chat with participant
   * Uses applicationId as the chat identifier
   * PR2: Integración con módulo de mensajes
   */
  const handleContact = useCallback(
    (applicationId: number) => {
      router.push(`/(app)/(player-tabs)/messages/${applicationId}`);
    },
    [router],
  );

  if (isLoading) {
    return (
      <View style={styles.container}>
        <LoadingState />
      </View>
    );
  }

  const summaryStats = [
    { value: confirmedCount, label: "Confirmados" },
    { value: pendingCount, label: "Pendientes" },
    { value: maxPlayers, label: "Necesarios" },
  ];

  const isProcessing = isAccepting || isRejecting;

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
                key={participant.applicationId}
                participant={participant}
                showActions={isOrganizer}
                isOrganizer={isOrganizer}
                onContact={() => handleContact(participant.applicationId)}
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
                key={participant.applicationId}
                participant={participant}
                showActions={isOrganizer}
                isOrganizer={isOrganizer}
                onAccept={() => handleAccept(participant.applicationId)}
                onReject={() => handleReject(participant.applicationId)}
                onContact={() => handleContact(participant.applicationId)}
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
