/**
 * useLocation Hook
 * Handles location permissions and current position
 *
 * NOTE: Requires expo-location to be installed:
 * npx expo install expo-location
 *
 * This hook uses graceful degradation - if expo-location is not installed,
 * all geo features will be disabled but won't crash the app.
 */

import { useState, useEffect, useCallback } from "react";
import type { Coordinates } from "../utils/geo";

// Type for expo-location module (minimal interface we need)
interface LocationModule {
  getForegroundPermissionsAsync: () => Promise<{ status: string }>;
  requestForegroundPermissionsAsync: () => Promise<{ status: string }>;
  getCurrentPositionAsync: (options?: { accuracy?: number }) => Promise<{
    coords: { latitude: number; longitude: number };
  }>;
  Accuracy?: {
    Balanced: number;
  };
}

// Conditional import for expo-location
let Location: LocationModule | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Location = require("expo-location") as LocationModule;
} catch {
  console.warn(
    "[useLocation] expo-location not installed. Geo features disabled.",
  );
}

export type LocationPermissionStatus =
  | "granted"
  | "denied"
  | "undetermined"
  | "unavailable";

interface UseLocationReturn {
  /** Current user location (null if not available) */
  location: Coordinates | null;
  /** Permission status */
  permissionStatus: LocationPermissionStatus;
  /** Whether currently fetching location */
  isLoading: boolean;
  /** Error message if any */
  error: string | null;
  /** Request permission and get location */
  requestLocation: () => Promise<void>;
  /** Refresh current location */
  refreshLocation: () => Promise<void>;
  /** Check if geo features are available */
  isAvailable: boolean;
}

export function useLocation(): UseLocationReturn {
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [permissionStatus, setPermissionStatus] =
    useState<LocationPermissionStatus>(
      Location ? "undetermined" : "unavailable",
    );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAvailable = Location !== null;

  const requestLocation = useCallback(async () => {
    if (!Location) {
      setError("Ubicación no disponible. Instala expo-location.");
      setPermissionStatus("unavailable");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Request foreground permissions
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setPermissionStatus("denied");
        setError("Permiso de ubicación denegado");
        setIsLoading(false);
        return;
      }

      setPermissionStatus("granted");

      // Get current position (use Balanced accuracy if available, else default)
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy?.Balanced,
      });

      setLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al obtener ubicación",
      );
      console.error("[useLocation] Error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshLocation = useCallback(async () => {
    if (!Location || permissionStatus !== "granted") {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy?.Balanced,
      });

      setLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    } catch (err) {
      // Si el error es por permisos, actualizar el estado
      const errorMessage =
        err instanceof Error ? err.message : "Error al actualizar ubicación";

      if (errorMessage.includes("location services") || errorMessage.includes("permission")) {
        // El permiso fue revocado, actualizar el estado
        setPermissionStatus("denied");
        setLocation(null);
        console.warn("[useLocation] Location permission was revoked");
      } else {
        setError(errorMessage);
        console.error("[useLocation] Refresh error:", err);
      }
    } finally {
      setIsLoading(false);
    }
  }, [permissionStatus]);

  // Check initial permission status on mount
  useEffect(() => {
    if (!Location) return;

    const checkPermission = async () => {
      try {
        const { status } = await Location.getForegroundPermissionsAsync();
        
        if (status === "granted") {
          setPermissionStatus("granted");
          // Automatically get location if already permitted
          refreshLocation();
        } else if (status === "denied") {
          setPermissionStatus("denied");
        } else {
          setPermissionStatus("undetermined");
        }
      } catch (err) {
        console.error("[useLocation] Error checking permission:", err);
        setPermissionStatus("undetermined");
      }
    };

    checkPermission();
  }, []);

  return {
    location,
    permissionStatus,
    isLoading,
    error,
    requestLocation,
    refreshLocation,
    isAvailable,
  };
}
