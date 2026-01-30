/**
 * Courts Feature - Public API
 * Exporta todos los componentes, screens y tipos del módulo de canchas
 */

// Screens
export { default as AdminCourtsScreen } from "./screens/AdminCourtsScreen";
export { default as CourtDetailScreen } from "./screens/CourtDetailScreen";
export { CourtUpsertScreen } from "./screens/CourtUpsertScreen";
export { FavoriteCourtsScreen } from "./screens/FavoriteCourtsScreen";

// Components
export {
  CourtCard,
  CourtsStats,
  CreateCourtCTA,
  CourtOptionsMenu,
} from "./components/CourtsComponents";
export * from "./components/CourtsDetailComponents";
export { CourtBasicInfoCard, CourtLocationCard, CourtImagesCard, CourtSettingsCard, CourtSchedulesCard } from "./components/CourtsFormComponents";
export * from "./components/form/FormComponents";
export { CourtListCard } from "./components/CourtListCard";
export { VerifiedBadge } from "./components/VerifiedBadge";

// Hooks
export * from "./hooks/useCourtUpsertForm";
export * from "./hooks/useCreateReservation";
export * from "./hooks/useFavoriteCourts";

// Types - Using explicit exports to avoid CourtsStats conflict
export type { Court, CourtsStats as CourtsStatsType } from "./types";
export * from "./types/courtDetail";
export * from "./types/courtSchedule";

// Constants
export * from "./constants/mockData";
export * from "./constants/courtDetailMocks";
export * from "./constants/courtConstants";

// Utils
export * from "./utils/date";
export * from "./utils/rating";
export * from "./utils/courtMappers";
