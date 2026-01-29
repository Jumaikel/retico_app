/**
 * useChangePassword Hook
 * Hook para cambiar la contraseña del usuario
 */

import { useState } from "react";
import { changePassword as changePasswordService } from "@/features/auth/services/auth.service";
import { useAuthStore } from "@/store/authStore";
import { AuthProvider } from "@/types/enums/UserRole";

interface ChangePasswordParams {
  currentPassword: string;
  newPassword: string;
}

export function useChangePassword() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();

  const changePassword = async (params: ChangePasswordParams) => {
    if (!user) {
      throw new Error("No hay usuario autenticado");
    }

    if (user.authProvider !== AuthProvider.LOCAL) {
      throw new Error(
        `Esta cuenta utiliza ${user.authProvider}. No puedes cambiar la contraseña desde aquí.`,
      );
    }

    setIsLoading(true);
    setError(null);

    try {
      await changePasswordService(params.currentPassword, params.newPassword);
      return true;
    } catch (err: any) {
      const errorMessage = err.message || "Error al cambiar la contraseña";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    changePassword,
    isLoading,
    error,
  };
}
