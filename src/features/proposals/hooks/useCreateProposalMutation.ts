/**
 * useCreateProposalMutation Hook
 * Handles creating a new proposal (challenge + reservation)
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useCallback, useMemo } from "react";
import { ProposalsService } from "../services";
import {
  CreateProposalSchema,
  type CreateProposalInput,
} from "../schemas/proposal.schema";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";

interface UseCreateProposalMutationOptions {
  currentUserId?: number;
  onSuccess?: (result: { challengeId: number; reservationId: number }) => void;
  onError?: (error: Error) => void;
}

interface CreateProposalForm {
  sportId: number | null; // For filtering courts
  maxPlayers: number;
  expiresAt: string;
  description: string; // maps to message/rto_mensaje
  date: string;
  startTime: string;
  endTime: string;
  courtId: number | null;
  pricePerHour: number;
}

const initialForm: CreateProposalForm = {
  sportId: null,
  maxPlayers: 2,
  expiresAt: "",
  description: "",
  date: "",
  startTime: "",
  endTime: "",
  courtId: null,
  pricePerHour: 0,
};

export function useCreateProposalMutation(
  options: UseCreateProposalMutationOptions = {},
) {
  const { currentUserId, onSuccess, onError } = options;
  const queryClient = useQueryClient();

  // Form state
  const [form, setForm] = useState<CreateProposalForm>(initialForm);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  // Get sports list
  const { data: sports = [] } = useQuery({
    queryKey: ["sports"],
    queryFn: () => ProposalsService.getSports(),
    staleTime: 5 * 60 * 1000,
  });

  // Get courts list
  const { data: allCourts = [], isLoading: isLoadingCourts } = useQuery({
    queryKey: ["courts"],
    queryFn: () => ProposalsService.getCourts(),
    staleTime: 5 * 60 * 1000,
  });

  // Filter courts by selected sport
  const courts = useMemo(() => {
    if (!form.sportId) return allCourts;
    return allCourts.filter((c) => c.sportId === form.sportId);
  }, [allCourts, form.sportId]);

  // Get sport for selected court
  const selectedCourt = useMemo(() => {
    if (!form.courtId) return null;
    return allCourts.find((c) => c.id === form.courtId) ?? null;
  }, [allCourts, form.courtId]);

  const selectedSport = useMemo(() => {
    if (!form.sportId) return null;
    return sports.find((s) => s.id === form.sportId) ?? null;
  }, [sports, form.sportId]);

  // Update form field
  const updateField = useCallback(
    <K extends keyof CreateProposalForm>(
      field: K,
      value: CreateProposalForm[K],
    ) => {
      setForm((prev) => {
        const newForm = { ...prev, [field]: value };

        // Reset courtId when sportId changes (courts are filtered by sport)
        if (field === "sportId") {
          newForm.courtId = null;
          newForm.pricePerHour = 0;
        }

        // Auto-calculate expiration when date/time change
        if (
          (field === "date" || field === "startTime") &&
          newForm.date &&
          newForm.startTime
        ) {
          newForm.expiresAt = ProposalsService.getDefaultExpiration(
            newForm.date,
            newForm.startTime,
          );
        }

        // Auto-set price when court changes
        if (field === "courtId" && value) {
          const court = allCourts.find((c) => c.id === value);
          if (court) {
            newForm.pricePerHour = court.pricePerHour;
          }
        }

        return newForm;
      });
      setValidationErrors((prev) => ({ ...prev, [field]: "" }));
    },
    [allCourts],
  );

  // Validate form
  const validate = useCallback((): boolean => {
    const input: CreateProposalInput = {
      maxPlayers: form.maxPlayers,
      expiresAt: form.expiresAt,
      message: form.description || undefined,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      courtId: form.courtId ?? 0,
      pricePerHour: form.pricePerHour,
    };

    const result = CreateProposalSchema.safeParse(input);

    if (!result.success) {
      const errors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const path = issue.path[0] as string;
        errors[path] = issue.message;
      }
      setValidationErrors(errors);
      return false;
    }

    setValidationErrors({});
    return true;
  }, [form]);

  // Check if form is valid (basic check)
  const isValid = useMemo(() => {
    return (
      form.maxPlayers >= 1 &&
      form.date !== "" &&
      form.startTime !== "" &&
      form.endTime !== "" &&
      form.courtId !== null &&
      form.expiresAt !== ""
    );
  }, [form]);

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (userId: number) => {
      if (!validate()) {
        throw new Error("Por favor completa todos los campos requeridos");
      }

      const input: CreateProposalInput = {
        maxPlayers: form.maxPlayers,
        expiresAt: form.expiresAt,
        message: form.description || undefined,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        courtId: form.courtId!,
        pricePerHour: form.pricePerHour,
      };

      return ProposalsService.create(input, userId);
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      onSuccess?.(result);
    },
    onError: (error: Error) => {
      onError?.(error);
    },
  });

  // Reset form
  const resetForm = useCallback(() => {
    setForm(initialForm);
    setValidationErrors({});
  }, []);

  // Submit (takes userId as parameter for flexibility)
  const submit = useCallback(
    async (userId?: number) => {
      const userIdToUse = userId ?? currentUserId;
      if (!userIdToUse) {
        throw new Error("User ID is required");
      }
      return createMutation.mutateAsync(userIdToUse);
    },
    [createMutation, currentUserId],
  );

  return {
    form,
    updateField,
    validationErrors,
    isValid,
    isSubmitting: createMutation.isPending,
    error: createMutation.error?.message ?? null,
    submit,
    resetForm,

    // Data for UI
    sports,
    courts,
    selectedCourt,
    selectedSport,
    isLoadingCourts,
  };
}
