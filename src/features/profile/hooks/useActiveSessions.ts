/**
 * useActiveSessions Hook
 * Hook para gestionar sesiones activas del usuario
 */

import { useState, useEffect } from "react";
import {
  getActiveSessions,
  signOutAllDevices as signOutAllDevicesService,
} from "@/features/auth/services/auth.service";
import { useAuthStore } from "@/store/authStore";

interface Session {
  id: string;
  createdAt: string;
  updatedAt: string;
  userAgent?: string;
}

export function useActiveSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();

  const fetchSessions = async () => {
    if (!user) return;

    setIsLoading(true);
    setError(null);

    try {
      const sessionsData = await getActiveSessions();
      setSessions(sessionsData);
    } catch (err: any) {
      const errorMessage = err.message || "Error al cargar sesiones";
      setError(errorMessage);
      console.error("Error al obtener sesiones:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const signOutAllDevices = async () => {
    if (!user) {
      throw new Error("No hay usuario autenticado");
    }

    setIsLoading(true);
    setError(null);

    try {
      await signOutAllDevicesService();
      setSessions([]);
      return true;
    } catch (err: any) {
      const errorMessage = err.message || "Error al cerrar sesiones";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return {
    sessions,
    isLoading,
    error,
    refreshSessions: fetchSessions,
    signOutAllDevices,
  };
}
