/**
 * LocationMapPicker
 * Componente para seleccionar ubicación en el mapa
 */

import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import MapView, { Marker, MapPressEvent, Region } from "react-native-maps";
import { MapPin, Crosshair, Navigation } from "lucide-react-native";
import * as Location from "expo-location";
import { colors, spacing, typography } from "@/styles/theme";

interface LocationMapPickerProps {
  latitude?: number | null;
  longitude?: number | null;
  onLocationSelect: (latitude: number, longitude: number) => void;
  height?: number;
}

// Coordenadas por defecto (San José, Costa Rica)
const DEFAULT_REGION = {
  latitude: 9.9281,
  longitude: -84.0907,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export function LocationMapPicker({
  latitude,
  longitude,
  onLocationSelect,
  height = 250,
}: LocationMapPickerProps) {
  const mapRef = useRef<MapView>(null);
  const [selectedLocation, setSelectedLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(latitude && longitude ? { latitude, longitude } : null);
  
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  
  const [loadingLocation, setLoadingLocation] = useState(false);

  const initialRegion: Region = {
    latitude: latitude || DEFAULT_REGION.latitude,
    longitude: longitude || DEFAULT_REGION.longitude,
    latitudeDelta: DEFAULT_REGION.latitudeDelta,
    longitudeDelta: DEFAULT_REGION.longitudeDelta,
  };

  // Solicitar permisos y obtener ubicación actual al montar el componente
  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      setLoadingLocation(true);
      
      // Solicitar permisos de ubicación
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== "granted") {
        Alert.alert(
          "Permiso denegado",
          "Se necesita permiso de ubicación para mostrar tu posición actual",
        );
        setLoadingLocation(false);
        return;
      }

      // Obtener ubicación actual
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = location.coords;
      setCurrentLocation({ latitude, longitude });
      
      // Si no hay una ubicación seleccionada previamente, centrar el mapa en la ubicación actual
      if (!selectedLocation) {
        mapRef.current?.animateToRegion({
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }
      
      setLoadingLocation(false);
    } catch (error) {
      setLoadingLocation(false);
      console.error("Error al obtener ubicación:", error);
      Alert.alert(
        "Error",
        "No se pudo obtener tu ubicación actual. Asegúrate de tener el GPS activado.",
      );
    }
  };

  const handleMapPress = (event: MapPressEvent) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setSelectedLocation({ latitude, longitude });
    onLocationSelect(latitude, longitude);
  };

  const handleCenterMap = () => {
    if (selectedLocation) {
      mapRef.current?.animateToRegion({
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } else {
      Alert.alert(
        "Sin ubicación",
        "Toca el mapa para seleccionar una ubicación primero",
      );
    }
  };

  const handleGetCurrentLocation = () => {
    if (currentLocation) {
      // Si ya tenemos la ubicación actual, usarla como ubicación seleccionada
      setSelectedLocation(currentLocation);
      onLocationSelect(currentLocation.latitude, currentLocation.longitude);
      mapRef.current?.animateToRegion({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } else {
      // Si no tenemos la ubicación, intentar obtenerla de nuevo
      getCurrentLocation();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <MapPin size={18} color={colors.brand.primary} />
          <Text style={styles.title}>Ubicación en el mapa</Text>
        </View>
        <Text style={styles.subtitle}>Toca el mapa para seleccionar</Text>
      </View>

      <View style={[styles.mapContainer, { height }]}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={initialRegion}
          onPress={handleMapPress}
          showsUserLocation={true}
          showsMyLocationButton={false}
        >
          {/* Marcador de ubicación seleccionada */}
          {selectedLocation && (
            <Marker
              coordinate={selectedLocation}
              title="Ubicación de la cancha"
              pinColor={colors.brand.primary}
            />
          )}
          
          {/* Marcador de ubicación actual (azul) */}
          {currentLocation && !selectedLocation && (
            <Marker
              coordinate={currentLocation}
              title="Tu ubicación"
              pinColor={colors.brand.accent}
            />
          )}
        </MapView>

        {/* Botón para usar ubicación actual */}
        <Pressable 
          style={[styles.locationButton, loadingLocation && styles.locationButtonLoading]} 
          onPress={handleGetCurrentLocation}
          disabled={loadingLocation}
        >
          {loadingLocation ? (
            <ActivityIndicator size="small" color={colors.light.background.primary} />
          ) : (
            <Navigation size={20} color={colors.light.background.primary} />
          )}
        </Pressable>

        {/* Botón para centrar en la ubicación seleccionada */}
        {selectedLocation && (
          <Pressable style={styles.centerButton} onPress={handleCenterMap}>
            <Crosshair size={20} color={colors.light.background.primary} />
          </Pressable>
        )}
      </View>

      {selectedLocation && (
        <View style={styles.coordsDisplay}>
          <Text style={styles.coordsText}>
            Lat: {selectedLocation.latitude.toFixed(6)}
          </Text>
          <Text style={styles.coordsSeparator}>•</Text>
          <Text style={styles.coordsText}>
            Lng: {selectedLocation.longitude.toFixed(6)}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  header: {
    marginBottom: spacing[2],
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[1],
  },
  title: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.light.text.primary,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  mapContainer: {
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.light.border.light,
    position: "relative",
  },
  map: {
    width: "100%",
    height: "100%",
  },
  centerButton: {
    position: "absolute",
    bottom: spacing[3],
    right: spacing[3],
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "***REMOVED***000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  locationButton: {
    position: "absolute",
    top: spacing[3],
    right: spacing[3],
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "***REMOVED***000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  locationButtonLoading: {
    opacity: 0.7,
  },
  coordsDisplay: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing[2],
    gap: spacing[2],
  },
  coordsText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  coordsSeparator: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.tertiary,
  },
});
