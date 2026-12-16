import { supabase } from "@/lib/supabase/client";
import { signInWithGoogleOAuth } from "@/lib/supabase/auth";
import type {
  AuthRepository,
  AuthUser,
  AuthProvider,
} from "@/types/repositories/auth.repository";

function detectProvider(
  appMetadata?: Record<string, any> | null,
): AuthProvider {
  const p = (appMetadata?.provider as string | undefined)?.toLowerCase();
  if (p === "google") return "GOOGLE";
  return "LOCAL";
}

function mapAuthUser(user: any): AuthUser {
  if (!user?.id) throw new Error("Auth user inválido");

  const email = (user.email as string | undefined) ?? "";
  if (!email) throw new Error("El usuario autenticado no tiene email");

  return {
    authUid: user.id as string,
    email,
    provider: detectProvider(user.app_metadata ?? null),
    metadata: (user.user_metadata as Record<string, unknown> | null) ?? null,
  };
}

export const AuthRepositoryImpl: AuthRepository = {
  async signUpWithEmail(
    email: string,
    password: string,
    metadata?: Record<string, unknown>,
  ): Promise<AuthUser> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: metadata },
    });
    if (error) throw error;

    // Supabase devuelve un usuario sin identidades si el correo ya existe
    if (data.user?.identities?.length === 0) {
      throw Object.assign(new Error("User already registered"), {
        code: "user_already_exists",
      });
    }

    if (!data.user) {
      return {
        authUid: "",
        email,
        provider: "LOCAL",
        metadata: null,
      };
    }

    return mapAuthUser(data.user);
  },

  async signInWithEmail(email: string, password: string): Promise<AuthUser> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    if (!data.user)
      throw new Error("No se pudo obtener el usuario autenticado");

    return mapAuthUser(data.user);
  },

  async sendPasswordResetEmail(email: string): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "retico://auth/reset-password",
    });
    if (error) throw error;
  },

  async updatePassword(password: string): Promise<AuthUser> {
    const { data, error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    if (!data.user) throw new Error("No se pudo actualizar el usuario");
    return mapAuthUser(data.user);
  },

  async signInWithGoogle(): Promise<AuthUser> {
    await signInWithGoogleOAuth();

    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (!data.user)
      throw new Error("No se obtuvo el usuario después de Google OAuth");

    return {
      ...mapAuthUser(data.user),
      provider: "GOOGLE",
    };
  },

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getCurrentAuthUser(): Promise<AuthUser | null> {
    // Primero verificamos si hay una sesión activa
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();
    if (sessionError) {
      console.error("Error al obtener sesión:", sessionError);
      return null;
    }

    // Si no hay sesión, retornamos null sin error
    if (!sessionData?.session) {
      return null;
    }

    // Si hay sesión, obtenemos el usuario
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      console.error("Error al obtener usuario:", error);
      return null;
    }
    if (!data.user) return null;

    return mapAuthUser(data.user);
  },

  async hasSession(): Promise<boolean> {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      console.error("Error al verificar sesión:", error);
      return false;
    }
    return !!data.session;
  },
};
