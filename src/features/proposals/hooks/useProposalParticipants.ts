/**
 * useProposalParticipants Hook
 * Maneja la lógica de participantes de una propuesta
 */

import { useState, useCallback } from "react";
import {
  mockProposals,
  type ProposalParticipant,
  type ApplicationStatus,
} from "../data/proposals.mock";

interface UseProposalParticipantsReturn {
  confirmedParticipants: ProposalParticipant[];
  pendingParticipants: ProposalParticipant[];
  isLoading: boolean;
  error: string | null;
  isProcessing: boolean;
  acceptParticipant: (participantId: number) => Promise<boolean>;
  rejectParticipant: (participantId: number) => Promise<boolean>;
  removeParticipant: (participantId: number) => Promise<boolean>;
  refreshParticipants: () => Promise<void>;
}

export function useProposalParticipants(
  proposalId: number,
): UseProposalParticipantsReturn {
  const initialProposal = mockProposals.find((p) => p.id === proposalId);

  const [confirmedParticipants, setConfirmedParticipants] = useState<
    ProposalParticipant[]
  >(initialProposal?.confirmedParticipants || []);

  const [pendingParticipants, setPendingParticipants] = useState<
    ProposalParticipant[]
  >(initialProposal?.pendingParticipants || []);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const acceptParticipant = useCallback(
    async (participantId: number): Promise<boolean> => {
      setIsProcessing(true);
      try {
        await new Promise((resolve) => setTimeout(resolve, 800));

        const participant = pendingParticipants.find(
          (p) => p.id === participantId,
        );
        if (!participant) return false;

        // Move from pending to confirmed
        setPendingParticipants((prev) =>
          prev.filter((p) => p.id !== participantId),
        );
        setConfirmedParticipants((prev) => [
          ...prev,
          {
            ...participant,
            applicationStatus: "accepted" as ApplicationStatus,
          },
        ]);

        return true;
      } catch (err) {
        console.error(err);
        setError("Error al aceptar participante");
        return false;
      } finally {
        setIsProcessing(false);
      }
    },
    [pendingParticipants],
  );

  const rejectParticipant = useCallback(
    async (participantId: number): Promise<boolean> => {
      setIsProcessing(true);
      try {
        await new Promise((resolve) => setTimeout(resolve, 800));

        // Remove from pending
        setPendingParticipants((prev) =>
          prev.filter((p) => p.id !== participantId),
        );

        return true;
      } catch (err) {
        console.error(err);
        setError("Error al rechazar participante");
        return false;
      } finally {
        setIsProcessing(false);
      }
    },
    [],
  );

  const removeParticipant = useCallback(
    async (participantId: number): Promise<boolean> => {
      setIsProcessing(true);
      try {
        await new Promise((resolve) => setTimeout(resolve, 800));

        // Remove from confirmed
        setConfirmedParticipants((prev) =>
          prev.filter((p) => p.id !== participantId),
        );

        return true;
      } catch (err) {
        console.error(err);
        setError("Error al remover participante");
        return false;
      } finally {
        setIsProcessing(false);
      }
    },
    [],
  );

  const refreshParticipants = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const proposal = mockProposals.find((p) => p.id === proposalId);
      if (proposal) {
        setConfirmedParticipants(proposal.confirmedParticipants);
        setPendingParticipants(proposal.pendingParticipants);
      }
    } catch (err) {
      console.error(err);
      setError("Error al cargar participantes");
    } finally {
      setIsLoading(false);
    }
  }, [proposalId]);

  return {
    confirmedParticipants,
    pendingParticipants,
    isLoading,
    error,
    isProcessing,
    acceptParticipant,
    rejectParticipant,
    removeParticipant,
    refreshParticipants,
  };
}
