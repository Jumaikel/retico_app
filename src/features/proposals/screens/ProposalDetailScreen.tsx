/**
 * ProposalDetailScreen
 * Pantalla de detalle de una propuesta
 *
 * Actualizado para usar useProposalDetailQuery y useProposalMutations
 * con datos reales de Supabase
 */

import React, {
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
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
  PlayerProgressBar,
  EditPlayersModal,
} from "../components";
import {
  Button,
  LoadingState,
  EmptyState,
  FixedBottomAction,
  ActionModal,
} from "@/components/ui";
import { colors, spacing, typography } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";
import { ChallengeStatus } from "@/types/enums/ChallengeStatus";

export interface ProposalDetailScreenRef {
  openMenu: () => void;
}

export const ProposalDetailScreen = forwardRef<
  ProposalDetailScreenRef | undefined
>((_props, ref) => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showEditPlayersModal, setShowEditPlayersModal] = useState(false);
  const [showConfirmSuccessModal, setShowConfirmSuccessModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [editedDescription, setEditedDescription] = useState("");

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

  const isRejected = userApplication?.status === "RECHAZADA";

  const {
    apply,
    cancelApplication,
    isApplying,
    isCancelling,
    updatePlayers,
    isUpdatingPlayers,
    confirmChallengeWithNotifications,
    isConfirmingWithNotifications,
    cancelChallenge,
    updateChallengeStatus,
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

  const handleEditDescription = useCallback(() => {
    if (proposal) {
      setEditedDescription(proposal.description || "");
      setShowEditModal(true);
      setShowMenuModal(false);
    }
  }, [proposal]);

  const handleSaveDescription = useCallback(async () => {
    if (!proposalId) return;
    // TODO: Implementar actualización de descripción en el servicio
    setShowEditModal(false);
    Alert.alert("Éxito", "Descripción actualizada correctamente");
  }, [proposalId]);

  const handleCancelChallenge = useCallback(async () => {
    if (!proposalId) return;
    Alert.alert(
      "Cancelar reto",
      "¿Estás seguro de cancelar este reto? Esta acción notificará a todos los participantes.",
      [
        { text: "No", style: "cancel" },
        {
          text: "Sí, cancelar",
          style: "destructive",
          onPress: async () => {
            try {
              await cancelChallenge(proposalId);
              setShowMenuModal(false);
              Alert.alert(
                "Reto cancelado",
                "Se ha notificado a todos los participantes.",
              );
            } catch (error) {
              Alert.alert("Error", "No se pudo cancelar el reto");
            }
          },
        },
      ],
    );
  }, [proposalId, cancelChallenge]);

  const handleOpenMenu = useCallback(() => {
    setShowMenuModal(true);
  }, []);

  useImperativeHandle(ref, () => ({
    openMenu: handleOpenMenu,
  }));

  const handleChangeStatus = useCallback(
    async (newStatus: ChallengeStatus) => {
      if (!proposalId) return;

      const statusLabels = {
        [ChallengeStatus.OPEN]: "ABIERTO",
        [ChallengeStatus.FULL]: "LLENO",
        [ChallengeStatus.CONFIRMED]: "CONFIRMADO",
        [ChallengeStatus.CANCELLED]: "CANCELADO",
      };

      Alert.alert(
        "Cambiar estado",
        `¿Estás seguro de cambiar el estado del reto a ${statusLabels[newStatus]}?`,
        [
          { text: "No", style: "cancel" },
          {
            text: "Sí, cambiar",
            onPress: async () => {
              try {
                await updateChallengeStatus(proposalId, newStatus);
                setShowMenuModal(false);
                Alert.alert(
                  "Éxito",
                  `Estado cambiado a ${statusLabels[newStatus]}`,
                );
              } catch (error) {
                Alert.alert("Error", "No se pudo cambiar el estado del reto");
              }
            },
          },
        ],
      );
    },
    [proposalId, updateChallengeStatus],
  );

  /**
   * Navigate to reservation detail (for admin view)
   */
  const handleViewReservation = useCallback(() => {
    if (!proposal?.reservationId) return;
    router.push(`/(app)/reservations/${proposal.reservationId}`);
  }, [router, proposal]);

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

    if (isRejected) {
      return (
        <View style={styles.rejectedContainer}>
          <Ionicons
            name="close-circle-outline"
            size={24}
            color={colors.semantic.error.dark}
          />
          <Text style={styles.rejectedText}>Tu postulación fue rechazada</Text>
        </View>
      );
    }

    if (isOrganizer) {
      return (
        <View style={styles.organizerActionsContainer}>
          <Button variant="outline" onPress={handleViewParticipants}>
            Ver solicitudes
          </Button>
          <Button variant="secondary" onPress={handleViewReservation}>
            Ver reserva
          </Button>
        </View>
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
          <Button variant="primary" onPress={handleContactOrganizer}>
            Enviar mensaje
          </Button>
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
          <View style={{ height: 16 }} />
          <ProposalSection title="Ubicación" icon="location">
            <LocationCard location={proposal.location} />
          </ProposalSection>

          {proposal.description && (
            <ProposalSection title="Descripción" icon="document-text">
              <Text style={styles.description}>{proposal.description}</Text>
            </ProposalSection>
          )}

          <ProposalSection title="Organizador" icon="person">
            <OrganizerCard
              organizer={proposal.organizer}
              onContact={handleContactOrganizer}
            />
          </ProposalSection>

          {/* Player Progress Section - Only show if maxPlayers > 1 */}
          {proposal.maxPlayers > 1 && (
            <ProposalSection title="Jugadores" icon="people">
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
        </ScrollView>

        <FixedBottomAction>{renderActionButton()}</FixedBottomAction>
      </View>

      <ActionModal
        visible={showSuccessModal}
        variant="success"
        title="¡Postulación enviada!"
        message="El organizador revisará tu solicitud y te notificaremos cuando haya una respuesta."
        primaryLabel="Entendido"
        onPrimary={handleCloseModal}
        onClose={handleCloseModal}
      />

      <ActionModal
        visible={showConfirmSuccessModal}
        variant="success"
        title="¡Reto confirmado!"
        message="Se ha notificado a todos los participantes y al administrador de la cancha."
        primaryLabel="Entendido"
        onPrimary={handleCloseConfirmSuccessModal}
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

      {/* Modal de edición de descripción */}
      <Modal
        visible={showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.editModalContent}>
            <Text style={styles.editModalTitle}>Editar descripción</Text>
            <TextInput
              style={styles.textArea}
              value={editedDescription}
              onChangeText={setEditedDescription}
              placeholder="Describe los detalles del reto..."
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
            <View style={styles.editModalButtons}>
              <Button
                variant="outline"
                onPress={() => setShowEditModal(false)}
                style={{ flex: 1 }}
              >
                Cancelar
              </Button>
              <Button
                variant="primary"
                onPress={handleSaveDescription}
                style={{ flex: 1 }}
              >
                Guardar
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de menú de opciones */}
      <Modal
        visible={showMenuModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenuModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMenuModal(false)}
        >
          <View style={styles.menuModalContent}>
            <Text style={styles.menuTitle}>Opciones del reto</Text>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleEditDescription}
            >
              <Ionicons
                name="create-outline"
                size={24}
                color={colors.light.text.primary}
              />
              <Text style={styles.menuItemText}>Editar descripción</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleEditPlayers}
            >
              <Ionicons
                name="people-outline"
                size={24}
                color={colors.light.text.primary}
              />
              <Text style={styles.menuItemText}>Ajustar jugadores</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />
            <Text style={styles.menuSectionTitle}>Cambiar estado</Text>

            <TouchableOpacity
              style={[
                styles.menuItem,
                proposal?.status === ChallengeStatus.OPEN &&
                  styles.menuItemActive,
              ]}
              onPress={() => handleChangeStatus(ChallengeStatus.OPEN)}
              disabled={proposal?.status === ChallengeStatus.OPEN}
            >
              <Ionicons
                name="lock-open-outline"
                size={24}
                color={colors.semantic.success.dark}
              />
              <Text style={styles.menuItemText}>Abierto</Text>
              {proposal?.status === ChallengeStatus.OPEN && (
                <Ionicons
                  name="checkmark"
                  size={20}
                  color={colors.semantic.success.dark}
                  style={{ marginLeft: "auto" }}
                />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.menuItem,
                proposal?.status === ChallengeStatus.FULL &&
                  styles.menuItemActive,
              ]}
              onPress={() => handleChangeStatus(ChallengeStatus.FULL)}
              disabled={proposal?.status === ChallengeStatus.FULL}
            >
              <Ionicons
                name="people"
                size={24}
                color={colors.semantic.warning.dark}
              />
              <Text style={styles.menuItemText}>Lleno</Text>
              {proposal?.status === ChallengeStatus.FULL && (
                <Ionicons
                  name="checkmark"
                  size={20}
                  color={colors.semantic.warning.dark}
                  style={{ marginLeft: "auto" }}
                />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.menuItem,
                proposal?.status === ChallengeStatus.CONFIRMED &&
                  styles.menuItemActive,
              ]}
              onPress={() => handleChangeStatus(ChallengeStatus.CONFIRMED)}
              disabled={proposal?.status === ChallengeStatus.CONFIRMED}
            >
              <Ionicons
                name="checkmark-circle"
                size={24}
                color={colors.semantic.info.dark}
              />
              <Text style={styles.menuItemText}>Confirmado</Text>
              {proposal?.status === ChallengeStatus.CONFIRMED && (
                <Ionicons
                  name="checkmark"
                  size={20}
                  color={colors.semantic.info.dark}
                  style={{ marginLeft: "auto" }}
                />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.menuItem,
                styles.menuItemDanger,
                proposal?.status === ChallengeStatus.CANCELLED &&
                  styles.menuItemActive,
              ]}
              onPress={() => handleChangeStatus(ChallengeStatus.CANCELLED)}
              disabled={proposal?.status === ChallengeStatus.CANCELLED}
            >
              <Ionicons
                name="close-circle-outline"
                size={24}
                color={colors.semantic.error.dark}
              />
              <Text style={[styles.menuItemText, styles.menuItemTextDanger]}>
                Cancelado
              </Text>
              {proposal?.status === ChallengeStatus.CANCELLED && (
                <Ionicons
                  name="checkmark"
                  size={20}
                  color={colors.semantic.error.dark}
                  style={{ marginLeft: "auto" }}
                />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItemCancel}
              onPress={() => setShowMenuModal(false)}
            >
              <Text style={styles.menuItemCancelText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
});

ProposalDetailScreen.displayName = "ProposalDetailScreen";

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
  organizerActionsContainer: {
    gap: spacing[2],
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
  rejectedContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    paddingVertical: spacing[3],
    backgroundColor: colors.semantic.error.bg,
    borderRadius: spacing.radius.md,
  },
  rejectedText: {
    ...typography.variants.body,
    color: colors.semantic.error.dark,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing[4],
  },
  editModalContent: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.lg,
    padding: spacing[6],
    width: "100%",
    maxWidth: 500,
  },
  editModalTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    marginBottom: spacing[4],
  },
  textArea: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    backgroundColor: colors.light.background.secondary,
    borderRadius: spacing.radius.md,
    padding: spacing[3],
    minHeight: 120,
    marginBottom: spacing[4],
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  editModalButtons: {
    flexDirection: "row",
    gap: spacing[3],
  },
  menuModalContent: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.lg,
    padding: spacing[4],
    width: "100%",
    maxWidth: 400,
  },
  menuTitle: {
    ...typography.variants.h4,
    color: colors.light.text.primary,
    marginBottom: spacing[4],
    textAlign: "center",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: spacing.radius.md,
    marginBottom: spacing[2],
    backgroundColor: colors.light.background.secondary,
  },
  menuItemActive: {
    opacity: 0.5,
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.light.border.light,
    marginVertical: spacing[3],
  },
  menuSectionTitle: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    marginBottom: spacing[2],
    paddingHorizontal: spacing[2],
    fontWeight: "600",
  },
  menuItemDanger: {
    backgroundColor: colors.semantic.error.bg,
  },
  menuItemText: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "600",
  },
  menuItemTextDanger: {
    color: colors.semantic.error.dark,
  },
  menuItemCancel: {
    paddingVertical: spacing[3],
    alignItems: "center",
    marginTop: spacing[2],
  },
  menuItemCancelText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    fontWeight: "600",
  },
});
