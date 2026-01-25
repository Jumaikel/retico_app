/**
 * useChallengeDetail Hook
 * Obtiene el detalle de un reto específico
 */

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { ChallengesService } from "../challenges";
import type { ChallengeDetailVM, ApplicationVM } from "../shared/types";
import { ChallengeStatus } from "@/types/enums/ChallengeStatus";

interface UseChallengeDetailOptions {
  challengeId: number;
  currentUserId?: number;
  enabled?: boolean;
}

interface UseChallengeDetailReturn {
  challenge: ChallengeDetailVM | null;
  userApplication: ApplicationVM | null;
  isLoading: boolean;
  error: string | null;
  isOrganizer: boolean;
  hasApplied: boolean;
  canApply: boolean;
  isExpired: boolean;
  isFull: boolean;
  isConfirmed: boolean;
  isCancelled: boolean;
  availableSpots: number;
  refetch: () => Promise<void>;
}

export function useChallengeDetail(
  options: UseChallengeDetailOptions,
): UseChallengeDetailReturn {
  const { challengeId, currentUserId, enabled = true } = options;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["challenges", "detail", challengeId, currentUserId],
    queryFn: () =>
      ChallengesService.getChallengeDetail(challengeId, currentUserId),
    enabled: enabled && !!challengeId,
    staleTime: 30 * 1000,
  });

  const challenge = data?.challenge || null;
  const userApplication = data?.userApplication || null;

  // Estados derivados
  const isOrganizer = useMemo(() => {
    if (!challenge || !currentUserId) return false;
    return challenge.organizer.id === currentUserId;
  }, [challenge, currentUserId]);

  const hasApplied = useMemo(() => {
    return !!userApplication;
  }, [userApplication]);

  const isExpired = useMemo(() => {
    return challenge?.isExpired || false;
  }, [challenge]);

  const isFull = useMemo(() => {
    return challenge?.status === ChallengeStatus.FULL;
  }, [challenge]);

  const isConfirmed = useMemo(() => {
    return challenge?.status === ChallengeStatus.CONFIRMED;
  }, [challenge]);

  const isCancelled = useMemo(() => {
    return challenge?.status === ChallengeStatus.CANCELLED;
  }, [challenge]);

  const availableSpots = useMemo(() => {
    if (!challenge) return 0;
    return challenge.playersNeeded;
  }, [challenge]);

  const canApply = useMemo(() => {
    if (!challenge) return false;
    if (isOrganizer) return false;
    if (hasApplied) return false;
    if (isExpired) return false;
    if (isFull) return false;
    if (isConfirmed) return false;
    if (isCancelled) return false;
    return true;
  }, [
    challenge,
    isOrganizer,
    hasApplied,
    isExpired,
    isFull,
    isConfirmed,
    isCancelled,
  ]);

  const handleRefetch = async () => {
    await refetch();
  };

  return {
    challenge,
    userApplication,
    isLoading,
    error: error ? String(error) : null,
    isOrganizer,
    hasApplied,
    canApply,
    isExpired,
    isFull,
    isConfirmed,
    isCancelled,
    availableSpots,
    refetch: handleRefetch,
  };
}
