/**
 * useProposalMutations Hook
 * Handles all proposal mutations (apply, cancel, accept, reject, status changes)
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { ProposalsService } from "../services";
import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import {
  updateConfirmedPlayers,
  confirmChallenge as confirmChallengeService,
} from "../challenges";

interface UseProposalMutationsOptions {
  currentUserId?: number;
  challengeId?: number;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export function useProposalMutations(
  options: UseProposalMutationsOptions = {},
) {
  const { currentUserId, challengeId, onSuccess, onError } = options;
  const queryClient = useQueryClient();

  // Invalidate related queries after mutations
  const invalidateQueries = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["proposals"] });
    if (challengeId) {
      queryClient.invalidateQueries({
        queryKey: ["proposals", "detail", challengeId],
      });
    }
  }, [queryClient, challengeId]);

  // Apply to proposal
  const applyMutation = useMutation({
    mutationFn: ({
      challengeId: targetChallengeId,
      userId,
    }: {
      challengeId: number;
      userId?: number;
    }) => {
      const userIdToUse = userId ?? currentUserId;
      if (!userIdToUse) throw new Error("User ID is required");
      return ProposalsService.apply(targetChallengeId, userIdToUse);
    },
    onSuccess: () => {
      invalidateQueries();
      onSuccess?.();
    },
    onError: (error: Error) => {
      onError?.(error);
    },
  });

  // Cancel own application
  const cancelApplicationMutation = useMutation({
    mutationFn: ({
      challengeId: targetChallengeId,
      userId,
    }: {
      challengeId: number;
      userId?: number;
    }) => {
      const userIdToUse = userId ?? currentUserId;
      if (!userIdToUse) throw new Error("User ID is required");
      return ProposalsService.cancelApplication(targetChallengeId, userIdToUse);
    },
    onSuccess: () => {
      invalidateQueries();
      onSuccess?.();
    },
    onError: (error: Error) => {
      onError?.(error);
    },
  });

  // Accept application (organizer)
  const acceptApplicationMutation = useMutation({
    mutationFn: ({
      applicationId,
      userId,
    }: {
      applicationId: number;
      userId?: number;
    }) => {
      const userIdToUse = userId ?? currentUserId;
      if (!userIdToUse) throw new Error("User ID is required");
      return ProposalsService.acceptApplication(applicationId, userIdToUse);
    },
    onSuccess: () => {
      invalidateQueries();
      onSuccess?.();
    },
    onError: (error: Error) => {
      onError?.(error);
    },
  });

  // Reject application (organizer)
  const rejectApplicationMutation = useMutation({
    mutationFn: ({
      applicationId,
      userId,
    }: {
      applicationId: number;
      userId?: number;
    }) => {
      const userIdToUse = userId ?? currentUserId;
      if (!userIdToUse) throw new Error("User ID is required");
      return ProposalsService.rejectApplication(applicationId, userIdToUse);
    },
    onSuccess: () => {
      invalidateQueries();
      onSuccess?.();
    },
    onError: (error: Error) => {
      onError?.(error);
    },
  });

  // Revert confirmed application to pending (organizer)
  const revertApplicationMutation = useMutation({
    mutationFn: ({
      applicationId,
      userId,
    }: {
      applicationId: number;
      userId?: number;
    }) => {
      const userIdToUse = userId ?? currentUserId;
      if (!userIdToUse) throw new Error("User ID is required");
      return ProposalsService.revertApplicationToPending(
        applicationId,
        userIdToUse,
      );
    },
    onSuccess: () => {
      invalidateQueries();
      onSuccess?.();
    },
    onError: (error: Error) => {
      onError?.(error);
    },
  });

  // Confirm challenge (organizer)
  const confirmChallengeMutation = useMutation({
    mutationFn: ({
      challengeId: targetChallengeId,
      userId,
    }: {
      challengeId: number;
      userId?: number;
    }) => {
      const userIdToUse = userId ?? currentUserId;
      if (!userIdToUse) throw new Error("User ID is required");
      return ProposalsService.updateChallengeStatus(
        targetChallengeId,
        ChallengeStatus.CONFIRMED,
        userIdToUse,
      );
    },
    onSuccess: () => {
      invalidateQueries();
      onSuccess?.();
    },
    onError: (error: Error) => {
      onError?.(error);
    },
  });

  // Cancel challenge (organizer)
  const cancelChallengeMutation = useMutation({
    mutationFn: ({
      challengeId: targetChallengeId,
      userId,
    }: {
      challengeId: number;
      userId?: number;
    }) => {
      const userIdToUse = userId ?? currentUserId;
      if (!userIdToUse) throw new Error("User ID is required");
      return ProposalsService.updateChallengeStatus(
        targetChallengeId,
        ChallengeStatus.CANCELLED,
        userIdToUse,
      );
    },
    onSuccess: () => {
      invalidateQueries();
      onSuccess?.();
    },
    onError: (error: Error) => {
      onError?.(error);
    },
  });

  // Update challenge status (organizer) - generic
  const updateChallengeStatusMutation = useMutation({
    mutationFn: ({
      challengeId: targetChallengeId,
      status,
      userId,
    }: {
      challengeId: number;
      status: ChallengeStatus;
      userId?: number;
    }) => {
      const userIdToUse = userId ?? currentUserId;
      if (!userIdToUse) throw new Error("User ID is required");
      return ProposalsService.updateChallengeStatus(
        targetChallengeId,
        status,
        userIdToUse,
      );
    },
    onSuccess: () => {
      invalidateQueries();
      onSuccess?.();
    },
    onError: (error: Error) => {
      onError?.(error);
    },
  });

  // Update confirmed players (organizer)
  const updatePlayersMutation = useMutation({
    mutationFn: ({
      challengeId: targetChallengeId,
      newCount,
      userId,
    }: {
      challengeId: number;
      newCount: number;
      userId?: number;
    }) => {
      const userIdToUse = userId ?? currentUserId;
      if (!userIdToUse) throw new Error("User ID is required");
      return updateConfirmedPlayers(targetChallengeId, newCount, userIdToUse);
    },
    onSuccess: () => {
      invalidateQueries();
      onSuccess?.();
    },
    onError: (error: Error) => {
      onError?.(error);
    },
  });

  // Confirm challenge with notifications (organizer)
  const confirmChallengeWithNotificationsMutation = useMutation({
    mutationFn: ({
      challengeId: targetChallengeId,
      userId,
    }: {
      challengeId: number;
      userId?: number;
    }) => {
      const userIdToUse = userId ?? currentUserId;
      if (!userIdToUse) throw new Error("User ID is required");
      return confirmChallengeService(targetChallengeId, userIdToUse);
    },
    onSuccess: () => {
      invalidateQueries();
      onSuccess?.();
    },
    onError: (error: Error) => {
      onError?.(error);
    },
  });

  // Wrapper functions that accept challengeId for simpler usage
  const apply = useCallback(
    (targetChallengeId: number, userId?: number) =>
      applyMutation.mutateAsync({ challengeId: targetChallengeId, userId }),
    [applyMutation],
  );

  const cancelApplication = useCallback(
    (targetChallengeId: number, userId?: number) =>
      cancelApplicationMutation.mutateAsync({
        challengeId: targetChallengeId,
        userId,
      }),
    [cancelApplicationMutation],
  );

  const acceptApplication = useCallback(
    (applicationId: number, userId?: number) =>
      acceptApplicationMutation.mutateAsync({ applicationId, userId }),
    [acceptApplicationMutation],
  );

  const rejectApplication = useCallback(
    (applicationId: number, userId?: number) =>
      rejectApplicationMutation.mutateAsync({ applicationId, userId }),
    [rejectApplicationMutation],
  );

  const revertApplication = useCallback(
    (applicationId: number, userId?: number) =>
      revertApplicationMutation.mutateAsync({ applicationId, userId }),
    [revertApplicationMutation],
  );

  const confirmChallenge = useCallback(
    (targetChallengeId: number, userId?: number) =>
      confirmChallengeMutation.mutateAsync({
        challengeId: targetChallengeId,
        userId,
      }),
    [confirmChallengeMutation],
  );

  const cancelChallenge = useCallback(
    (targetChallengeId: number, userId?: number) =>
      cancelChallengeMutation.mutateAsync({
        challengeId: targetChallengeId,
        userId,
      }),
    [cancelChallengeMutation],
  );

  const updatePlayers = useCallback(
    (targetChallengeId: number, newCount: number, userId?: number) =>
      updatePlayersMutation.mutateAsync({
        challengeId: targetChallengeId,
        newCount,
        userId,
      }),
    [updatePlayersMutation],
  );

  const confirmChallengeWithNotifications = useCallback(
    (targetChallengeId: number, userId?: number) =>
      confirmChallengeWithNotificationsMutation.mutateAsync({
        challengeId: targetChallengeId,
        userId,
      }),
    [confirmChallengeWithNotificationsMutation],
  );

  const updateChallengeStatus = useCallback(
    (targetChallengeId: number, status: ChallengeStatus, userId?: number) =>
      updateChallengeStatusMutation.mutateAsync({
        challengeId: targetChallengeId,
        status,
        userId,
      }),
    [updateChallengeStatusMutation],
  );

  return {
    // Apply
    apply,
    isApplying: applyMutation.isPending,
    applyError: applyMutation.error?.message ?? null,

    // Cancel own application
    cancelApplication,
    isCancellingApplication: cancelApplicationMutation.isPending,
    cancelApplicationError: cancelApplicationMutation.error?.message ?? null,

    // Accept application
    acceptApplication,
    isAccepting: acceptApplicationMutation.isPending,
    acceptError: acceptApplicationMutation.error?.message ?? null,

    // Reject application
    rejectApplication,
    isRejecting: rejectApplicationMutation.isPending,
    rejectError: rejectApplicationMutation.error?.message ?? null,

    // Revert application (confirmed -> pending)
    revertApplication,
    isReverting: revertApplicationMutation.isPending,
    revertError: revertApplicationMutation.error?.message ?? null,

    // Confirm challenge
    confirmChallenge,
    isConfirming: confirmChallengeMutation.isPending,
    confirmError: confirmChallengeMutation.error?.message ?? null,

    // Cancel challenge
    cancelChallenge,
    isCancelling: cancelChallengeMutation.isPending,
    cancelError: cancelChallengeMutation.error?.message ?? null,

    // Update players (organizer only)
    updatePlayers,
    isUpdatingPlayers: updatePlayersMutation.isPending,
    updatePlayersError: updatePlayersMutation.error?.message ?? null,
    updatePlayersResult: updatePlayersMutation.data,

    // Confirm with notifications (organizer only)
    confirmChallengeWithNotifications,
    isConfirmingWithNotifications:
      confirmChallengeWithNotificationsMutation.isPending,
    confirmWithNotificationsError:
      confirmChallengeWithNotificationsMutation.error?.message ?? null,

    // Update challenge status (organizer only)
    updateChallengeStatus,
    isUpdatingStatus: updateChallengeStatusMutation.isPending,
    updateStatusError: updateChallengeStatusMutation.error?.message ?? null,

    // General loading state
    isProcessing:
      applyMutation.isPending ||
      cancelApplicationMutation.isPending ||
      acceptApplicationMutation.isPending ||
      rejectApplicationMutation.isPending ||
      revertApplicationMutation.isPending ||
      confirmChallengeMutation.isPending ||
      cancelChallengeMutation.isPending ||
      updatePlayersMutation.isPending ||
      confirmChallengeWithNotificationsMutation.isPending,
  };
}
