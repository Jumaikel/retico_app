/**
 * TimeSlotSelector Component
 * Selector de slots de tiempo disponibles
 */

import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Clock } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";

interface TimeSlot {
  start: string;
  end: string;
}

interface TimeSlotSelectorProps {
  slots: TimeSlot[];
  selectedSlot?: TimeSlot;
  onSelect: (slot: TimeSlot) => void;
  label?: string;
}

export function TimeSlotSelector({
  slots,
  selectedSlot,
  onSelect,
  label = "Horarios disponibles",
}: TimeSlotSelectorProps) {
  const isSelected = (slot: TimeSlot) =>
    selectedSlot?.start === slot.start && selectedSlot?.end === slot.end;

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.slotsGrid}>
        {slots.map((slot, index) => {
          const selected = isSelected(slot);
          return (
            <Pressable
              key={`${slot.start}-${index}`}
              onPress={() => onSelect(slot)}
              style={({ pressed }) => [
                styles.slotCard,
                selected && styles.slotCardSelected,
                pressed && styles.slotCardPressed,
              ]}
            >
              <Clock
                size={16}
                color={selected ? "***REMOVED***ffffff" : colors.brand.primary}
              />
              <Text
                style={[styles.slotText, selected && styles.slotTextSelected]}
              >
                {slot.start} - {slot.end}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing[4],
  },
  label: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    marginBottom: spacing[3],
    fontWeight: "600",
  },
  slotsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
  },
  slotCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: spacing.radius.md,
    borderWidth: 1,
    backgroundColor: colors.light.surface.primary,
    borderColor: colors.light.border.light,
    ...shadows.xs,
  },
  slotCardSelected: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  slotCardPressed: {
    opacity: 0.7,
  },
  slotText: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    fontWeight: "600",
  },
  slotTextSelected: {
    color: "***REMOVED***ffffff",
  },
});
