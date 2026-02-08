import * as bcrypt from "bcryptjs";
import sha256 from "crypto-js/sha256";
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

/**
 * Hash a password using bcryptjs (más confiable en producción que expo-crypto)
 * @param password - Contraseña en texto plano
 * @returns Hash bcrypt
 */
async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  const hash = await bcrypt.hash(password, saltRounds);
  return hash;
}

/**
 * Verifica una contraseña contra su hash
 * @param password - Contraseña en texto plano
 * @param hash - Hash almacenado (puede ser SHA256 antiguo o bcrypt)
 * @returns true si coincide
 */
async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  try {
    // Si el hash comienza con $2a$ o $2b$, es bcrypt
    if (hash.startsWith("$2a$") || hash.startsWith("$2b$")) {
      return await bcrypt.compare(password, hash);
    }
    
    // Si no es bcrypt, asumir que es SHA256 antiguo (compatibilidad retroactiva)
    const sha256Hash = sha256(password).toString();
    return sha256Hash === hash;
  } catch (error) {
    console.error("Error verificando contraseña:", error);
    return false;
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

export async function registerUser(data: RegisterData): Promise<AuthResult> {
  const existingUser = await usersRepo.getByEmail(data.email);
  if (existingUser) {
    throw new AuthError(
      "El correo electrónico ya está registrado",
      "EMAIL_ALREADY_EXISTS",
    );
  }

  if (!data.password || data.password.length < 6) {
    throw new AuthError(
      "La contraseña debe tener al menos 6 caracteres",
      "INVALID_PASSWORD",
    );
  }

  try {
    const authUser = await authRepo.signUpWithEmail(data.email, data.password);

    const hashedPassword = await hashPassword(data.password);

    const user = await usersRepo.create({
      authUid: authUser.authUid,
      firstName: data.firstName,
      lastName: data.lastName ?? null,
      email: data.email,
      password: hashedPassword,
      authProvider: AuthProvider.LOCAL,
      emailVerified: "NO" as any,
      phone: data.phone ?? null,
      countryCode: data.countryCode ?? null,
      active: "SI" as any,
      roleId: data.roleId,
      registeredAt: new Date().toISOString(),
    });

    return {
      authUser: {
        ...authUser,
        provider: "LOCAL",
      },
      user,
    };
  } catch (error: any) {
    throw new AuthError(
      error.message || "Error al registrar usuario",
      "REGISTRATION_ERROR",
    );
  }
}

export async function loginUser(data: LoginData): Promise<AuthResult> {
  try {
    const user = await usersRepo.getByEmail(data.email);

    if (!user) {
      throw new AuthError("Credenciales inválidas", "INVALID_CREDENTIALS");
    }

    if (user.authProvider !== AuthProvider.LOCAL) {
      const providerName = user.authProvider || "el proveedor correspondiente";
      throw new AuthError(
        `Esta cuenta utiliza ${providerName}. Por favor, inicia sesión con el botón de ${providerName}.`,
        "INVALID_AUTH_PROVIDER",
      );
    }

    if (!user.password) {
      throw new AuthError(
        "Esta cuenta no tiene contraseña configurada",
        "NO_PASSWORD_SET",
      );
    }

    const passwordMatch = await verifyPassword(data.password, user.password);
    if (!passwordMatch) {
      throw new AuthError("Credenciales inválidas", "INVALID_CREDENTIALS");
    }

    if (user.active === "NO") {
      throw new AuthError("Esta cuenta está desactivada", "ACCOUNT_DISABLED");
    }

    const authUser = await authRepo.signInWithEmail(data.email, data.password);

    return {
      authUser,
      user,
    };
  } catch (error: any) {
    if (error instanceof AuthError) {
      throw error;
    }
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

        // Crear usuario
        user = await usersRepo.create({
          authUid: authUser.authUid,
          firstName,
          lastName,
          email: authUser.email,
          authProvider: AuthProvider.GOOGLE,
          emailVerified: "SI" as any,
          profilePicture,
          active: "SI" as any,
          roleId: 1, // Por defecto jugador
          registeredAt: new Date().toISOString(),
        });

        // Crear cuenta OAuth vinculada
        oauthAccount = await oauthAccountsRepo.create({
          externalId: authUser.authUid,
          email: authUser.email,
          firstName,
          lastName,
          profilePicture,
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
    const user = await usersRepo.getByEmail(email);
    if (!user) {
      // No revelar si el usuario existe o no por seguridad
      console.log(`Intento de reseteo para email no registrado: ${email}`);
      return;
    }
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

    const user = await usersRepo.getByEmail(authUser.email);
    if (user) {
      const hashedPassword = await hashPassword(password);
      await usersRepo.update(user.id, { password: hashedPassword });
    }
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
    console.log("[Auth] Obteniendo usuario actual...");
    const authUser = await authRepo.getCurrentAuthUser();
    if (!authUser) {
      console.log("[Auth] No hay usuario autenticado");
      return null;
    }

    console.log("[Auth] Usuario autenticado encontrado:", authUser.email);
    const user = await usersRepo.getByEmail(authUser.email);
    if (!user) {
      console.log("[Auth] Usuario no encontrado en BD:", authUser.email);
      return null;
    }

    console.log("[Auth] Usuario completo cargado:", user.email);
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
 * Actualizar el rol de un usuario
 * Utilizado principalmente cuando un usuario de Google selecciona su rol
 */
export async function updateUserRole(
  userId: number,
  roleId: number,
): Promise<User> {
  try {
    const user = await usersRepo.update(userId, { roleId });
    return user;
  } catch (error: any) {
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

    // Verificar contraseña actual
    if (!user.password) {
      throw new AuthError(
        "Esta cuenta no tiene contraseña configurada",
        "NO_PASSWORD_SET",
      );
    }

    const passwordMatch = await verifyPassword(currentPassword, user.password);
    if (!passwordMatch) {
      throw new AuthError(
        "La contraseña actual es incorrecta",
        "INVALID_PASSWORD",
      );
    }

    // Validar nueva contraseña
    if (newPassword.length < 6) {
      throw new AuthError(
        "La nueva contraseña debe tener al menos 6 caracteres",
        "INVALID_PASSWORD",
      );
    }

    // Actualizar contraseña en Supabase Auth
    await authRepo.updatePassword(newPassword);

    // Actualizar contraseña encriptada en BD
    const hashedPassword = await hashPassword(newPassword);
    await usersRepo.update(user.id, { password: hashedPassword });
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
