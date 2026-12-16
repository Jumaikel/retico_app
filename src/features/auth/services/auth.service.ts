import { AuthRepositoryImpl } from "@/datasources/repositories/auth.repository.impl";
import { UsersRepositoryImpl } from "@/datasources/repositories/users.repository.impl";
import { OAuthAccountsRepositoryImpl } from "@/datasources/repositories/oauth_accounts.repository.impl";
import { OAuthProvidersRepositoryImpl } from "@/datasources/repositories/oauth_providers.repository.impl";
import type { AuthUser } from "@/types/repositories/auth.repository";
import type { User } from "@/types/entities/user.entity";
import { AuthProvider } from "@/types/enums/UserRole";

const authRepo = AuthRepositoryImpl;
const usersRepo = new UsersRepositoryImpl();
const oauthAccountsRepo = new OAuthAccountsRepositoryImpl();
const oauthProvidersRepo = new OAuthProvidersRepositoryImpl();

const SELECTABLE_ROLES = [1, 2];

/**
 * Obtiene el perfil en la tabla usuarios y, si es el primer inicio de sesión,
 * lo crea con los datos guardados al registrarse o los del proveedor OAuth.
 */
export async function getOrCreateProfile(authUser: AuthUser): Promise<User> {
  const existing = await usersRepo.getByEmail(authUser.email);
  if (existing) return existing;

  const metadata = (authUser.metadata ?? {}) as Record<
    string,
    string | undefined
  >;
  const requestedRole = Number(metadata.role_id);

  return usersRepo.create({
    authUid: authUser.authUid,
    firstName:
      metadata.first_name ||
      metadata.name ||
      metadata.given_name ||
      authUser.email.split("@")[0],
    lastName: metadata.last_name || metadata.family_name || null,
    email: authUser.email,
    authProvider: AuthProvider[authUser.provider],
    emailVerified: "SI" as any,
    phone: metadata.phone || null,
    countryCode: metadata.country_code || null,
    profilePicture: metadata.avatar_url || metadata.picture || null,
    active: "SI" as any,
    roleId: SELECTABLE_ROLES.includes(requestedRole) ? requestedRole : 1,
    registeredAt: new Date().toISOString(),
  });
}

/**
 * Impide el acceso a cuentas desactivadas o eliminadas
 */
export function assertActiveAccount(user: User): void {
  if (user.active === "NO") {
    throw new AuthError("Esta cuenta está desactivada", "ACCOUNT_DISABLED");
  }
}

export interface RegisterData {
  firstName: string;
  lastName?: string;
  email: string;
  password: string;
  phone?: string;
  countryCode?: string;
  roleId: number;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResult {
  authUser: AuthUser;
  user: User;
}

export class AuthError extends Error {
  constructor(
    message: string,
    public code: string,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export async function registerUser(data: RegisterData): Promise<AuthUser> {
  if (!data.password || data.password.length < 6) {
    throw new AuthError(
      "La contraseña debe tener al menos 6 caracteres",
      "INVALID_PASSWORD",
    );
  }

  try {
    return await authRepo.signUpWithEmail(data.email, data.password, {
      first_name: data.firstName,
      last_name: data.lastName ?? null,
      phone: data.phone ?? null,
      country_code: data.countryCode ?? null,
      role_id: data.roleId,
    });
  } catch (error: any) {
    if (error?.code === "user_already_exists") {
      throw new AuthError(
        "El correo electrónico ya está registrado",
        "EMAIL_ALREADY_EXISTS",
      );
    }
    throw new AuthError(
      error.message || "Error al registrar usuario",
      "REGISTRATION_ERROR",
    );
  }
}

export async function loginUser(data: LoginData): Promise<AuthResult> {
  let authUser: AuthUser;
  try {
    authUser = await authRepo.signInWithEmail(data.email, data.password);
  } catch (error: any) {
    if (error?.code === "invalid_credentials") {
      throw new AuthError("Credenciales inválidas", "INVALID_CREDENTIALS");
    }
    if (error?.code === "email_not_confirmed") {
      throw new AuthError(
        "Verifica tu correo electrónico antes de iniciar sesión",
        "EMAIL_NOT_CONFIRMED",
      );
    }
    throw new AuthError(
      error.message || "Error al iniciar sesión",
      "LOGIN_ERROR",
    );
  }

  try {
    const user = await getOrCreateProfile(authUser);
    assertActiveAccount(user);

    if (user.authProvider !== AuthProvider.LOCAL) {
      const providerName = user.authProvider || "el proveedor correspondiente";
      throw new AuthError(
        `Esta cuenta utiliza ${providerName}. Por favor, inicia sesión con el botón de ${providerName}.`,
        "INVALID_AUTH_PROVIDER",
      );
    }

    return { authUser, user };
  } catch (error: any) {
    await authRepo.signOut().catch(() => {});
    if (error instanceof AuthError) throw error;
    throw new AuthError(
      error.message || "Error al iniciar sesión",
      "LOGIN_ERROR",
    );
  }
}

export async function loginWithGoogle(): Promise<AuthResult> {
  try {
    // 1. Autenticar con Google OAuth vía Supabase
    const authUser = await authRepo.signInWithGoogle();

    // 2. Obtener el proveedor "GOOGLE" de la BD
    const googleProvider = await oauthProvidersRepo.getByName("GOOGLE");
    if (!googleProvider) {
      throw new AuthError(
        "Proveedor GOOGLE no encontrado en la base de datos",
        "PROVIDER_NOT_FOUND",
      );
    }

    // 3. Verificar si ya existe una cuenta OAuth vinculada
    let oauthAccount = await oauthAccountsRepo.getByProviderAndExternalId(
      googleProvider.id,
      authUser.authUid,
    );

    let user: User | null = null;

    if (oauthAccount && oauthAccount.userId) {
      // Ya existe cuenta OAuth vinculada a un usuario
      user = await usersRepo.getById(oauthAccount.userId);

      // Actualizar datos de OAuth si cambiaron
      const firstName =
        (authUser.metadata?.name as string) ||
        (authUser.metadata?.given_name as string) ||
        authUser.email.split("@")[0];
      const lastName =
        (authUser.metadata?.last_name as string) ||
        (authUser.metadata?.family_name as string) ||
        null;
      const profilePicture =
        (authUser.metadata?.avatar_url as string) ||
        (authUser.metadata?.picture as string) ||
        null;

      if (
        oauthAccount.firstName !== firstName ||
        oauthAccount.lastName !== lastName ||
        oauthAccount.profilePicture !== profilePicture
      ) {
        await oauthAccountsRepo.update(oauthAccount.id, {
          firstName,
          lastName,
          profilePicture,
        });
      }
    } else {
      // No existe cuenta OAuth o no está vinculada

      // Verificar si el usuario ya existe por email
      user = await usersRepo.getByEmail(authUser.email);

      if (user) {
        // Usuario existe, vincular cuenta OAuth
        if (!oauthAccount) {
          // Crear nueva cuenta OAuth y vincularla
          const firstName =
            (authUser.metadata?.name as string) ||
            (authUser.metadata?.given_name as string) ||
            authUser.email.split("@")[0];
          const lastName =
            (authUser.metadata?.last_name as string) ||
            (authUser.metadata?.family_name as string) ||
            null;
          const profilePicture =
            (authUser.metadata?.avatar_url as string) ||
            (authUser.metadata?.picture as string) ||
            null;

          oauthAccount = await oauthAccountsRepo.create({
            externalId: authUser.authUid,
            email: authUser.email,
            firstName,
            lastName,
            profilePicture,
            userId: user.id,
            providerId: googleProvider.id,
          });
        } else {
          // Vincular cuenta OAuth existente al usuario
          await oauthAccountsRepo.update(oauthAccount.id, {
            userId: user.id,
          });
        }

        // Actualizar usuario con datos de Google si es necesario
        if (
          user.authProvider !== AuthProvider.GOOGLE ||
          user.authUid !== authUser.authUid
        ) {
          user = await usersRepo.update(user.id, {
            authProvider: AuthProvider.GOOGLE,
            authUid: authUser.authUid,
            emailVerified: "SI" as any,
          });
        }
      } else {
        // Usuario nuevo, crear usuario y cuenta OAuth
        user = await getOrCreateProfile({ ...authUser, provider: "GOOGLE" });

        // Crear cuenta OAuth vinculada
        oauthAccount = await oauthAccountsRepo.create({
          externalId: authUser.authUid,
          email: authUser.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profilePicture: user.profilePicture,
          userId: user.id,
          providerId: googleProvider.id,
        });
      }
    }

    if (!user) {
      throw new AuthError(
        "No se pudo obtener o crear el usuario",
        "USER_NOT_FOUND",
      );
    }

    if (user.active === "NO") await authRepo.signOut();
    assertActiveAccount(user);

    return {
      authUser,
      user,
    };
  } catch (error: any) {
    if (error instanceof AuthError) {
      throw error;
    }
    throw new AuthError(
      error.message || "Error al iniciar sesión con Google",
      "GOOGLE_LOGIN_ERROR",
    );
  }
}

export async function sendPasswordResetEmail(email: string): Promise<void> {
  try {
    await authRepo.sendPasswordResetEmail(email);
  } catch (error: any) {
    throw new AuthError(
      error.message || "Error al enviar el correo de recuperación",
      "RESET_PASSWORD_ERROR",
    );
  }
}

export async function resetPassword(password: string): Promise<void> {
  try {
    const authUser = await authRepo.getCurrentAuthUser();
    if (!authUser) {
      throw new AuthError(
        "No hay un usuario autenticado para actualizar la contraseña.",
        "NOT_AUTHENTICATED",
      );
    }

    await authRepo.updatePassword(password);
  } catch (error: any) {
    if (error instanceof AuthError) throw error;
    throw new AuthError(
      error.message || "Error al actualizar la contraseña",
      "UPDATE_PASSWORD_ERROR",
    );
  }
}

export async function logout(): Promise<void> {
  try {
    await authRepo.signOut();
  } catch (error: any) {
    throw new AuthError(
      error.message || "Error al cerrar sesión",
      "LOGOUT_ERROR",
    );
  }
}

export async function getCurrentUser(): Promise<AuthResult | null> {
  try {
    const authUser = await authRepo.getCurrentAuthUser();
    if (!authUser) return null;

    const user = await usersRepo.getByEmail(authUser.email);
    if (!user) return null;

    if (user.active === "NO") {
      await authRepo.signOut();
      return null;
    }

    return {
      authUser,
      user,
    };
  } catch (error) {
    console.error("[Auth] Error al obtener usuario actual:", error);
    return null;
  }
}

export async function hasActiveSession(): Promise<boolean> {
  try {
    return await authRepo.hasSession();
  } catch (error) {
    console.error(error);
    return false;
  }
}

/**
 * Actualizar el rol del usuario con sesión activa
 * Utilizado principalmente cuando un usuario de Google selecciona su rol
 */
export async function updateUserRole(roleId: number): Promise<User> {
  try {
    if (!SELECTABLE_ROLES.includes(roleId)) {
      throw new AuthError("Tipo de cuenta no permitido", "INVALID_ROLE");
    }

    const current = await getCurrentUser();
    if (!current) {
      throw new AuthError("No hay usuario autenticado", "NOT_AUTHENTICATED");
    }

    return await usersRepo.update(current.user.id, { roleId });
  } catch (error: any) {
    if (error instanceof AuthError) throw error;
    throw new AuthError(
      error.message || "Error al actualizar el rol del usuario",
      "UPDATE_ROLE_ERROR",
    );
  }
}

/**
 * Cambiar contraseña del usuario actual
 * Solo funciona para usuarios con authProvider LOCAL
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  try {
    // Obtener usuario actual
    const authUser = await authRepo.getCurrentAuthUser();
    if (!authUser) {
      throw new AuthError("No hay usuario autenticado", "NOT_AUTHENTICATED");
    }

    const user = await usersRepo.getByEmail(authUser.email);
    if (!user) {
      throw new AuthError("Usuario no encontrado", "USER_NOT_FOUND");
    }

    // Verificar que sea usuario LOCAL
    if (user.authProvider !== AuthProvider.LOCAL) {
      throw new AuthError(
        `Esta cuenta utiliza ${user.authProvider}. No puedes cambiar la contraseña desde aquí.`,
        "INVALID_AUTH_PROVIDER",
      );
    }

    // Validar nueva contraseña
    if (newPassword.length < 6) {
      throw new AuthError(
        "La nueva contraseña debe tener al menos 6 caracteres",
        "INVALID_PASSWORD",
      );
    }

    // Verificar contraseña actual
    try {
      await authRepo.signInWithEmail(authUser.email, currentPassword);
    } catch (error: any) {
      if (error?.code !== "invalid_credentials") throw error;
      throw new AuthError(
        "La contraseña actual es incorrecta",
        "INVALID_PASSWORD",
      );
    }

    // Actualizar contraseña en Supabase Auth
    await authRepo.updatePassword(newPassword);
  } catch (error: any) {
    if (error instanceof AuthError) throw error;
    throw new AuthError(
      error.message || "Error al cambiar la contraseña",
      "CHANGE_PASSWORD_ERROR",
    );
  }
}

/**
 * Obtener sesiones activas del usuario
 */
export async function getActiveSessions(): Promise<any[]> {
  try {
    const authUser = await authRepo.getCurrentAuthUser();
    if (!authUser) {
      throw new AuthError("No hay usuario autenticado", "NOT_AUTHENTICATED");
    }

    // Por ahora, devolvemos un array con la sesión actual
    // Supabase no provee una API directa para listar todas las sesiones
    return [
      {
        id: "current",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userAgent: "current-device",
      },
    ];
  } catch (error: any) {
    if (error instanceof AuthError) throw error;
    throw new AuthError(
      error.message || "Error al obtener sesiones",
      "GET_SESSIONS_ERROR",
    );
  }
}

/**
 * Cerrar sesión en todos los dispositivos
 * Invalida todas las sesiones del usuario
 */
export async function signOutAllDevices(): Promise<void> {
  try {
    const authUser = await authRepo.getCurrentAuthUser();
    if (!authUser) {
      throw new AuthError("No hay usuario autenticado", "NOT_AUTHENTICATED");
    }

    // Cerrar sesión (Supabase automáticamente invalida todas las sesiones)
    await authRepo.signOut();
  } catch (error: any) {
    if (error instanceof AuthError) throw error;
    throw new AuthError(
      error.message || "Error al cerrar sesiones",
      "SIGN_OUT_ALL_ERROR",
    );
  }
}

/**
 * Eliminar cuenta del usuario (soft delete)
 * Desactiva la cuenta estableciendo el campo 'active' a 'NO'
 */
export async function deleteAccount(userId: number): Promise<void> {
  try {
    const authUser = await authRepo.getCurrentAuthUser();
    if (!authUser) {
      throw new AuthError("No hay usuario autenticado", "NOT_AUTHENTICATED");
    }

    const user = await usersRepo.getById(userId);
    if (!user) {
      throw new AuthError("Usuario no encontrado", "USER_NOT_FOUND");
    }

    // Verificar que el usuario sea el propietario de la cuenta
    if (user.email !== authUser.email) {
      throw new AuthError(
        "No tienes permiso para eliminar esta cuenta",
        "UNAUTHORIZED",
      );
    }

    // Soft delete: establecer active a 'NO'
    await usersRepo.update(userId, { active: "NO" as any });

    // Cerrar sesión después de desactivar la cuenta
    await authRepo.signOut();
  } catch (error: any) {
    if (error instanceof AuthError) throw error;
    throw new AuthError(
      error.message || "Error al eliminar la cuenta",
      "DELETE_ACCOUNT_ERROR",
    );
  }
}
