/**
 * useApplicationMutations Hook
 * Maneja las mutaciones de postulaciones: postularse, cancelar, aceptar, rechazar
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useCallback } from "react";
import { ApplicationsService } from "../applications";
import type { ApplicationVM } from "../shared/types";

interface UseApplicationMutationsOptions {
  currentUserId?: number;
  challengeId?: number;
  onApplySuccess?: () => void;
  onCancelSuccess?: () => void;
  onAcceptSuccess?: () => void;
  onRejectSuccess?: () => void;
  onError?: (error: string) => void;
}

interface UseApplicationMutationsReturn {
  // Postularse
  apply: (playersCount: number) => Promise<ApplicationVM | null>;
  isApplying: boolean;

  // Cancelar postulación
  cancel: (applicationId: number) => Promise<boolean>;
  isCancelling: boolean;

  // Aceptar postulación (organizador)
  accept: (applicationId: number) => Promise<boolean>;
  isAccepting: boolean;

  // Rechazar postulación (organizador)
  reject: (applicationId: number) => Promise<boolean>;
  isRejecting: boolean;

  // Error
  error: string | null;
  clearError: () => void;
}

export function useApplicationMutations(
  options: UseApplicationMutationsOptions,
): UseApplicationMutationsReturn {
  const {
    currentUserId,
    challengeId,
    onApplySuccess,
    onCancelSuccess,
    onAcceptSuccess,
    onRejectSuccess,
    onError,
  } = options;

  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  // Invalidar queries relacionadas
  const invalidateQueries = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["challenges"] });
    if (challengeId) {
      await queryClient.invalidateQueries({
        queryKey: ["challenges", "detail", challengeId],
      });
    }
  }, [queryClient, challengeId]);

  // Mutation: Postularse
  const applyMutation = useMutation({
    mutationFn: async (playersCount: number) => {
      if (!currentUserId || !challengeId) {
        throw new Error("Usuario o reto no especificado");
      }
      return ApplicationsService.applyToChallenge({
        challengeId,
        userId: currentUserId,
        playersCount,
      });
    },
    onSuccess: async () => {
      await invalidateQueries();
      onApplySuccess?.();
    },
    onError: (err: Error) => {
      const message = err.message || "Error al postularse";
      setError(message);
      onError?.(message);
    },
  });

  // Mutation: Cancelar
  const cancelMutation = useMutation({
    mutationFn: async (applicationId: number) => {
      if (!currentUserId) {
        throw new Error("Usuario no especificado");
      }
      return ApplicationsService.cancelApplication(
        applicationId,
        currentUserId,
      );
    },
    onSuccess: async () => {
      await invalidateQueries();
      onCancelSuccess?.();
    },
    onError: (err: Error) => {
      const message = err.message || "Error al cancelar postulación";
      setError(message);
      onError?.(message);
    },
  });

  // Mutation: Aceptar
  const acceptMutation = useMutation({
    mutationFn: async (applicationId: number) => {
      if (!currentUserId) {
        throw new Error("Usuario no especificado");
      }
      return ApplicationsService.acceptApplication(
        applicationId,
        currentUserId,
      );
    },
    onSuccess: async () => {
      await invalidateQueries();
      onAcceptSuccess?.();
    },
    onError: (err: Error) => {
      const message = err.message || "Error al aceptar postulación";
      setError(message);
      onError?.(message);
    },
  });

  // Mutation: Rechazar
  const rejectMutation = useMutation({
    mutationFn: async (applicationId: number) => {
      if (!currentUserId) {
        throw new Error("Usuario no especificado");
      }
      return ApplicationsService.rejectApplication(
        applicationId,
        currentUserId,
      );
    },
    onSuccess: async () => {
      await invalidateQueries();
      onRejectSuccess?.();
    },
    onError: (err: Error) => {
      const message = err.message || "Error al rechazar postulación";
      setError(message);
      onError?.(message);
    },
  });

  // Handlers
  const handleApply = useCallback(
    async (playersCount: number): Promise<ApplicationVM | null> => {
      setError(null);
      try {
        const result = await applyMutation.mutateAsync(playersCount);
        return result;
      } catch {
        return null;
      }
    },
    [applyMutation],
  );

  const handleCancel = useCallback(
    async (applicationId: number): Promise<boolean> => {
      setError(null);
      try {
        await cancelMutation.mutateAsync(applicationId);
        return true;
      } catch {
        return false;
      }
    },
    [cancelMutation],
  );

  const handleAccept = useCallback(
    async (applicationId: number): Promise<boolean> => {
      setError(null);
      try {
        await acceptMutation.mutateAsync(applicationId);
        return true;
      } catch {
        return false;
      }
    },
    [acceptMutation],
  );

  const handleReject = useCallback(
    async (applicationId: number): Promise<boolean> => {
      setError(null);
      try {
        await rejectMutation.mutateAsync(applicationId);
        return true;
      } catch {
        return false;
      }
    },
    [rejectMutation],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    apply: handleApply,
    isApplying: applyMutation.isPending,
    cancel: handleCancel,
    isCancelling: cancelMutation.isPending,
    accept: handleAccept,
    isAccepting: acceptMutation.isPending,
    reject: handleReject,
    isRejecting: rejectMutation.isPending,
    error,
    clearError,
  };
}
