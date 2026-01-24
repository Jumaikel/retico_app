/**
 * Reservations Screen (Player Tab)
 * Ver mis reservas
 */

import React, { useState } from "react";
import { View, StyleSheet, Pressable, Image, Text } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { colors, gradients, spacing } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { PlayerReservationsScreen } from "@/features/reservations";
import { FilterButton } from "@/features/reservations/components/FilterButton";
import { ReservationFiltersModal } from "@/features/reservations/components/ReservationFiltersModal";
import {
  useReservationFiltersStore,
  selectHasActiveFilters,
} from "@/features/reservations/store/reservationFiltersStore";
import { useAuthStore } from "@/store/authStore";

function RightActions() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hasActiveFilters = useReservationFiltersStore(selectHasActiveFilters);
  const openFiltersModal = useReservationFiltersStore(
    (state) => state.openFiltersModal,
  );
  const [imageError, setImageError] = useState(false);

  const initials = user
    ? user.firstName
        .split(" ")
        .map((w) => w[0])
        .join("") + (user.lastName ? user.lastName[0] : "")
    : "U";

  const showImage = user?.profilePicture && !imageError;

  const handleProfilePress = () => {
    router.push("/(app)/profile/player_profile");
  };

  return (
    <View style={rightActionsStyles.container}>
      <FilterButton
        hasActiveFilters={hasActiveFilters}
        onPress={openFiltersModal}
      />
      <Pressable
        onPress={handleProfilePress}
        style={rightActionsStyles.profileButton}
      >
        <View style={rightActionsStyles.profileIconContainer}>
          {showImage ? (
            <Image
              source={{ uri: user.profilePicture! }}
              style={rightActionsStyles.profileImage}
              onError={() => setImageError(true)}
            />
          ) : user ? (
            <LinearGradient
              colors={[
                gradients.primary.colors[0],
                gradients.primary.colors[1],
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={rightActionsStyles.profileGradient}
            >
              <Text style={rightActionsStyles.profileInitials}>{initials}</Text>
            </LinearGradient>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}

const rightActionsStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  profileButton: {
    padding: spacing[1],
  },
  profileIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: "hidden",
  },
  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
  },
  profileGradient: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitials: {
    color: "***REMOVED***FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default function ReservationsRoute() {
  return (
    <View style={styles.container}>
      <Header
        title="Mis Reservas"
        context="player"
        showProfile={false}
        rightElement={<RightActions />}
      />
      <PlayerReservationsScreen />
      <ReservationFiltersModal />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
