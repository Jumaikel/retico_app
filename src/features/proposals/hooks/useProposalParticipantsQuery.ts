/**
 * useProposalParticipantsQuery Hook
 * Fetches participants for a proposal (for ProposalParticipantsScreen)
 */

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { ProposalsService } from "../services";
import type { ProposalParticipantVM } from "../utils/proposalMappers";
import { MatchStatus } from "@/types/enums/ProposalStatus";

interface UseProposalParticipantsQueryOptions {
  challengeId: number | undefined;
  currentUserId?: number;
  enabled?: boolean;
}

interface UseProposalParticipantsQueryReturn {
  confirmedParticipants: ProposalParticipantVM[];
  pendingParticipants: ProposalParticipantVM[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  isOrganizer: boolean;
  maxPlayers: number;
  confirmedCount: number;
  pendingCount: number;
}

export function useProposalParticipantsQuery(
  options: UseProposalParticipantsQueryOptions,
): UseProposalParticipantsQueryReturn {
  const { challengeId, currentUserId, enabled = true } = options;

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["proposals", "detail", challengeId, currentUserId],
    queryFn: () => {
      if (!challengeId) throw new Error("Challenge ID required");
      return ProposalsService.getDetail(challengeId, currentUserId);
    },
    enabled: enabled && !!challengeId && challengeId > 0,
    staleTime: 15 * 1000,
  });

  const computed = useMemo(() => {
    if (!data?.proposal) {
      return {
        confirmedParticipants: [],
        pendingParticipants: [],
        isOrganizer: false,
        maxPlayers: 0,
        confirmedCount: 0,
        pendingCount: 0,
      };
    }

    const { proposal } = data;

    return {
      confirmedParticipants: proposal.confirmedParticipants,
      pendingParticipants: proposal.pendingParticipants,
      isOrganizer: proposal.organizer.id === currentUserId,
      maxPlayers: proposal.maxPlayers,
      confirmedCount: proposal.confirmedParticipants.length,
      pendingCount: proposal.pendingParticipants.length,
    };
  }, [data, currentUserId]);

  const handleRefetch = async () => {
    await refetch();
  };

  return {
    ...computed,
    isLoading,
    error: error ? (error as Error).message : null,
    refetch: handleRefetch,
  };
}
