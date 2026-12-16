/**
 * Servicio de Autenticación
 *
 * Este módulo proporciona funciones para autenticación de usuarios con las siguientes características:
 *
 * 1. **Registro**: Solo para usuarios LOCAL; la contraseña la gestiona únicamente Supabase Auth
 * 2. **Login**: Valida que el usuario sea LOCAL antes de permitir login con email/password
 * 3. **Validación de authProvider**: Si el usuario usa otro proveedor (GOOGLE, etc.),
 *    muestra un mensaje indicando que debe usar ese proveedor
 *
 * @example
 * ```typescript
 * // Registrar usuario
 * await registerUser({
 *   firstName: "Juan",
 *   lastName: "Pérez",
 *   email: "juan@example.com",
 *   password: "securepass123",
 *   roleId: 1
 * });
 *
 * // Login con validación de provider
 * try {
 *   const result = await loginUser({
 *     email: "juan@example.com",
 *     password: "securepass123"
 *   });
 * } catch (error) {
 *   if (error.code === "INVALID_AUTH_PROVIDER") {
 *     // Mostrar botón del proveedor correcto
 *   }
 * }
 * ```
 */

export {
  registerUser,
  loginUser,
  loginWithGoogle,
  logout,
  getCurrentUser,
  getOrCreateProfile,
  assertActiveAccount,
  hasActiveSession,
  updateUserRole,
  AuthError,
  type RegisterData,
  type LoginData,
  type AuthResult,
} from "./auth.service";
