/**
 * ProfilePhoto Component
 * Componente compartido para foto de perfil (Admin y Player)
 *
 * Features:
 * - Avatar con foto o iniciales
 * - Botón de cámara para cambiar foto
 * - Progreso de carga visual
 * - Validación de tamaño
 * - Resize y compresión antes de subir
 */

import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Camera, Trash2 } from "lucide-react-native";
import { colors } from "@/styles/theme";
import {
  useProfilePhotoUpload,
  STATUS_MESSAGES,
  UploadStatus,
} from "./hooks/useProfilePhotoUpload";
import { styles } from "./ProfilePhoto.styles";

export type ProfilePhotoVariant = "admin" | "player";

export interface ProfilePhotoProps {
  /** URL del avatar actual */
  avatarUrl?: string | null;
  /** Nombre para generar iniciales */
  displayName?: string;
  /** Variante visual (admin: naranja, player: azul) */
  variant?: ProfilePhotoVariant;
  /** Si el usuario puede cambiar la foto (solo usuarios locales) */
  editable?: boolean;
  /** Callback cuando se actualiza la foto */
  onUpdated?: (newUrl: string | null) => void;
}

export function ProfilePhoto({
  avatarUrl,
  displayName = "Usuario",
  variant = "player",
  editable = true,
  onUpdated,
}: ProfilePhotoProps) {
  const [imageError, setImageError] = useState(false);
  const { status, progress, error, pickAndUpload, removePhoto, reset } =
    useProfilePhotoUpload();

  const isLoading = [
    "selecting",
    "validating",
    "processing",
    "uploading",
    "saving",
  ].includes(status);

  // Generar iniciales
  const initials = displayName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const showImage = avatarUrl && !imageError;
  const isAdmin = variant === "admin";

  const handlePressPhoto = () => {
    if (!editable || isLoading) return;

    if (avatarUrl) {
      Alert.alert("Foto de perfil", "¿Qué deseas hacer?", [
        {
          text: "Cambiar foto",
          onPress: handleChangePhoto,
        },
        {
          text: "Eliminar foto",
          style: "destructive",
          onPress: handleRemovePhoto,
        },
        {
          text: "Cancelar",
          style: "cancel",
        },
      ]);
    } else {
      handleChangePhoto();
    }
  };

  const handleChangePhoto = async () => {
    const success = await pickAndUpload();
    if (success) {
      // onUpdated se llamará cuando el store se actualice
      setTimeout(() => {
        reset();
      }, 2000);
    } else if (error) {
      Alert.alert("Error", error);
      setTimeout(reset, 2000);
    }
  };

  const handleRemovePhoto = async () => {
    const success = await removePhoto();
    if (success) {
      onUpdated?.(null);
      setTimeout(reset, 2000);
    } else if (error) {
      Alert.alert("Error", error);
      setTimeout(reset, 2000);
    }
  };

  const getStatusColor = (currentStatus: UploadStatus) => {
    switch (currentStatus) {
      case "success":
        return styles.statusMessageSuccess;
      case "error":
        return styles.statusMessageError;
      default:
        return {};
    }
  };

  return (
    <View style={styles.container}>
      {/* Avatar */}
      <Pressable
        style={styles.avatarWrapper}
        onPress={handlePressPhoto}
        disabled={!editable || isLoading}
      >
        {showImage ? (
          <Image
            source={{ uri: avatarUrl }}
            style={styles.avatarImage}
            onError={() => setImageError(true)}
          />
        ) : (
          <View
            style={[
              styles.avatarPlaceholder,
              isAdmin
                ? styles.avatarPlaceholderAdmin
                : styles.avatarPlaceholderPlayer,
            ]}
          >
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
        )}

        {/* Progress overlay */}
        {isLoading && (
          <View style={styles.progressOverlay}>
            <ActivityIndicator size="large" color="***REMOVED***ffffff" />
            <Text style={styles.progressText}>{progress}%</Text>
          </View>
        )}

        {/* Camera button */}
        {editable && !isLoading && (
          <View
            style={[styles.cameraButton, isAdmin && styles.cameraButtonAdmin]}
          >
            <Camera size={20} color="***REMOVED***ffffff" />
          </View>
        )}
      </Pressable>

      {/* Status message */}
      {status !== "idle" && (
        <Text style={[styles.statusMessage, getStatusColor(status)]}>
          {error || STATUS_MESSAGES[status]}
        </Text>
      )}

      {/* Action buttons (alternative, if needed) */}
      {editable && !isLoading && avatarUrl && (
        <View style={styles.actionsContainer}>
          <Pressable
            style={[styles.actionButton, styles.actionButtonPrimary]}
            onPress={handleChangePhoto}
          >
            <Camera size={16} color={colors.brand.primary} />
            <Text
              style={[styles.actionButtonText, styles.actionButtonTextPrimary]}
            >
              Cambiar
            </Text>
          </Pressable>
          <Pressable
            style={[styles.actionButton, styles.actionButtonDanger]}
            onPress={handleRemovePhoto}
          >
            <Trash2 size={16} color={colors.semantic.error.main} />
            <Text
              style={[styles.actionButtonText, styles.actionButtonTextDanger]}
            >
              Eliminar
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
