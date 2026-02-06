import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { User } from "@/types/entities/user.entity";
import type { UserType } from "@/types/entities/user_type.entity";
import type { AuthUser } from "@/types/repositories/auth.repository";
import { getCurrentUser, logout as authLogout } from "@/features/auth/services";

interface AuthState {
  user: User | null;
  authUser: AuthUser | null;
  userType: UserType | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setAuthUser: (authUser: AuthUser | null) => void;
  setUserType: (userType: UserType | null) => void;
  setLoading: (isLoading: boolean) => void;
  setAuth: (user: User, authUser: AuthUser) => void;
  clearAuth: () => void;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      authUser: null,
      userType: null,
      isAuthenticated: false,
      isLoading: false,
      isInitialized: false,

      setUser: (user) =>
        set({ user: user ? { ...user } : null, isAuthenticated: !!user }),

      setAuthUser: (authUser) => set({ authUser }),

      setUserType: (userType) => set({ userType }),

      setLoading: (isLoading) => set({ isLoading }),

      // Establece tanto user como authUser en una sola acción
      setAuth: (user, authUser) =>
        set({ user, authUser, isAuthenticated: true }),

      // Limpia todo el estado de autenticación
      clearAuth: () =>
        set({
          user: null,
          authUser: null,
          userType: null,
          isAuthenticated: false,
        }),

      // Cierra sesión completamente
      logout: async () => {
        try {
          set({ isLoading: true });
          await authLogout();
          set({
            user: null,
            authUser: null,
            userType: null,
            isAuthenticated: false,
            isLoading: false,
          });
        } catch (error) {
          console.error("Error al cerrar sesión:", error);
          set({ isLoading: false });
        }
      },

      // Inicializa el store con la sesión actual
      initialize: async () => {
        try {
          console.log("[AuthStore] Iniciando...");
          set({ isLoading: true });
          const authResult = await getCurrentUser();

          if (authResult) {
            console.log("[AuthStore] Usuario encontrado:", authResult.user.email);
            set({
              user: authResult.user,
              authUser: authResult.authUser,
              isAuthenticated: true,
              isInitialized: true,
              isLoading: false,
            });
          } else {
            console.log("[AuthStore] No hay sesión activa");
            set({
              user: null,
              authUser: null,
              isAuthenticated: false,
              isInitialized: true,
              isLoading: false,
            });
          }
        } catch (error) {
          console.error("[AuthStore] Error al inicializar auth:", error);
          set({
            user: null,
            authUser: null,
            isAuthenticated: false,
            isInitialized: true,
            isLoading: false,
          });
        }
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),
      // Solo persistir los datos del usuario, no el estado de loading/initialized
      partialize: (state) => ({
        user: state.user,
        authUser: state.authUser,
        userType: state.userType,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
