/**
 * Home Screen (Player Tab)
 * Explorar canchas en el mapa
 */

import { View, StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Header title="Explorar" context="player" />
      <View style={styles.mapContainer}>
        <MapView
          style={StyleSheet.absoluteFill}
          initialRegion={{
            latitude: 9.9281,
            longitude: -84.0907,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
        >
          <Marker
            coordinate={{ latitude: 9.9281, longitude: -84.0907 }}
            title="Cancha de prueba"
            description="Cancha disponible para reservar"
          />
        </MapView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  mapContainer: {
    flex: 1,
  },
});
