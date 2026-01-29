/**
 * useDeleteAccount Hook
 * Hook para eliminar/desactivar la cuenta del usuario
 */

import { useState } from "react";
import { deleteAccount as deleteAccountService } from "@/features/auth/services/auth.service";
import { useAuthStore } from "@/store/authStore";

export function useDeleteAccount() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, logout } = useAuthStore();

  const deleteAccount = async () => {
    if (!user) {
      throw new Error("No hay usuario autenticado");
    }

    setIsLoading(true);
    setError(null);

    try {
      await deleteAccountService(user.id);
      // Cerrar sesión automáticamente después de eliminar la cuenta
      await logout();
      return true;
    } catch (err: any) {
      const errorMessage = err.message || "Error al eliminar la cuenta";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    deleteAccount,
    isLoading,
    error,
  };
}
