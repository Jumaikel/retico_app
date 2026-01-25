/**
 * Proposals/Retos Feature Module
 *
 * Este módulo maneja:
 * - RETOS: Creados cuando una reserva tiene rsv_necesita_rival = 'SI'
 * - POSTULACIONES: Cuando un usuario aplica a un reto
 *
 * Re-exports all functionality
 */

// Shared types, mappers, rules (primary source - preferred)
export * from "./shared";

// New services (separated)
export { ChallengesService } from "./challenges";
export { ApplicationsService } from "./applications";

// Schemas
export * from "./schemas";

// Utils (geo only - mappers/rules are in shared now)
export {
  addDistanceToItems,
  DISTANCE_FILTER_OPTIONS,
  type Coordinates,
  type DistanceFilterValue,
} from "./utils/geo";

// Hooks
export * from "./hooks";

// Components
export * from "./components";

// Screens
export * from "./screens";
