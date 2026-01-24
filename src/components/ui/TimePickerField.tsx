/**
 * TimePickerField Component
 * Campo de selección de hora con DateTimePicker nativo
 */

import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Clock } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface TimePickerFieldProps {
  label?: string;
  required?: boolean;
  value?: string; // HH:mm:ss format
  onChange: (time: string) => void;
  placeholder?: string;
  error?: string;
}

export function TimePickerField({
  label,
  required = false,
  value,
  onChange,
  placeholder = "Seleccionar hora",
  error,
}: TimePickerFieldProps) {
  const [showPicker, setShowPicker] = useState(false);

  // Convertir string HH:mm:ss a Date object
  const parseTime = (timeString?: string): Date => {
    if (!timeString) return new Date();

    const [hours, minutes] = timeString.split(":");
    const date = new Date();
    date.setHours(parseInt(hours, 10) || 0);
    date.setMinutes(parseInt(minutes, 10) || 0);
    date.setSeconds(0);
    return date;
  };

  const [tempDate, setTempDate] = useState<Date>(parseTime(value));

  const handleTimeChange = (_: any, selectedDate?: Date) => {
    setShowPicker(Platform.OS === "ios");
    if (selectedDate) {
      setTempDate(selectedDate);
      // Convertir Date a formato HH:mm:ss
      const hours = selectedDate.getHours().toString().padStart(2, "0");
      const minutes = selectedDate.getMinutes().toString().padStart(2, "0");
      const formattedTime = `${hours}:${minutes}:00`;
      onChange(formattedTime);
    }
  };

  // Formatear para mostrar (HH:mm)
  const displayTime = value
    ? value.substring(0, 5) // Mostrar solo HH:mm
    : "";

  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}

      <Pressable
        onPress={() => setShowPicker(true)}
        style={[styles.inputWrapper, error && styles.inputWrapperError]}
      >
        <Clock size={20} color={colors.light.text.tertiary} />
        <Text style={[styles.input, !value && styles.placeholder]}>
          {displayTime || placeholder}
        </Text>
      </Pressable>

      {error && <Text style={styles.error}>{error}</Text>}

      {showPicker && (
        <DateTimePicker
          value={tempDate}
          mode="time"
          is24Hour={true}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleTimeChange}
        />
      )}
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
    marginBottom: spacing[2],
    fontWeight: "600",
  },
  required: {
    color: colors.semantic.error.main,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.light.surface.primary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderRadius: spacing.radius.md,
    paddingHorizontal: spacing[4],
    height: 48,
  },
  inputWrapperError: {
    borderColor: colors.semantic.error.main,
  },
  input: {
    flex: 1,
    ...typography.variants.body,
    color: colors.light.text.primary,
    marginLeft: spacing[3],
  },
  placeholder: {
    color: colors.light.text.tertiary,
  },
  error: {
    fontSize: typography.fontSize.sm,
    color: colors.semantic.error.main,
    marginTop: spacing[1],
  },
});
