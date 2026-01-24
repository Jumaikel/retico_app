/**
 * DatePickerField Component
 * Campo de selección de fecha con DateTimePicker nativo
 */

import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Calendar } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface DatePickerFieldProps {
  label?: string;
  required?: boolean;
  value?: string; // ISO date string
  onChange: (date: string) => void;
  placeholder?: string;
  minimumDate?: Date;
  maximumDate?: Date;
}

export function DatePickerField({
  label,
  required = false,
  value,
  onChange,
  placeholder = "Seleccionar fecha",
  minimumDate = new Date(),
  maximumDate,
}: DatePickerFieldProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(
    value ? new Date(value) : new Date(),
  );

  const handleDateChange = (_: any, selectedDate?: Date) => {
    setShowPicker(Platform.OS === "ios");
    if (selectedDate) {
      setTempDate(selectedDate);
      const formattedDate = selectedDate.toISOString().split("T")[0];
      onChange(formattedDate);
    }
  };

  const displayDate = value
    ? new Date(value).toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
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
        style={styles.inputWrapper}
      >
        <Calendar size={20} color={colors.light.text.tertiary} />
        <Text style={[styles.input, !value && styles.placeholder]}>
          {displayDate || placeholder}
        </Text>
      </Pressable>

      {showPicker && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleDateChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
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
  input: {
    flex: 1,
    ...typography.variants.body,
    color: colors.light.text.primary,
    marginLeft: spacing[3],
  },
  placeholder: {
    color: colors.light.text.tertiary,
  },
});
