/**
 * Reservations Filters Store
 * Zustand store for UI filter state
 */

import { create } from "zustand";

// ============================================================================
// Types
// ============================================================================

export type ReservationTab = "upcoming" | "history" | "all";

export type NeedsOpponentFilter = "ANY" | "YES" | "NO";

export type UIReservationStatus =
  | "confirmed"
  | "pending"
  | "completed"
  | "cancelled";

interface ReservationFiltersState {
  // Tab state
  activeTab: ReservationTab;

  // Filter state
  selectedStatuses: UIReservationStatus[];
  dateFrom: string | null;
  dateTo: string | null;
  searchQuery: string;
  needsOpponent: NeedsOpponentFilter;

  // UI state
  isFiltersModalOpen: boolean;
}

interface ReservationFiltersActions {
  // Tab actions
  setActiveTab: (tab: ReservationTab) => void;

  // Filter actions
  setSelectedStatuses: (statuses: UIReservationStatus[]) => void;
  toggleStatus: (status: UIReservationStatus) => void;
  setDateRange: (from: string | null, to: string | null) => void;
  setSearchQuery: (query: string) => void;
  setNeedsOpponent: (value: NeedsOpponentFilter) => void;

  // UI actions
  openFiltersModal: () => void;
  closeFiltersModal: () => void;

  // Reset
  resetFilters: () => void;
  resetAll: () => void;
}

type ReservationFiltersStore = ReservationFiltersState &
  ReservationFiltersActions;

// ============================================================================
// Initial state
// ============================================================================

const initialState: ReservationFiltersState = {
  activeTab: "upcoming",
  selectedStatuses: [],
  dateFrom: null,
  dateTo: null,
  searchQuery: "",
  needsOpponent: "ANY",
  isFiltersModalOpen: false,
};

// ============================================================================
// Store
// ============================================================================

export const useReservationFiltersStore = create<ReservationFiltersStore>(
  (set) => ({
    ...initialState,

    // Tab actions
    setActiveTab: (tab) => set({ activeTab: tab }),

    // Filter actions
    setSelectedStatuses: (statuses) => set({ selectedStatuses: statuses }),

    toggleStatus: (status) =>
      set((state) => {
        const current = state.selectedStatuses;
        const isSelected = current.includes(status);

        return {
          selectedStatuses: isSelected
            ? current.filter((s) => s !== status)
            : [...current, status],
        };
      }),

    setDateRange: (from, to) => set({ dateFrom: from, dateTo: to }),

    setSearchQuery: (query) => set({ searchQuery: query }),

    setNeedsOpponent: (value) => set({ needsOpponent: value }),

    // UI actions
    openFiltersModal: () => set({ isFiltersModalOpen: true }),
    closeFiltersModal: () => set({ isFiltersModalOpen: false }),

    // Reset
    resetFilters: () =>
      set({
        selectedStatuses: [],
        dateFrom: null,
        dateTo: null,
        searchQuery: "",
        needsOpponent: "ANY",
      }),

    resetAll: () => set(initialState),
  }),
);

// ============================================================================
// Selectors
// ============================================================================

export const selectActiveTab = (state: ReservationFiltersStore) =>
  state.activeTab;

export const selectFilters = (state: ReservationFiltersStore) => ({
  selectedStatuses: state.selectedStatuses,
  dateFrom: state.dateFrom,
  dateTo: state.dateTo,
  searchQuery: state.searchQuery,
});

export const selectHasActiveFilters = (state: ReservationFiltersStore) =>
  state.selectedStatuses.length > 0 ||
  state.dateFrom !== null ||
  state.dateTo !== null ||
  state.searchQuery.length > 0 ||
  state.needsOpponent !== "ANY";
