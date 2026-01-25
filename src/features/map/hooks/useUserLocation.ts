/**
 * useUserLocation Hook
 * Hook para obtener y gestionar la ubicación del usuario
 */

import { useState, useEffect } from "react";
import * as Location from "expo-location";

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export function useUserLocation() {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function getCurrentLocation() {
      try {
        setIsLoading(true);
        setError(null);

        // Solicitar permisos de ubicación
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
          if (isMounted) {
            setError("Permiso de ubicación denegado");
            setIsLoading(false);
          }
          return;
        }

        // Obtener ubicación actual
        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (isMounted) {
          setLocation({
            latitude: currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude,
          });
          setIsLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError("Error al obtener la ubicación");
          setIsLoading(false);
          console.error("Error getting location:", err);
        }
      }
    }

    getCurrentLocation();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    location,
    isLoading,
    error,
  };
}
