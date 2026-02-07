/**
 * MapTab Component
 * Tab que muestra las canchas en un mapa con marcadores
 */

import React, { useRef } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Image,
} from "react-native";
import { MapExplorerSkeleton } from "@/components/ui/SkeletonLoaders";
import MapView, { Marker, Callout, Circle } from "react-native-maps";
import { Text } from "react-native";
import { Navigation } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { CourtMarker, MapRegion } from "../types";
import type { UserLocation } from "../hooks/useUserLocation";

/**
 * CustomMarker - Componente para renderizar un marcador circular con imagen
 */
interface CustomMarkerProps {
  imageUrl: string | null;
  isActive: boolean;
}

function CustomMarker({ imageUrl, isActive }: CustomMarkerProps) {
  return (
    <View style={styles.markerContainer}>
      <View
        style={[styles.markerCircle, !isActive && styles.markerCircleInactive]}
      >
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.markerImage} />
        ) : (
          <View style={styles.markerNoImage}>
            <Text style={styles.markerNoImageText}>📷</Text>
          </View>
        )}
      </View>
      <View style={styles.markerPointer} />
    </View>
  );
}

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
        <MapExplorerSkeleton />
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
            onPress={() => onMarkerPress?.(marker.id.toString())}
            anchor={{ x: 0.5, y: 1 }}
          >
            <CustomMarker
              imageUrl={marker.firstImageUrl ?? null}
              isActive={marker.active === "SI"}
            />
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
  // Estilos del marcador personalizado
  markerContainer: {
    alignItems: "center",
  },
  markerCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.light.background.primary,
    borderWidth: 3,
    borderColor: colors.brand.primary,
    overflow: "hidden",
    ...shadows.md,
  },
  markerCircleInactive: {
    borderColor: colors.light.text.tertiary,
    opacity: 0.7,
  },
  markerImage: {
    width: "100%",
    height: "100%",
  },
  markerNoImage: {
    width: "100%",
    height: "100%",
    backgroundColor: colors.light.background.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  markerNoImageText: {
    fontSize: 20,
    opacity: 0.5,
  },
  markerPointer: {
    width: 0,
    height: 0,
    backgroundColor: "transparent",
    borderStyle: "solid",
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 10,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: colors.brand.primary,
    marginTop: -1,
  },
});
