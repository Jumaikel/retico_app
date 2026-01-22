/**
 * ProposalDetailScreen
 * Pantalla de detalle de una propuesta
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useProposalDetail } from "../hooks/useProposalDetail";
import {
  ProposalDetailHeader,
  ProposalSection,
  OrganizerCard,
  LocationCard,
  ParticipantRow,
  SuccessModal,
} from "../components";
import {
  Button,
  LoadingState,
  EmptyState,
  FixedBottomAction,
} from "@/components/ui";
import { colors, spacing, typography } from "@/styles/theme";

export function ProposalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const proposalId = parseInt(id || "0", 10);
  const {
    proposal,
    isLoading,
    error,
    isApplying,
    hasApplied,
    isOrganizer,
    applyToProposal,
  } = useProposalDetail(proposalId);

  const handleApply = useCallback(async () => {
    const success = await applyToProposal();
    if (success) {
      setShowSuccessModal(true);
    }
  }, [applyToProposal]);

  const handleCloseModal = useCallback(() => {
    setShowSuccessModal(false);
  }, []);

  const handleViewParticipants = useCallback(() => {
    router.push(`/(app)/(player-tabs)/proposals/${proposalId}/participants`);
  }, [router, proposalId]);

  const handleContactOrganizer = useCallback(() => {
    router.push("/(app)/(player-tabs)/messages");
  }, [router]);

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

  const canApply =
    !hasApplied &&
    !isOrganizer &&
    proposal.status === "open" &&
    proposal.playersConfirmed < proposal.playersNeeded;

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: "Detalle",
          headerBackTitle: "Volver",
          headerStyle: { backgroundColor: colors.light.background.primary },
          headerTintColor: colors.light.text.primary,
        }}
      />

      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
          showsVerticalScrollIndicator={false}
        >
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

          <ProposalSection title="Participantes" icon="people-outline">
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

        <FixedBottomAction>
          {isOrganizer ? (
            <Button variant="outline" onPress={handleViewParticipants}>
              Ver solicitudes
            </Button>
          ) : hasApplied ? (
            <View style={styles.appliedContainer}>
              <Ionicons
                name="checkmark-circle"
                size={24}
                color={colors.semantic.success.dark}
              />
              <Text style={styles.appliedText}>Ya te postulaste</Text>
            </View>
          ) : (
            <Button
              onPress={handleApply}
              loading={isApplying}
              disabled={!canApply}
            >
              Postularme
            </Button>
          )}
        </FixedBottomAction>
      </View>

      <SuccessModal
        visible={showSuccessModal}
        title="¡Postulación enviada!"
        message="El organizador revisará tu solicitud y te notificaremos cuando haya una respuesta."
        buttonText="Entendido"
        onClose={handleCloseModal}
      />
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
});
