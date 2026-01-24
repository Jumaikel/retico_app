/**
 * Courts Edit Route
 * Ruta para editar una cancha existente
 */

import React from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CourtUpsertScreen } from "@/features/courts/screens/CourtUpsertScreen";
import { YesNo } from "@/types";
import {
  mockCourtById,
  mockCourtImagesByCourtId,
} from "@/features/courts/constants/courtDetailMocks";
import type { CourtUpsertPayload } from "@/features/courts/utils/courtMappers";
import type { CourtSchedule } from "@/features/courts/types/courtSchedule";
import { colors, spacing, typography } from "@/styles/theme";

// Mock schedules para edición
const mockSchedulesByCourtId: Record<number, CourtSchedule[]> = {
  1: [
    {
      id: 1,
      courtId: 1,
      dayOfWeek: 1,
      startTime: "08:00:00",
      endTime: "20:00:00",
      active: YesNo.YES,
    },
    {
      id: 2,
      courtId: 1,
      dayOfWeek: 6,
      startTime: "09:00:00",
      endTime: "18:00:00",
      active: YesNo.YES,
    },
  ],
  2: [
    {
      id: 3,
      courtId: 2,
      dayOfWeek: 2,
      startTime: "07:00:00",
      endTime: "22:00:00",
      active: YesNo.YES,
    },
  ],
  3: [
    {
      id: 4,
      courtId: 3,
      dayOfWeek: 3,
      startTime: "06:00:00",
      endTime: "21:00:00",
      active: YesNo.YES,
    },
  ],
};

export default function CourtsEditScreen() {
  const router = useRouter();
  const { courtId } = useLocalSearchParams<{ courtId: string }>();

  const court = courtId ? mockCourtById[Number(courtId)] : undefined;
  const images = courtId
    ? mockCourtImagesByCourtId[Number(courtId)]
    : undefined;
  const schedules = courtId
    ? mockSchedulesByCourtId[Number(courtId)]
    : undefined;

  const handleSubmit = (payload: CourtUpsertPayload) => {
    console.log("Updating court:", payload);
    // TODO: Integrar con backend
    router.back();
  };

  const handleCancel = () => {
    router.back();
  };

  if (!court) {
    return (
      <SafeAreaView style={styles.notFoundContainer} edges={["top"]}>
        <Text style={styles.notFoundText}>Cancha no encontrada</Text>
      </SafeAreaView>
    );
  }

  return (
    <CourtUpsertScreen
      court={court}
      images={images}
      schedules={schedules}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  );
}

const styles = StyleSheet.create({
  notFoundContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.secondary,
    padding: spacing[4],
  },
  notFoundText: {
    fontSize: typography.fontSize.lg,
    color: colors.light.text.secondary,
  },
});
