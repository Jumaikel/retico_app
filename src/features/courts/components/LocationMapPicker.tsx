/**
 * LocationMapPicker
 * Componente para seleccionar ubicación en el mapa
 */

import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import MapView, { Marker, MapPressEvent, Region } from "react-native-maps";
import { MapPin, Crosshair } from "lucide-react-native";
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

  const initialRegion: Region = {
    latitude: latitude || DEFAULT_REGION.latitude,
    longitude: longitude || DEFAULT_REGION.longitude,
    latitudeDelta: DEFAULT_REGION.latitudeDelta,
    longitudeDelta: DEFAULT_REGION.longitudeDelta,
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
    // Solicitar ubicación actual del dispositivo
    if (Platform.OS === "web") {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setSelectedLocation({ latitude, longitude });
            onLocationSelect(latitude, longitude);
            mapRef.current?.animateToRegion({
              latitude,
              longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            });
          },
          (error) => {
            Alert.alert("Error", "No se pudo obtener la ubicación actual");
          },
        );
      }
    } else {
      // Para mobile, necesitaríamos expo-location
      Alert.alert(
        "Función no disponible",
        "La ubicación actual solo está disponible en la versión web por ahora",
      );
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
          showsUserLocation={false}
          showsMyLocationButton={false}
        >
          {selectedLocation && (
            <Marker
              coordinate={selectedLocation}
              title="Ubicación de la cancha"
              pinColor={colors.brand.primary}
            />
          )}
        </MapView>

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
