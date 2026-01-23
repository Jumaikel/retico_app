/**
 * Create Reservation Store
 * Zustand store para el flujo de 5 pasos de crear reserva
 */

import { create } from "zustand";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";

// ============================================================================
// Types
// ============================================================================

export type CreateReservationStep =
  | "court"
  | "date"
  | "time"
  | "opponent"
  | "confirm";

export const STEPS_ORDER: CreateReservationStep[] = [
  "court",
  "date",
  "time",
  "opponent",
  "confirm",
];

export interface TimeSlot {
  start: string; // HH:MM
  end: string; // HH:MM
}

interface CreateReservationState {
  // Current step
  currentStep: CreateReservationStep;
  stepIndex: number;

  // Step 1: Court selection
  selectedCourt: Court | null;
  selectedSport: Sport | null;

  // Step 2: Date selection
  selectedDate: string | null; // YYYY-MM-DD

  // Step 3: Time selection
  selectedTimeSlot: TimeSlot | null;
  availableSlots: TimeSlot[];

  // Step 4: Opponent
  needsOpponent: boolean;
  missingPlayersCount: number;
  opponentComment: string;

  // UI state
  isLoading: boolean;
  error: string | null;
}

interface CreateReservationActions {
  // Navigation
  goToStep: (step: CreateReservationStep) => void;
  nextStep: () => void;
  prevStep: () => void;
  canGoNext: () => boolean;

  // Step 1: Court
  setSelectedCourt: (court: Court | null) => void;
  setSelectedSport: (sport: Sport | null) => void;

  // Step 2: Date
  setSelectedDate: (date: string | null) => void;

  // Step 3: Time
  setSelectedTimeSlot: (slot: TimeSlot | null) => void;
  setAvailableSlots: (slots: TimeSlot[]) => void;

  // Step 4: Opponent
  setNeedsOpponent: (needs: boolean) => void;
  setMissingPlayersCount: (count: number) => void;
  setOpponentComment: (comment: string) => void;

  // UI
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Reset
  resetFlow: () => void;
  resetFromStep: (step: CreateReservationStep) => void;
}

type CreateReservationStore = CreateReservationState & CreateReservationActions;

// ============================================================================
// Initial State
// ============================================================================

const initialState: CreateReservationState = {
  currentStep: "court",
  stepIndex: 0,
  selectedCourt: null,
  selectedSport: null,
  selectedDate: null,
  selectedTimeSlot: null,
  availableSlots: [],
  needsOpponent: false,
  missingPlayersCount: 1,
  opponentComment: "",
  isLoading: false,
  error: null,
};

// ============================================================================
// Store
// ============================================================================

export const useCreateReservationStore = create<CreateReservationStore>(
  (set, get) => ({
    ...initialState,

    // Navigation
    goToStep: (step) => {
      const stepIndex = STEPS_ORDER.indexOf(step);
      if (stepIndex >= 0) {
        set({ currentStep: step, stepIndex });
      }
    },

    nextStep: () => {
      const { stepIndex } = get();
      if (stepIndex < STEPS_ORDER.length - 1) {
        const nextIndex = stepIndex + 1;
        set({
          currentStep: STEPS_ORDER[nextIndex],
          stepIndex: nextIndex,
          error: null,
        });
      }
    },

    prevStep: () => {
      const { stepIndex } = get();
      if (stepIndex > 0) {
        const prevIndex = stepIndex - 1;
        set({
          currentStep: STEPS_ORDER[prevIndex],
          stepIndex: prevIndex,
          error: null,
        });
      }
    },

    canGoNext: () => {
      const state = get();
      switch (state.currentStep) {
        case "court":
          return state.selectedCourt !== null;
        case "date":
          return state.selectedDate !== null;
        case "time":
          return state.selectedTimeSlot !== null;
        case "opponent":
          // Siempre puede avanzar (opponent es opcional)
          if (state.needsOpponent) {
            return (
              state.missingPlayersCount >= 1 && state.missingPlayersCount <= 20
            );
          }
          return true;
        case "confirm":
          return true;
        default:
          return false;
      }
    },

    // Step 1: Court
    setSelectedCourt: (court) => set({ selectedCourt: court }),
    setSelectedSport: (sport) => set({ selectedSport: sport }),

    // Step 2: Date
    setSelectedDate: (date) =>
      set({
        selectedDate: date,
        // Reset time when date changes
        selectedTimeSlot: null,
        availableSlots: [],
      }),

    // Step 3: Time
    setSelectedTimeSlot: (slot) => set({ selectedTimeSlot: slot }),
    setAvailableSlots: (slots) => set({ availableSlots: slots }),

    // Step 4: Opponent
    setNeedsOpponent: (needs) =>
      set({
        needsOpponent: needs,
        missingPlayersCount: needs ? 1 : 0,
      }),
    setMissingPlayersCount: (count) => {
      // Validar rango 1-20
      const validCount = Math.min(20, Math.max(1, count));
      set({ missingPlayersCount: validCount });
    },
    setOpponentComment: (comment) => set({ opponentComment: comment }),

    // UI
    setLoading: (loading) => set({ isLoading: loading }),
    setError: (error) => set({ error }),

    // Reset
    resetFlow: () => set(initialState),

    resetFromStep: (step) => {
      const stepIndex = STEPS_ORDER.indexOf(step);
      const updates: Partial<CreateReservationState> = {
        currentStep: step,
        stepIndex,
        error: null,
      };

      // Reset all data from the given step onwards
      if (stepIndex <= 0) {
        updates.selectedCourt = null;
        updates.selectedSport = null;
      }
      if (stepIndex <= 1) {
        updates.selectedDate = null;
      }
      if (stepIndex <= 2) {
        updates.selectedTimeSlot = null;
        updates.availableSlots = [];
      }
      if (stepIndex <= 3) {
        updates.needsOpponent = false;
        updates.missingPlayersCount = 1;
        updates.opponentComment = "";
      }

      set(updates);
    },
  }),
);

// ============================================================================
// Selectors
// ============================================================================

export const selectCurrentStep = (state: CreateReservationStore) =>
  state.currentStep;

export const selectStepIndex = (state: CreateReservationStore) =>
  state.stepIndex;

export const selectBookingSummary = (state: CreateReservationStore) => {
  if (!state.selectedCourt || !state.selectedDate || !state.selectedTimeSlot) {
    return null;
  }

  return {
    court: state.selectedCourt,
    sport: state.selectedSport,
    date: state.selectedDate,
    timeSlot: state.selectedTimeSlot,
    needsOpponent: state.needsOpponent,
    missingPlayersCount: state.missingPlayersCount,
    opponentComment: state.opponentComment,
  };
};

export const selectCanProceed = (state: CreateReservationStore) =>
  state.canGoNext();
