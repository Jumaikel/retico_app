/**
 * Profile Feature - Public API
 * Exporta todos los componentes y tipos del módulo de perfil
 */

// Screens
export { default as ProfileScreenAdmin } from "./screens/ProfileScreen";
export { default as PlayerProfileScreen } from "./screens/ProfileScreen";

// Components - Shared
export * from "./components/ProfileSharedComponents";
export * from "./components/AdminProfileComponents";

// Components - ProfilePhoto (new unified component)
export { ProfilePhoto } from "./components/ProfilePhoto";
export type { ProfilePhotoProps } from "./components/ProfilePhoto/ProfilePhoto";

// Hooks
export {
  usePlayerProfile,
  useUpdatePlayerProfile,
} from "./hooks/usePlayerProfile";
export { useActiveSubscription } from "./hooks/useActiveSubscription";
export { useUpdateProfilePicture } from "./hooks/useUpdateProfilePicture";
export { useProfilePhotoUpload } from "./components/ProfilePhoto/hooks/useProfilePhotoUpload";

// Services
export { ProfileService } from "./services";

// Schemas
export * from "./schemas";

// Types
export * from "./types";
