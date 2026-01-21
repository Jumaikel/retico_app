/**
 * Courts Form Components
 * Componentes para el formulario de creación/edición de canchas
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  ScrollView,
} from "react-native";
import {
  MapPin,
  Phone,
  ImagePlus,
  Settings as SettingsIcon,
  Calendar,
  X,
  Plus,
  Trash2,
} from "lucide-react-native";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { SectionTitle, FieldLabel, ToggleRow } from "./form/FormComponents";
import { SPORT_OPTIONS, DAYS } from "../constants/courtConstants";
import { colors, spacing, typography } from "@/styles/theme";
import type { FormState, FormErrors } from "../hooks/useCourtUpsertForm";

/**
 * CourtBasicInfoCard
 * Información básica de la cancha (nombre, descripción, deporte, precio)
 */
interface CourtBasicInfoCardProps {
  state: FormState;
  errors: FormErrors;
  onFieldChange: (field: keyof FormState, value: any) => void;
}

export function CourtBasicInfoCard({
  state,
  errors,
  onFieldChange,
}: CourtBasicInfoCardProps) {
  return (
    <Card style={styles.card}>
      <SectionTitle title="Información Básica" />

      <View style={styles.fieldContainer}>
        <FieldLabel label="Nombre" required error={errors.name} />
        <Input
          value={state.name}
          onChangeText={(v) => onFieldChange("name", v)}
          placeholder="Ej: Cancha La Sabana"
        />
      </View>

      <View style={styles.fieldContainer}>
        <FieldLabel label="Descripción" />
        <Input
          value={state.description}
          onChangeText={(v) => onFieldChange("description", v)}
          placeholder="Descripción de la cancha"
          multiline
          numberOfLines={3}
          style={styles.textArea}
        />
      </View>

      <View style={styles.fieldContainer}>
        <FieldLabel label="Deporte" required error={errors.sportId} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sportChipsContainer}
        >
          {SPORT_OPTIONS.map((sport) => {
            const isSelected = state.sportId === sport.id;
            return (
              <Pressable
                key={sport.id}
                style={[
                  styles.sportChip,
                  isSelected && styles.sportChipSelected,
                ]}
                onPress={() => onFieldChange("sportId", sport.id)}
              >
                <Text
                  style={[
                    styles.sportChipText,
                    isSelected && styles.sportChipTextSelected,
                  ]}
                >
                  {sport.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.fieldContainer}>
        <FieldLabel
          label="Precio por hora"
          required
          error={errors.pricePerHour}
        />
        <View style={styles.priceInputContainer}>
          <Text style={styles.pricePrefix}>₡</Text>
          <Input
            value={state.pricePerHour}
            onChangeText={(v) => onFieldChange("pricePerHour", v)}
            placeholder="15000"
            keyboardType="numeric"
            style={styles.priceInput}
          />
        </View>
      </View>
    </Card>
  );
}

/**
 * CourtLocationCard
 * Información de ubicación (dirección, latitud, longitud)
 */
interface CourtLocationCardProps {
  state: FormState;
  errors: FormErrors;
  onFieldChange: (field: keyof FormState, value: any) => void;
}

export function CourtLocationCard({
  state,
  errors,
  onFieldChange,
}: CourtLocationCardProps) {
  return (
    <Card style={styles.card}>
      <SectionTitle icon={MapPin} title="Ubicación" />

      <View style={styles.fieldContainer}>
        <FieldLabel label="Dirección" required error={errors.address} />
        <Input
          value={state.address}
          onChangeText={(v) => onFieldChange("address", v)}
          placeholder="Dirección completa de la cancha"
          multiline
          numberOfLines={2}
        />
      </View>

      <View style={styles.mapPlaceholder}>
        <MapPin size={32} color={colors.light.text.tertiary} />
        <Text style={styles.mapPlaceholderText}>
          Vista del mapa (próximamente)
        </Text>
      </View>

      <View style={styles.coordsRow}>
        <View style={styles.coordField}>
          <FieldLabel label="Latitud" error={errors.latitude} />
          <Input
            value={state.latitude}
            onChangeText={(v) => onFieldChange("latitude", v)}
            placeholder="9.9333"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.coordField}>
          <FieldLabel label="Longitud" error={errors.longitude} />
          <Input
            value={state.longitude}
            onChangeText={(v) => onFieldChange("longitude", v)}
            placeholder="-84.0833"
            keyboardType="numeric"
          />
        </View>
      </View>
    </Card>
  );
}

/**
 * CourtContactCard
 * Información de contacto (teléfono)
 */
interface CourtContactCardProps {
  state: FormState;
  errors: FormErrors;
  onFieldChange: (field: keyof FormState, value: any) => void;
}

export function CourtContactCard({
  state,
  errors,
  onFieldChange,
}: CourtContactCardProps) {
  return (
    <Card style={styles.card}>
      <SectionTitle icon={Phone} title="Contacto" />

      <View style={styles.fieldContainer}>
        <FieldLabel label="Teléfono" required error={errors.phone} />
        <View style={styles.phoneRow}>
          <Input
            value={state.countryCode}
            onChangeText={(v) => onFieldChange("countryCode", v)}
            placeholder="+506"
            style={styles.countryCodeInput}
          />
          <Input
            value={state.phone}
            onChangeText={(v) => onFieldChange("phone", v)}
            placeholder="8888-8888"
            keyboardType="phone-pad"
            style={styles.phoneInput}
          />
        </View>
      </View>
    </Card>
  );
}

/**
 * CourtImagesCard
 * Gestión de imágenes de la cancha
 */
interface CourtImagesCardProps {
  images: { uri: string; id?: string }[];
  onAddImage: () => void;
  onRemoveImage: (index: number) => void;
  canAddImages: boolean;
}

export function CourtImagesCard({
  images,
  onAddImage,
  onRemoveImage,
  canAddImages,
}: CourtImagesCardProps) {
  return (
    <Card style={styles.card}>
      <SectionTitle icon={ImagePlus} title="Imágenes" />

      <Text style={styles.imagesHelperText}>
        Máximo 6 imágenes. La primera será la imagen principal.
      </Text>

      <View style={styles.imagesGrid}>
        {images.map((img, index) => (
          <View key={index} style={styles.imageWrapper}>
            <Image source={{ uri: img.uri }} style={styles.imagePreview} />
            <Pressable
              style={styles.removeImageButton}
              onPress={() => onRemoveImage(index)}
            >
              <X size={16} color={colors.light.background.primary} />
            </Pressable>
          </View>
        ))}

        {canAddImages && (
          <Pressable style={styles.addImageButton} onPress={onAddImage}>
            <Plus size={24} color={colors.brand.primary} />
            <Text style={styles.addImageText}>Agregar</Text>
          </Pressable>
        )}
      </View>
    </Card>
  );
}

/**
 * CourtSettingsCard
 * Configuración de la cancha (activo, visible, bloqueo de reservaciones)
 */
interface CourtSettingsCardProps {
  state: FormState;
  onFieldChange: (field: keyof FormState, value: any) => void;
}

export function CourtSettingsCard({
  state,
  onFieldChange,
}: CourtSettingsCardProps) {
  return (
    <Card style={styles.card}>
      <SectionTitle icon={SettingsIcon} title="Configuración" />

      <ToggleRow
        title="Cancha activa"
        description="La cancha está disponible para reservar"
        value={state.active}
        onValueChange={(v) => onFieldChange("active", v)}
      />

      <View style={styles.divider} />

      <ToggleRow
        title="Visible en el mapa"
        description="Los usuarios pueden ver la cancha en el mapa"
        value={state.visibleOnMap}
        onValueChange={(v) => onFieldChange("visibleOnMap", v)}
      />

      <View style={styles.divider} />

      <ToggleRow
        title="Bloquear reservaciones"
        description="Impide que se hagan nuevas reservaciones"
        value={state.blockReservations}
        onValueChange={(v) => onFieldChange("blockReservations", v)}
      />
    </Card>
  );
}

/**
 * CourtSchedulesCard
 * Gestión de horarios de la cancha
 */
interface CourtSchedulesCardProps {
  schedules: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    active: boolean;
  }[];
  errors: FormErrors;
  onAddSchedule: () => void;
  onUpdateSchedule: (
    index: number,
    field: "dayOfWeek" | "startTime" | "endTime",
    value: any,
  ) => void;
  onRemoveSchedule: (index: number) => void;
}

export function CourtSchedulesCard({
  schedules,
  errors,
  onAddSchedule,
  onUpdateSchedule,
  onRemoveSchedule,
}: CourtSchedulesCardProps) {
  return (
    <Card style={styles.card}>
      <SectionTitle icon={Calendar} title="Horarios" />

      {schedules.map((schedule, index) => {
        const scheduleError = errors.schedules?.[index];
        return (
          <View key={index} style={styles.scheduleItem}>
            <View style={styles.scheduleHeader}>
              <Text style={styles.scheduleTitle}>Horario {index + 1}</Text>
              <Pressable onPress={() => onRemoveSchedule(index)}>
                <Trash2 size={20} color={colors.semantic.error.main} />
              </Pressable>
            </View>

            <View style={styles.fieldContainer}>
              <FieldLabel label="Día de la semana" />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.daysChipsContainer}
              >
                {DAYS.map((day) => {
                  const isSelected = schedule.dayOfWeek === day.value;
                  return (
                    <Pressable
                      key={day.value}
                      style={[
                        styles.dayChip,
                        isSelected && styles.dayChipSelected,
                      ]}
                      onPress={() =>
                        onUpdateSchedule(index, "dayOfWeek", day.value)
                      }
                    >
                      <Text
                        style={[
                          styles.dayChipText,
                          isSelected && styles.dayChipTextSelected,
                        ]}
                      >
                        {day.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.timeRow}>
              <View style={styles.timeField}>
                <FieldLabel
                  label="Hora inicio"
                  error={scheduleError?.startTime}
                />
                <Input
                  value={schedule.startTime}
                  onChangeText={(v) => onUpdateSchedule(index, "startTime", v)}
                  placeholder="08:00:00"
                />
              </View>
              <View style={styles.timeField}>
                <FieldLabel label="Hora fin" error={scheduleError?.endTime} />
                <Input
                  value={schedule.endTime}
                  onChangeText={(v) => onUpdateSchedule(index, "endTime", v)}
                  placeholder="20:00:00"
                />
              </View>
            </View>

            {index < schedules.length - 1 && <View style={styles.divider} />}
          </View>
        );
      })}

      <Pressable style={styles.addScheduleButton} onPress={onAddSchedule}>
        <Plus size={20} color={colors.brand.primary} />
        <Text style={styles.addScheduleText}>Agregar horario</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing[4],
  },
  fieldContainer: {
    marginBottom: spacing[4],
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  sportChipsContainer: {
    flexDirection: "row",
    gap: spacing[2],
  },
  sportChip: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.light.border.medium,
    backgroundColor: colors.light.background.primary,
  },
  sportChipSelected: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  sportChipText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.light.text.secondary,
  },
  sportChipTextSelected: {
    color: colors.light.background.primary,
  },
  priceInputContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  pricePrefix: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.light.text.primary,
    marginRight: spacing[2],
  },
  priceInput: {
    flex: 1,
  },
  mapPlaceholder: {
    height: 160,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.light.border.light,
    borderStyle: "dashed",
    backgroundColor: colors.light.background.secondary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[4],
  },
  mapPlaceholderText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.tertiary,
    marginTop: spacing[2],
  },
  coordsRow: {
    flexDirection: "row",
    gap: spacing[3],
  },
  coordField: {
    flex: 1,
  },
  phoneRow: {
    flexDirection: "row",
    gap: spacing[3],
  },
  countryCodeInput: {
    width: 112,
  },
  phoneInput: {
    flex: 1,
  },
  imagesHelperText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    marginBottom: spacing[3],
  },
  imagesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
  },
  imageWrapper: {
    width: "30%",
    aspectRatio: 1,
    position: "relative",
  },
  imagePreview: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
  },
  removeImageButton: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.semantic.error.main,
    alignItems: "center",
    justifyContent: "center",
  },
  addImageButton: {
    width: "30%",
    aspectRatio: 1,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.light.border.light,
    borderStyle: "dashed",
    backgroundColor: colors.light.background.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  addImageText: {
    fontSize: typography.fontSize.xs,
    color: colors.brand.primary,
    marginTop: spacing[1],
  },
  divider: {
    height: 1,
    backgroundColor: colors.light.border.light,
    marginVertical: spacing[2],
  },
  scheduleItem: {
    marginBottom: spacing[4],
  },
  scheduleHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing[3],
  },
  scheduleTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.light.text.primary,
  },
  daysChipsContainer: {
    flexDirection: "row",
    gap: spacing[2],
  },
  dayChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.light.border.medium,
    backgroundColor: colors.light.background.primary,
    minWidth: 48,
    alignItems: "center",
  },
  dayChipSelected: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  dayChipText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.light.text.secondary,
  },
  dayChipTextSelected: {
    color: colors.light.background.primary,
  },
  timeRow: {
    flexDirection: "row",
    gap: spacing[3],
  },
  timeField: {
    flex: 1,
  },
  addScheduleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[3],
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.light.border.light,
    borderStyle: "dashed",
    backgroundColor: colors.light.background.secondary,
    gap: spacing[2],
  },
  addScheduleText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.brand.primary,
  },
});
