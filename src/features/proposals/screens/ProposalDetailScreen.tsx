/**
 * ProposalDetailScreen
 * Pantalla de detalle de una propuesta
 *
 * Actualizado para usar useProposalDetailQuery y useProposalMutations
 * con datos reales de Supabase
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useProposalDetailQuery } from "../hooks/useProposalDetailQuery";
import { useProposalMutations } from "../hooks/useProposalMutations";
import {
  ProposalDetailHeader,
  ProposalSection,
  OrganizerCard,
  LocationCard,
  ParticipantRow,
  SuccessModal,
  PlayerProgressBar,
  EditPlayersModal,
} from "../components";
import {
  Button,
  LoadingState,
  EmptyState,
  FixedBottomAction,
} from "@/components/ui";
import { colors, spacing, typography } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";

export function ProposalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showEditPlayersModal, setShowEditPlayersModal] = useState(false);
  const [showConfirmSuccessModal, setShowConfirmSuccessModal] = useState(false);

  const proposalId = parseInt(id || "0", 10);

  const {
    proposal,
    userApplication,
    isLoading,
    error,
    isOrganizer,
    hasApplied,
    canApply,
    isExpired,
    isFull,
    isConfirmed,
    isCancelled,
    refetch,
  } = useProposalDetailQuery({
    challengeId: proposalId || 0,
    currentUserId,
  });

  const {
    apply,
    cancelApplication,
    isApplying,
    isCancelling,
    updatePlayers,
    isUpdatingPlayers,
    confirmChallengeWithNotifications,
    isConfirmingWithNotifications,
  } = useProposalMutations({
    currentUserId,
    challengeId: proposalId,
    onSuccess: () => {
      refetch();
    },
  });

  const handleApply = useCallback(async () => {
    if (!proposalId) return;
    const success = await apply(proposalId);
    if (success) {
      setShowSuccessModal(true);
    }
  }, [apply, proposalId]);

  const handleCancelApplication = useCallback(async () => {
    if (!proposalId) return;
    Alert.alert(
      "Cancelar postulación",
      "¿Estás seguro de que deseas cancelar tu postulación?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Sí, cancelar",
          style: "destructive",
          onPress: async () => {
            await cancelApplication(proposalId);
          },
        },
      ],
    );
  }, [cancelApplication, proposalId]);

  const handleCloseModal = useCallback(() => {
    setShowSuccessModal(false);
  }, []);

  const handleEditPlayers = useCallback(() => {
    setShowEditPlayersModal(true);
  }, []);

  const handleCloseEditPlayersModal = useCallback(() => {
    setShowEditPlayersModal(false);
  }, []);

  const handleSavePlayers = useCallback(
    async (newCount: number) => {
      if (!proposalId) return;
      try {
        const result = await updatePlayers(proposalId, newCount);
        setShowEditPlayersModal(false);

        // Si el reto quedó lleno, mostrar mensaje
        if (result?.isFull) {
          Alert.alert(
            "¡Cupo completo!",
            "El reto ahora tiene todos los jugadores. Puedes confirmarlo cuando estés listo.",
            [{ text: "Entendido" }],
          );
        }
      } catch (error) {
        Alert.alert("Error", "No se pudo actualizar el número de jugadores");
      }
    },
    [proposalId, updatePlayers],
  );

  const handleConfirmChallenge = useCallback(async () => {
    if (!proposalId) return;
    Alert.alert(
      "Confirmar reto",
      "¿Estás seguro de confirmar este reto? Se notificará a todos los participantes y al administrador de la cancha.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {
            try {
              await confirmChallengeWithNotifications(proposalId);
              setShowConfirmSuccessModal(true);
            } catch (error) {
              Alert.alert("Error", "No se pudo confirmar el reto");
            }
          },
        },
      ],
    );
  }, [proposalId, confirmChallengeWithNotifications]);

  const handleCloseConfirmSuccessModal = useCallback(() => {
    setShowConfirmSuccessModal(false);
  }, []);

  const handleViewParticipants = useCallback(() => {
    router.push(`/(app)/(player-tabs)/proposals/${proposalId}/participants`);
  }, [router, proposalId]);

  /**
   * Navigate to chat with organizer
   * Uses applicationId if user has applied, otherwise just opens messages
   * PR2: Integración con módulo de mensajes
   */
  const handleContactOrganizer = useCallback(() => {
    // If user has applied, navigate directly to chat with applicationId
    if (userApplication?.id) {
      router.push(`/(app)/(player-tabs)/messages/${userApplication.id}`);
    } else {
      // If not applied yet, just go to messages list
      router.push("/(app)/(player-tabs)/messages");
    }
  }, [router, userApplication]);

  if (isLoading || !proposal) {
    return (
      <View style={styles.container}>
        <LoadingState />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <EmptyState icon="alert-circle-outline" title="Error" message={error} />
      </View>
    );
  }

  // Determine what action button to show
  const renderActionButton = () => {
    if (isExpired) {
      return (
        <View style={styles.expiredContainer}>
          <Ionicons
            name="time-outline"
            size={24}
            color={colors.semantic.error.dark}
          />
          <Text style={styles.expiredText}>Este reto ha expirado</Text>
        </View>
      );
    }

    if (isCancelled) {
      return (
        <View style={styles.cancelledContainer}>
          <Ionicons
            name="close-circle"
            size={24}
            color={colors.semantic.error.dark}
          />
          <Text style={styles.cancelledText}>Reto cancelado</Text>
        </View>
      );
    }

    if (isConfirmed) {
      return (
        <View style={styles.confirmedContainer}>
          <Ionicons
            name="checkmark-circle"
            size={24}
            color={colors.semantic.success.dark}
          />
          <Text style={styles.confirmedText}>Reto confirmado</Text>
        </View>
      );
    }

    if (isOrganizer) {
      return (
        <Button variant="outline" onPress={handleViewParticipants}>
          Ver solicitudes
        </Button>
      );
    }

    if (hasApplied) {
      return (
        <View style={styles.appliedActionsContainer}>
          <View style={styles.appliedContainer}>
            <Ionicons
              name="checkmark-circle"
              size={24}
              color={colors.semantic.success.dark}
            />
            <Text style={styles.appliedText}>Ya te postulaste</Text>
          </View>
          <Button
            variant="outline"
            onPress={handleCancelApplication}
            loading={isCancelling}
          >
            Cancelar postulación
          </Button>
        </View>
      );
    }

    if (isFull) {
      return (
        <View style={styles.fullContainer}>
          <Ionicons
            name="people"
            size={24}
            color={colors.semantic.warning.dark}
          />
          <Text style={styles.fullText}>Cupos completos</Text>
        </View>
      );
    }

    return (
      <Button onPress={handleApply} loading={isApplying} disabled={!canApply}>
        Postularme
      </Button>
    );
  };

  return (
    <>
      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Expiration warning banner */}
          {isExpired && (
            <View style={styles.expirationBanner}>
              <Ionicons
                name="warning"
                size={20}
                color={colors.semantic.error.dark}
              />
              <Text style={styles.expirationBannerText}>
                Este reto ha expirado
              </Text>
            </View>
          )}

          <ProposalDetailHeader proposal={proposal} />

          <ProposalSection title="Ubicación" icon="location-outline">
            <LocationCard location={proposal.location} />
          </ProposalSection>

          <ProposalSection title="Organizador" icon="person-outline">
            <OrganizerCard
              organizer={proposal.organizer}
              onContact={handleContactOrganizer}
            />
          </ProposalSection>

          {proposal.description && (
            <ProposalSection title="Descripción" icon="document-text-outline">
              <Text style={styles.description}>{proposal.description}</Text>
            </ProposalSection>
          )}

          {/* Player Progress Section - Only show if maxPlayers > 1 */}
          {proposal.maxPlayers > 1 && (
            <ProposalSection
              title="Progreso del reto"
              icon="stats-chart-outline"
            >
              <PlayerProgressBar
                confirmedPlayers={proposal.playersConfirmed}
                maxPlayers={proposal.maxPlayers}
                isConfirmed={isConfirmed}
                isOrganizer={isOrganizer}
                onEdit={handleEditPlayers}
              />

              {/* Confirm button for organizer when full but not confirmed */}
              {isOrganizer &&
                isFull &&
                !isConfirmed &&
                !isCancelled &&
                !isExpired && (
                  <View style={styles.confirmButton}>
                    <Button
                      onPress={handleConfirmChallenge}
                      loading={isConfirmingWithNotifications}
                    >
                      Confirmar reto
                    </Button>
                  </View>
                )}
            </ProposalSection>
          )}

          <ProposalSection title="Postulaciones" icon="people-outline">
            <View style={styles.participantsHeader}>
              <Text style={styles.participantsCount}>
                {proposal.playersConfirmed} confirmado
                {proposal.playersConfirmed !== 1 ? "s" : ""} ·{" "}
                {proposal.pendingParticipants.length} pendiente
                {proposal.pendingParticipants.length !== 1 ? "s" : ""}
              </Text>
              {(proposal.confirmedParticipants.length > 0 ||
                proposal.pendingParticipants.length > 0) && (
                <TouchableOpacity onPress={handleViewParticipants}>
                  <Text style={styles.viewAllText}>Ver todos</Text>
                </TouchableOpacity>
              )}
            </View>

            {proposal.confirmedParticipants.slice(0, 2).map((participant) => (
              <ParticipantRow
                key={participant.id}
                participant={participant}
                showActions={false}
              />
            ))}

            {proposal.confirmedParticipants.length === 0 &&
              proposal.pendingParticipants.length === 0 && (
                <Text style={styles.noParticipantsText}>
                  Aún no hay participantes. ¡Sé el primero en postularte!
                </Text>
              )}
          </ProposalSection>
        </ScrollView>

        <FixedBottomAction>{renderActionButton()}</FixedBottomAction>
      </View>

      <SuccessModal
        visible={showSuccessModal}
        title="¡Postulación enviada!"
        message="El organizador revisará tu solicitud y te notificaremos cuando haya una respuesta."
        buttonText="Entendido"
        onClose={handleCloseModal}
      />

      <SuccessModal
        visible={showConfirmSuccessModal}
        title="¡Reto confirmado!"
        message="Se ha notificado a todos los participantes y al administrador de la cancha."
        buttonText="Entendido"
        onClose={handleCloseConfirmSuccessModal}
      />

      {proposal && (
        <EditPlayersModal
          visible={showEditPlayersModal}
          currentCount={proposal.playersConfirmed}
          maxPlayers={proposal.maxPlayers}
          isLoading={isUpdatingPlayers}
          onSave={handleSavePlayers}
          onClose={handleCloseEditPlayersModal}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing[8],
  },
  expirationBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    backgroundColor: colors.semantic.error.bg,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing.screen.horizontal,
  },
  expirationBannerText: {
    ...typography.variants.body,
    color: colors.semantic.error.dark,
    fontWeight: "600",
  },
  description: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    lineHeight: 22,
  },
  participantsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[3],
  },
  participantsCount: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
  viewAllText: {
    ...typography.variants.label,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  noParticipantsText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.tertiary,
    textAlign: "center",
    paddingVertical: spacing[4],
  },
  appliedActionsContainer: {
    gap: spacing[2],
  },
  appliedContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    paddingVertical: spacing[3],
    backgroundColor: colors.semantic.success.bg,
    borderRadius: spacing.radius.md,
  },
  appliedText: {
    ...typography.variants.body,
    color: colors.semantic.success.dark,
    fontWeight: "600",
  },
  expiredContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    paddingVertical: spacing[3],
    backgroundColor: colors.semantic.error.bg,
    borderRadius: spacing.radius.md,
  },
  expiredText: {
    ...typography.variants.body,
    color: colors.semantic.error.dark,
    fontWeight: "600",
  },
  cancelledContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    paddingVertical: spacing[3],
    backgroundColor: colors.semantic.error.bg,
    borderRadius: spacing.radius.md,
  },
  cancelledText: {
    ...typography.variants.body,
    color: colors.semantic.error.dark,
    fontWeight: "600",
  },
  confirmedContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    paddingVertical: spacing[3],
    backgroundColor: colors.semantic.success.bg,
    borderRadius: spacing.radius.md,
  },
  confirmedText: {
    ...typography.variants.body,
    color: colors.semantic.success.dark,
    fontWeight: "600",
  },
  fullContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    paddingVertical: spacing[3],
    backgroundColor: colors.semantic.warning.bg,
    borderRadius: spacing.radius.md,
  },
  fullText: {
    ...typography.variants.body,
    color: colors.semantic.warning.dark,
    fontWeight: "600",
  },
  confirmButton: {
    marginTop: spacing[4],
  },
});
