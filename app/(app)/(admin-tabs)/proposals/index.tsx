/**
 * Admin Retos List Route
 * Feed de retos de las canchas del administrador
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { AdminRetosScreen } from "@/features/proposals/screens/AdminRetosScreen";

export default function AdminRetosIndex() {
  return (
    <View style={styles.container}>
      <Header title="Retos" context="admin" />
      <AdminRetosScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
