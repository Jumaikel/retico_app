/**
 * CourtUpsertScreen
 * Pantalla para crear o editar una cancha
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/Button";
import {
  CourtBasicInfoCard,
  CourtLocationCard,
  CourtContactCard,
  CourtImagesCard,
  CourtSettingsCard,
  CourtSchedulesCard,
} from "../components/CourtsFormComponents";
import { useCourtUpsertForm } from "../hooks/useCourtUpsertForm";
import { useSports } from "@/features/sports/hooks/useSports";
import type { Court } from "../types";
import type { CourtImage } from "../types/courtDetail";
import type { CourtSchedule } from "../types/courtSchedule";
import type { CourtUpsertPayload } from "../utils/courtMappers";
import { colors, spacing, typography } from "@/styles/theme";

interface CourtUpsertScreenProps {
  court?: Court;
  images?: CourtImage[];
  schedules?: CourtSchedule[];
  onSubmit: (payload: CourtUpsertPayload) => void;
  onCancel: () => void;
}

export function CourtUpsertScreen({
  court,
  images,
  schedules,
  onSubmit,
  onCancel,
}: CourtUpsertScreenProps) {
  const isEditing = Boolean(court?.id);

  const {
    state,
    errors,
    setField,
    pickImageFromGallery,
    takePhotoWithCamera,
    removeImage,
    addSchedule,
    updateSchedule,
    removeSchedule,
    buildPayload,
    canAddImages,
    uploadingImage,
  } = useCourtUpsertForm({ court, images, schedules });

  const { sports } = useSports();

  const handleSave = () => {
    const payload = buildPayload();
    if (payload) {
      onSubmit(payload);
    } else {
      Alert.alert(
        "Error de validación",
        "Por favor corrija los errores antes de continuar",
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {isEditing ? "Editar Cancha" : "Nueva Cancha"}
          </Text>
        </View>

        {/* Form Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <CourtBasicInfoCard
            state={state}
            errors={errors}
            sports={sports}
            onFieldChange={setField}
          />

          <CourtLocationCard
            state={state}
            errors={errors}
            onFieldChange={setField}
          />

          <CourtContactCard
            state={state}
            errors={errors}
            onFieldChange={setField}
          />

          <CourtImagesCard
            images={state.images}
            onAddImage={pickImageFromGallery}
            onTakePhoto={takePhotoWithCamera}
            onRemoveImage={removeImage}
            canAddImages={canAddImages}
            uploadingImage={uploadingImage}
          />

          <CourtSettingsCard state={state} onFieldChange={setField} />

          <CourtSchedulesCard
            schedules={state.schedules}
            errors={errors}
            onAddSchedule={addSchedule}
            onUpdateSchedule={updateSchedule}
            onRemoveSchedule={removeSchedule}
          />

          {/* Bottom spacing for buttons */}
          <View style={styles.bottomSpacing} />
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <View style={styles.cancelButton}>
            <Button onPress={onCancel} variant="outline">
              Cancelar
            </Button>
          </View>
          <View style={styles.saveButton}>
            <Button onPress={handleSave}>
              {isEditing ? "Guardar" : "Crear"}
            </Button>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    backgroundColor: colors.light.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.light.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing[8],
  },
  bottomSpacing: {
    height: spacing[4],
  },
  actionsContainer: {
    flexDirection: "row",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    backgroundColor: colors.light.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
    gap: spacing[3],
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 1,
  },
});
