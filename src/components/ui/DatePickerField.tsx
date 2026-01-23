/**
 * DatePickerField Component
 * Campo de selección de fecha con DateTimePicker nativo
 * - Modal en iOS y Android para consistencia
 * - Cierra automáticamente al seleccionar o cancelar
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
  Modal,
} from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { Calendar, X } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface DatePickerFieldProps {
  label?: string;
  required?: boolean;
  value?: string; // ISO date string YYYY-MM-DD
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
    value ? new Date(value + "T00:00:00") : new Date(),
  );

  const handleDateChange = useCallback(
    (event: DateTimePickerEvent, selectedDate?: Date) => {
      // En Android, siempre cerrar el picker
      if (Platform.OS === "android") {
        setShowPicker(false);
      }

      // Manejar según el tipo de evento
      if (event.type === "set" && selectedDate) {
        setTempDate(selectedDate);
        const formattedDate = selectedDate.toISOString().split("T")[0];
        onChange(formattedDate);
        // En iOS, cerrar después de seleccionar
        if (Platform.OS === "ios") {
          setShowPicker(false);
        }
      } else if (event.type === "dismissed") {
        // Usuario canceló - cerrar sin cambios
        setShowPicker(false);
      }
    },
    [onChange],
  );

  const handleConfirmIOS = useCallback(() => {
    const formattedDate = tempDate.toISOString().split("T")[0];
    onChange(formattedDate);
    setShowPicker(false);
  }, [tempDate, onChange]);

  const handleCancelIOS = useCallback(() => {
    // Restaurar a la fecha original si existe
    if (value) {
      setTempDate(new Date(value + "T00:00:00"));
    }
    setShowPicker(false);
  }, [value]);

  const displayDate = value
    ? new Date(value + "T00:00:00").toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "";

  const openPicker = useCallback(() => {
    // Sincronizar tempDate con value actual
    if (value) {
      setTempDate(new Date(value + "T00:00:00"));
    } else {
      setTempDate(new Date());
    }
    setShowPicker(true);
  }, [value]);

  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}

      <Pressable onPress={openPicker} style={styles.inputWrapper}>
        <Calendar size={20} color={colors.light.text.tertiary} />
        <Text style={[styles.input, !value && styles.placeholder]}>
          {displayDate || placeholder}
        </Text>
      </Pressable>

      {/* iOS: Modal con botones Cancelar/Confirmar */}
      {Platform.OS === "ios" && showPicker && (
        <Modal
          transparent
          animationType="slide"
          visible={showPicker}
          onRequestClose={handleCancelIOS}
        >
          <Pressable style={styles.modalOverlay} onPress={handleCancelIOS}>
            <Pressable
              style={styles.modalContent}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalHeader}>
                <Pressable onPress={handleCancelIOS} style={styles.modalButton}>
                  <Text style={styles.cancelText}>Cancelar</Text>
                </Pressable>
                <Text style={styles.modalTitle}>Seleccionar Fecha</Text>
                <Pressable
                  onPress={handleConfirmIOS}
                  style={styles.modalButton}
                >
                  <Text style={styles.confirmText}>Confirmar</Text>
                </Pressable>
              </View>
              <DateTimePicker
                value={tempDate}
                mode="date"
                display="spinner"
                onChange={(event, date) => {
                  if (date) setTempDate(date);
                }}
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                locale="es-ES"
                style={styles.iosPicker}
              />
            </Pressable>
          </Pressable>
        </Modal>
      )}

      {/* Android: Picker nativo (se cierra automáticamente) */}
      {Platform.OS === "android" && showPicker && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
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
  // iOS Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colors.light.background.primary,
    borderTopLeftRadius: spacing.radius.xl,
    borderTopRightRadius: spacing.radius.xl,
    paddingBottom: spacing[8],
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  modalTitle: {
    ...typography.variants.h4,
    color: colors.light.text.primary,
  },
  modalButton: {
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
  },
  cancelText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  confirmText: {
    ...typography.variants.body,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  iosPicker: {
    height: 200,
  },
});
