/**
 * MapTab Component
 * Tab que muestra las canchas en un mapa con marcadores
 */

import React, { useRef } from "react";
import { View, StyleSheet, ActivityIndicator, Pressable } from "react-native";
import MapView, { Marker, Callout, Circle } from "react-native-maps";
import { Text } from "react-native";
import { Navigation } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { CourtMarker, MapRegion } from "../types";
import type { UserLocation } from "../hooks/useUserLocation";

interface MapTabProps {
  markers: CourtMarker[];
  initialRegion: MapRegion;
  userLocation?: UserLocation | null;
  isLoading: boolean;
  onMarkerPress?: (courtId: string) => void;
}

export function MapTab({
  markers,
  initialRegion,
  userLocation,
  isLoading,
  onMarkerPress,
}: MapTabProps) {
  const mapRef = useRef<MapView>(null);

  const centerOnUserLocation = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        },
        500,
      );
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
      >
        {/* Ubicación del usuario */}
        {userLocation && (
          <>
            {/* Círculo grande de área */}
            <Circle
              center={{
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
              }}
              radius={10000} // 500 metros
              fillColor="rgba(96, 165, 250, 0.1)"
              strokeColor="rgba(96, 165, 250, 0.3)"
              strokeWidth={1}
            />
            {/* Punto rojo central para marcar posición exacta */}
            <Circle
              center={{
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
              }}
              radius={15} // Punto pequeño de 15 metros
              fillColor={colors.brand.primary}
              strokeColor="white"
              strokeWidth={3}
            />
          </>
        )}

        {/* Marcadores de canchas */}
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            coordinate={{
              latitude: marker.latitude,
              longitude: marker.longitude,
            }}
            pinColor={
              marker.active === "SI"
                ? colors.brand.primary
                : colors.light.text.tertiary
            }
            onPress={() => onMarkerPress?.(marker.id.toString())}
          >
            <Callout>
              <View style={styles.calloutContainer}>
                <Text style={styles.calloutTitle}>{marker.name}</Text>
                {marker.sportName && (
                  <Text style={styles.calloutSport}>{marker.sportName}</Text>
                )}
                <Text style={styles.calloutPrice}>
                  ₡{marker.pricePerHour.toLocaleString()}/hora
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {markers.length === 0 && !isLoading && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            No hay canchas disponibles con los filtros seleccionados
          </Text>
        </View>
      )}

      {/* Botón para centrar en ubicación del usuario */}
      {userLocation && (
        <Pressable style={styles.locationButton} onPress={centerOnUserLocation}>
          <Navigation size={24} color={colors.brand.primary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.primary,
  },
  emptyContainer: {
    position: "absolute",
    top: "50%",
    left: 0,
    right: 0,
    alignItems: "center",
    backgroundColor: colors.light.background.primary,
    padding: spacing[4],
    marginHorizontal: spacing[4],
    borderRadius: 12,
  },
  emptyText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  calloutContainer: {
    padding: spacing[2],
    minWidth: 150,
  },
  calloutTitle: {
    ...typography.variants.body,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  calloutSport: {
    fontSize: typography.fontSize.sm,
    color: colors.brand.primary,
    fontWeight: "600",
    marginBottom: spacing[1],
  },
  calloutPrice: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    fontWeight: "600",
  },
  locationButton: {
    position: "absolute",
    bottom: spacing[6],
    right: spacing[4],
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.light.background.primary,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.lg,
  },
});
