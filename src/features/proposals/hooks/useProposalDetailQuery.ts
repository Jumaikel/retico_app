/**
 * useProposalDetailQuery Hook
 * Fetches a single proposal detail from Supabase
 */

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { ProposalsService } from "../services";
import type { ProposalVM } from "../utils/proposalMappers";
import type { MatchApplication } from "@/types/entities/match_application.entity";
import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { MatchStatus } from "@/types/enums/ProposalStatus";

interface UseProposalDetailQueryOptions {
  challengeId: number | undefined;
  currentUserId?: number;
  enabled?: boolean;
}

interface UseProposalDetailQueryReturn {
  proposal: ProposalVM | null;
  userApplication: MatchApplication | null;
  isLoading: boolean;
  isRefetching: boolean;
  error: string | null;
  refetch: () => Promise<void>;

  // Computed states
  isOrganizer: boolean;
  hasApplied: boolean;
  canApply: boolean;
  applicationStatus: MatchStatus | null;
  isExpired: boolean;
  isFull: boolean;
  isConfirmed: boolean;
  isCancelled: boolean;
}

export function useProposalDetailQuery(
  options: UseProposalDetailQueryOptions,
): UseProposalDetailQueryReturn {
  const { challengeId, currentUserId, enabled = true } = options;

  const {
    data,
    isLoading,
    isRefetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ["proposals", "detail", challengeId, currentUserId],
    queryFn: () => {
      if (!challengeId) throw new Error("Challenge ID required");
      return ProposalsService.getDetail(challengeId, currentUserId);
    },
    enabled: enabled && !!challengeId && challengeId > 0,
    staleTime: 15 * 1000, // 15 seconds
  });

  const proposal = data?.proposal ?? null;
  const userApplication = data?.userApplication ?? null;

  // Computed states
  const computed = useMemo(() => {
    if (!proposal) {
      return {
        isOrganizer: false,
        hasApplied: false,
        canApply: false,
        applicationStatus: null,
        isExpired: false,
        isFull: false,
        isConfirmed: false,
        isCancelled: false,
      };
    }

    const isOrganizer = proposal.organizer.id === currentUserId;
    const hasApplied = userApplication !== null;
    const applicationStatus = userApplication?.status ?? null;

    const isExpired = proposal.isExpired;
    const isFull = proposal.status === ChallengeStatus.FULL;
    const isConfirmed = proposal.status === ChallengeStatus.CONFIRMED;
    const isCancelled = proposal.status === ChallengeStatus.CANCELLED;

    // Can apply if:
    // - Not organizer
    // - Challenge is OPEN
    // - Not expired
    // - Has not already applied (or application was rejected/cancelled)
    // - There are spots available
    const canApply =
      !isOrganizer &&
      proposal.status === ChallengeStatus.OPEN &&
      !isExpired &&
      (!hasApplied ||
        applicationStatus === MatchStatus.REJECTED ||
        applicationStatus === MatchStatus.CANCELLED) &&
      proposal.playersNeeded > 0;

    return {
      isOrganizer,
      hasApplied,
      canApply,
      applicationStatus,
      isExpired,
      isFull,
      isConfirmed,
      isCancelled,
    };
  }, [proposal, userApplication, currentUserId]);

  const handleRefetch = async () => {
    await refetch();
  };

  return {
    proposal,
    userApplication,
    isLoading,
    isRefetching,
    error: error ? (error as Error).message : null,
    refetch: handleRefetch,
    ...computed,
  };
}
