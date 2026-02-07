/**
 * Reservations Feature - Public API
 * Exporta todos los componentes, hooks y tipos del módulo de reservas
 */

// ============================================
// ADMIN SCREENS
// ============================================
export { default as AdminBookingsScreen } from "./screens/AdminBookingsScreen";
export { default as ReservationDetailScreen } from "./screens/ReservationDetailScreen";

// ============================================
// PLAYER SCREENS
// ============================================
export { default as PlayerBookingsScreen } from "./screens/PlayerBookingsScreen";
export { PlayerReservationsScreen } from "./screens/PlayerReservationsScreen";
export { NewReservationFiltersScreen } from "./screens/NewReservationFiltersScreen";
export { AvailableCourtsScreen } from "./screens/AvailableCourtsScreen";
export { BookingConfirmationScreen } from "./screens/BookingConfirmationScreen";

// ============================================
// ADMIN COMPONENTS
// ============================================
export * from "./components/BookingsComponents";
export * from "./components/ReservationDetailComponents";
export * from "./components/ChallengeDisplayCard";

// ============================================
// PLAYER COMPONENTS
// ============================================
export {
  PlayerReservationCard,
  NewReservationCtaCard,
  ReservationInfoRow,
  BookingCodeCard,
  CancellationPolicyCard,
  RivalSeekingCard,
  ProgressSteps,
  OpponentCheckbox,
} from "./components/PlayerReservationComponents";
export { FilterButton } from "./components/FilterButton";
export { ReservationFiltersModal } from "./components/ReservationFiltersModal";

// ============================================
// ADMIN HOOKS
// ============================================
export * from "./hooks/useBookingsFilters";
export * from "./hooks/useBookingDetail";
export * from "./hooks/useAdminBookings";
export * from "./hooks/useCalendarBookings";
export * from "./hooks/useReservationFullDetail";
export * from "./hooks/usePlayerRatingByReservation";

// ============================================
// PLAYER HOOKS - Basic
// ============================================
export * from "./hooks/usePlayerBookings";

// ============================================
// PLAYER HOOKS - React Query (NEW)
// ============================================
export * from "./hooks/useReservations";

// ============================================
// PLAYER HOOKS - Legacy (deprecated, use useReservations instead)
// ============================================
export * from "./hooks/usePlayerReservations";
export * from "./hooks/usePlayerReservationDetail";
export * from "./hooks/useNewReservationFlow";

// ============================================
// SERVICES
// ============================================
export { ReservationsService } from "./services/reservations.service";

// ============================================
// STORES - Zustand
// ============================================
export * from "./store/reservationFiltersStore";

// ============================================
// SCHEMAS - Zod
// ============================================
export {
  ReservationSchema,
  ReservationListSchema,
  CourtSchema,
  SportSchema,
  PlayerReservationViewModelSchema,
  PlayerReservationDetailViewModelSchema,
  CreateReservationPayloadSchema,
  ReservationFiltersSchema,
  ReservationStatusSchema,
  YesNoSchema,
  type ReservationEntity,
  type CourtEntity,
  type SportEntity,
  type PlayerReservationViewModel,
  type PlayerReservationDetailViewModel,
  type CreateReservationPayload,
  type ReservationFilters as ReservationFiltersType,
} from "./schemas/reservation.schema";

// ============================================
// TYPES
// ============================================
export * from "./types";
export type {
  ReservationStatus,
  ReservationTab as ReservationTabType,
  SportName,
  PlayerReservationListItem,
  PlayerReservationDetail,
  StatusFilters,
  BookingSummary,
  CourtsAvailabilityListItem,
  Sport,
} from "./types/player-reservation.types";

// ============================================
// CONSTANTS
// ============================================
export * from "./constants/bookings";

// ============================================
// DATA / API (Legacy - deprecated)
// ============================================
export { PlayerReservationsAPI } from "./data/playerReservations.mock";
