export type AuthProvider = "LOCAL" | "GOOGLE";

export interface AuthUser {
  authUid: string;
  email: string;
  provider: AuthProvider;
  metadata?: Record<string, unknown> | null;
}

export interface AuthRepository {
  signUpWithEmail(
    email: string,
    password: string,
    metadata?: Record<string, unknown>,
  ): Promise<AuthUser>;
  signInWithEmail(email: string, password: string): Promise<AuthUser>;
  signInWithGoogle(): Promise<AuthUser>;
  signOut(): Promise<void>;
  getCurrentAuthUser(): Promise<AuthUser | null>;
  hasSession(): Promise<boolean>;
  sendPasswordResetEmail(email: string): Promise<void>;
  updatePassword(password: string): Promise<AuthUser>;
}
