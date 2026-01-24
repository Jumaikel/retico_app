/**
 * useProposalDetail Hook
 * Maneja el detalle de una propuesta específica
 */

import { useState, useCallback, useMemo } from "react";
import {
  mockProposals,
  type ProposalVM,
  type ApplicationStatus,
} from "../data/proposals.mock";

interface UseProposalDetailReturn {
  proposal: ProposalVM | null;
  isLoading: boolean;
  error: string | null;
  isApplying: boolean;
  hasApplied: boolean;
  isOrganizer: boolean;
  applyToProposal: () => Promise<boolean>;
  cancelApplication: () => Promise<boolean>;
  refreshProposal: () => Promise<void>;
}

export function useProposalDetail(
  proposalId: number,
  currentUserId: number = 1,
): UseProposalDetailReturn {
  const [proposal, setProposal] = useState<ProposalVM | null>(
    () => mockProposals.find((p) => p.id === proposalId) || null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  const hasApplied = useMemo(() => {
    if (!proposal) return false;
    return (
      proposal.pendingParticipants.some((p) => p.id === currentUserId) ||
      proposal.confirmedParticipants.some((p) => p.id === currentUserId)
    );
  }, [proposal, currentUserId]);

  const isOrganizer = useMemo(() => {
    if (!proposal) return false;
    return proposal.organizer.id === currentUserId;
  }, [proposal, currentUserId]);

  const applyToProposal = useCallback(async (): Promise<boolean> => {
    if (!proposal || hasApplied || isOrganizer) return false;

    setIsApplying(true);
    try {
      // Simular llamada a API
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // En producción, esto sería una llamada a Supabase
      // Por ahora, actualizamos el estado local
      setProposal((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          pendingParticipants: [
            ...prev.pendingParticipants,
            {
              id: currentUserId,
              firstName: "Tú",
              lastName: "",
              profilePicture: null,
              rating: 4.0,
              matchesPlayed: 10,
              applicationStatus: "pending" as ApplicationStatus,
              appliedAt: new Date().toISOString(),
              phone: null,
            },
          ],
        };
      });

      return true;
    } catch (err) {
      console.error(err);
      setError("Error al enviar postulación");
      return false;
    } finally {
      setIsApplying(false);
    }
  }, [proposal, hasApplied, isOrganizer, currentUserId]);

  const cancelApplication = useCallback(async (): Promise<boolean> => {
    if (!proposal || !hasApplied) return false;

    setIsApplying(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setProposal((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          pendingParticipants: prev.pendingParticipants.filter(
            (p) => p.id !== currentUserId,
          ),
          confirmedParticipants: prev.confirmedParticipants.filter(
            (p) => p.id !== currentUserId,
          ),
        };
      });

      return true;
    } catch (err) {
      console.error(err);
      setError("Error al cancelar postulación");
      return false;
    } finally {
      setIsApplying(false);
    }
  }, [proposal, hasApplied, currentUserId]);

  const refreshProposal = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const found = mockProposals.find((p) => p.id === proposalId);
      setProposal(found || null);
    } catch (err) {
      console.error(err);
      setError("Error al cargar la propuesta");
    } finally {
      setIsLoading(false);
    }
  }, [proposalId]);

  return {
    proposal,
    isLoading,
    error,
    isApplying,
    hasApplied,
    isOrganizer,
    applyToProposal,
    cancelApplication,
    refreshProposal,
  };
}
