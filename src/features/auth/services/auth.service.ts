import bcrypt from "bcryptjs";
import { AuthRepositoryImpl } from "@/datasources/repositories/auth.repository.impl";
import { UsersRepositoryImpl } from "@/datasources/repositories/users.repository.impl";
import type { AuthUser } from "@/types/repositories/auth.repository";
import type { User } from "@/types/entities/user.entity";
import { AuthProvider } from "@/types/enums/UserRole";

const authRepo = AuthRepositoryImpl;
const usersRepo = new UsersRepositoryImpl();

const SALT_ROUNDS = 10;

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

/**
 * Registra un nuevo usuario con authProvider LOCAL
 * Solo permite registro para usuarios locales con contraseña encriptada
 */
export async function registerUser(data: RegisterData): Promise<AuthResult> {
  // Validar que el email no esté en uso
  const existingUser = await usersRepo.getByEmail(data.email);
  if (existingUser) {
    throw new AuthError(
      "El correo electrónico ya está registrado",
      "EMAIL_ALREADY_EXISTS",
    );
  }

  // Validar contraseña
  if (!data.password || data.password.length < 6) {
    throw new AuthError(
      "La contraseña debe tener al menos 6 caracteres",
      "INVALID_PASSWORD",
    );
  }

  try {
    // 1. Crear usuario en Supabase Auth (sin contraseña encriptada aquí)
    const authUser = await authRepo.signUpWithEmail(data.email, data.password);

    // 2. Encriptar contraseña para guardar en la base de datos
    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

    // 3. Crear registro en la tabla usuarios con authProvider LOCAL
    const user = await usersRepo.upsert({
      id: Number(authUser.authUid), // Convertir UUID a número si es necesario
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

/**
 * Inicia sesión con email y contraseña
 * Valida que el usuario sea LOCAL antes de intentar el login
 */
export async function loginUser(data: LoginData): Promise<AuthResult> {
  try {
    // 1. Buscar usuario en la base de datos
    const user = await usersRepo.getByEmail(data.email);

    if (!user) {
      throw new AuthError("Credenciales inválidas", "INVALID_CREDENTIALS");
    }

    // 2. Validar que el usuario sea LOCAL
    if (user.authProvider !== AuthProvider.LOCAL) {
      const providerName = user.authProvider || "el proveedor correspondiente";
      throw new AuthError(
        `Esta cuenta utiliza ${providerName}. Por favor, inicia sesión con el botón de ${providerName}.`,
        "INVALID_AUTH_PROVIDER",
      );
    }

    // 3. Verificar que el usuario tenga contraseña
    if (!user.password) {
      throw new AuthError(
        "Esta cuenta no tiene contraseña configurada",
        "NO_PASSWORD_SET",
      );
    }

    // 4. Verificar contraseña encriptada
    const passwordMatch = await bcrypt.compare(data.password, user.password);
    if (!passwordMatch) {
      throw new AuthError("Credenciales inválidas", "INVALID_CREDENTIALS");
    }

    // 5. Verificar que la cuenta esté activa
    if (user.active === "NO") {
      throw new AuthError("Esta cuenta está desactivada", "ACCOUNT_DISABLED");
    }

    // 6. Iniciar sesión en Supabase Auth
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

/**
 * Inicia sesión con Google OAuth
 * Crea o actualiza el usuario en la base de datos con authProvider GOOGLE
 */
export async function loginWithGoogle(): Promise<AuthResult> {
  try {
    const authUser = await authRepo.signInWithGoogle();

    // Buscar o crear usuario en la base de datos
    let user = await usersRepo.getByEmail(authUser.email);

    if (!user) {
      // Crear nuevo usuario con datos de Google
      const firstName =
        (authUser.metadata?.name as string) || authUser.email.split("@")[0];
      const lastName = (authUser.metadata?.last_name as string) || null;
      const profilePicture = (authUser.metadata?.avatar_url as string) || null;

      user = await usersRepo.upsert({
        id: Number(authUser.authUid),
        firstName,
        lastName,
        email: authUser.email,
        authProvider: AuthProvider.GOOGLE,
        emailVerified: "SI" as any,
        profilePicture,
        active: "SI" as any,
        roleId: 1, // Rol por defecto (JUGADOR)
        registeredAt: new Date().toISOString(),
      });
    } else {
      // Actualizar authProvider si cambió
      if (user.authProvider !== AuthProvider.GOOGLE) {
        user = await usersRepo.update(user.id, {
          authProvider: AuthProvider.GOOGLE,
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

/**
 * Cierra sesión del usuario actual
 */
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

/**
 * Obtiene el usuario autenticado actual
 */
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
    return null;
  }
}

/**
 * Verifica si hay una sesión activa
 */
export async function hasActiveSession(): Promise<boolean> {
  try {
    return await authRepo.hasSession();
  } catch (error) {
    return false;
  }
}
