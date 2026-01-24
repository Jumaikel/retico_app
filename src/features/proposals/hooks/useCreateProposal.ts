/**
 * useCreateProposal Hook
 * Maneja la creación de nuevas propuestas
 */

import { useState, useCallback } from "react";
import { mockSports, type SkillLevel } from "../data/proposals.mock";

export interface CreateProposalForm {
  sportId: number | null;
  date: string;
  startTime: string;
  endTime: string;
  courtId: number | null;
  courtName: string;
  courtAddress: string;
  format: string;
  playersNeeded: number;
  skillLevel: SkillLevel;
  description: string;
}

const initialForm: CreateProposalForm = {
  sportId: null,
  date: "",
  startTime: "",
  endTime: "",
  courtId: null,
  courtName: "",
  courtAddress: "",
  format: "",
  playersNeeded: 1,
  skillLevel: "intermediate",
  description: "",
};

interface UseCreateProposalReturn {
  form: CreateProposalForm;
  sports: typeof mockSports;
  isSubmitting: boolean;
  error: string | null;
  isValid: boolean;
  updateField: <K extends keyof CreateProposalForm>(
    field: K,
    value: CreateProposalForm[K],
  ) => void;
  submitProposal: () => Promise<boolean>;
  resetForm: () => void;
}

export function useCreateProposal(): UseCreateProposalReturn {
  const [form, setForm] = useState<CreateProposalForm>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isValid =
    form.sportId !== null &&
    form.date !== "" &&
    form.startTime !== "" &&
    form.endTime !== "" &&
    form.courtId !== null &&
    form.format !== "" &&
    form.playersNeeded > 0;

  const updateField = useCallback(
    <K extends keyof CreateProposalForm>(
      field: K,
      value: CreateProposalForm[K],
    ) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      setError(null);
    },
    [],
  );

  const submitProposal = useCallback(async (): Promise<boolean> => {
    if (!isValid) {
      setError("Por favor completa todos los campos requeridos");
      return false;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Simular llamada a API
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // En producción, aquí se llamaría a Supabase
      // const { data, error } = await supabase
      //   .from('reservations')
      //   .insert({
      //     date: form.date,
      //     start_time: form.startTime,
      //     end_time: form.endTime,
      //     court_id: form.courtId,
      //     needs_opponent: 'SI',
      //     booker_id: currentUserId,
      //   });

      return true;
    } catch (err) {
      console.error(err);
      setError("Error al crear la propuesta. Intenta de nuevo.");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [isValid]);

  const resetForm = useCallback(() => {
    setForm(initialForm);
    setError(null);
  }, []);

  return {
    form,
    sports: mockSports,
    isSubmitting,
    error,
    isValid,
    updateField,
    submitProposal,
    resetForm,
  };
}
