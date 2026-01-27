import * as Crypto from "expo-crypto";
import { AuthRepositoryImpl } from "@/datasources/repositories/auth.repository.impl";
import { UsersRepositoryImpl } from "@/datasources/repositories/users.repository.impl";
import type { AuthUser } from "@/types/repositories/auth.repository";
import type { User } from "@/types/entities/user.entity";
import { AuthProvider } from "@/types/enums/UserRole";

const authRepo = AuthRepositoryImpl;
const usersRepo = new UsersRepositoryImpl();

async function hashPassword(password: string): Promise<string> {
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password,
  );
  return hash;
}

async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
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
    const authUser = await authRepo.signInWithGoogle();

    let user = await usersRepo.getByEmail(authUser.email);

    if (!user) {
      const firstName =
        (authUser.metadata?.name as string) || authUser.email.split("@")[0];
      const lastName = (authUser.metadata?.last_name as string) || null;
      const profilePicture = (authUser.metadata?.avatar_url as string) || null;

      user = await usersRepo.create({
        authUid: authUser.authUid,
        firstName,
        lastName,
        email: authUser.email,
        authProvider: AuthProvider.GOOGLE,
        emailVerified: "SI" as any,
        profilePicture,
        active: "SI" as any,
        roleId: 1,
        registeredAt: new Date().toISOString(),
      });
    } else {
      if (
        user.authProvider !== AuthProvider.GOOGLE ||
        user.authUid !== authUser.authUid
      ) {
        user = await usersRepo.update(user.id, {
          authProvider: AuthProvider.GOOGLE,
          authUid: authUser.authUid,
        });
      }
    }

    return {
      authUser,
      user,
    };
  } catch (error: any) {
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
    const authUser = await authRepo.getCurrentAuthUser();
    if (!authUser) return null;

    const user = await usersRepo.getByEmail(authUser.email);
    if (!user) return null;

    return {
      authUser,
      user,
    };
  } catch (error) {
    console.error(error);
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
