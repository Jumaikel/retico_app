/**
 * useProfilePhotoUpload Hook
 * Hook para manejar la selección, procesamiento y subida de foto de perfil
 * Con progreso de carga y validación de tamaño
 */

import { useState, useCallback } from "react";
import * as ImagePicker from "expo-image-picker";
import { uploadAvatar, getPublicAvatarUrl } from "@/lib/supabase/storage";
import { UsersRepositoryImpl } from "@/datasources/repositories/users.repository.impl";
import { useAuthStore } from "@/store/authStore";
import {
  prepareImage,
  validateImageSize,
  getImageSizeBytes,
  formatBytes,
  IMAGE_CONFIG,
} from "../utils/imagePrep";

const usersRepo = new UsersRepositoryImpl();

export type UploadStatus =
  | "idle"
  | "selecting"
  | "validating"
  | "processing"
  | "uploading"
  | "saving"
  | "success"
  | "error";

export interface UseProfilePhotoUploadResult {
  status: UploadStatus;
  progress: number; // 0-100
  error: string | null;
  pickAndUpload: () => Promise<boolean>;
  removePhoto: () => Promise<boolean>;
  reset: () => void;
}

const STATUS_MESSAGES: Record<UploadStatus, string> = {
  idle: "",
  selecting: "Seleccionando imagen...",
  validating: "Validando tamaño...",
  processing: "Procesando imagen...",
  uploading: "Subiendo foto...",
  saving: "Guardando cambios...",
  success: "¡Foto actualizada!",
  error: "Error al subir foto",
};

export function useProfilePhotoUpload(): UseProfilePhotoUploadResult {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const { user, setUser } = useAuthStore();

  const reset = useCallback(() => {
    setStatus("idle");
    setProgress(0);
    setError(null);
  }, []);

  const pickAndUpload = useCallback(async (): Promise<boolean> => {
    if (!user?.id || !user?.authUid) {
      setError("No hay usuario logueado");
      setStatus("error");
      return false;
    }

    try {
      reset();

      // 1. Solicitar permisos
      setStatus("selecting");
      setProgress(10);

      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        setError("Se requieren permisos para acceder a la galería");
        setStatus("error");
        return false;
      }

      // 2. Abrir selector de imagen
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1, // Máxima calidad, luego procesamos nosotros
      });

      if (result.canceled) {
        reset();
        return false;
      }

      const originalUri = result.assets[0].uri;
      setProgress(20);

      // 3. Validar tamaño original
      setStatus("validating");
      const originalSize = await getImageSizeBytes(originalUri);
      console.log(`📷 [UPLOAD] Tamaño original: ${formatBytes(originalSize)}`);

      if (originalSize > IMAGE_CONFIG.MAX_SIZE_BYTES) {
        console.log("📷 [UPLOAD] Imagen muy grande, se procesará");
      }
      setProgress(30);

      // 4. Procesar imagen (resize + compress)
      setStatus("processing");
      console.log("📷 [UPLOAD] Procesando imagen...");
      const processedImage = await prepareImage(originalUri);
      console.log(
        `📷 [UPLOAD] Imagen procesada: ${processedImage.width}x${processedImage.height}`,
      );
      setProgress(50);

      // 5. Validar tamaño procesado
      const processedSize = await getImageSizeBytes(processedImage.uri);
      console.log(
        `📷 [UPLOAD] Tamaño procesado: ${formatBytes(processedSize)}`,
      );

      const isValid = await validateImageSize(processedImage.uri);
      if (!isValid) {
        setError(
          `La imagen supera el límite de ${formatBytes(IMAGE_CONFIG.MAX_SIZE_BYTES)}`,
        );
        setStatus("error");
        return false;
      }
      setProgress(60);

      // 6. Subir a Storage
      setStatus("uploading");
      console.log("📤 [UPLOAD] Subiendo a storage...");
      const path = await uploadAvatar(user.authUid, processedImage.uri);
      setProgress(80);

      // 7. Obtener URL pública
      const publicUrl = getPublicAvatarUrl(path);
      console.log("🔗 [UPLOAD] URL pública:", publicUrl);

      // 8. Guardar en base de datos
      setStatus("saving");
      await usersRepo.update(user.id, { profilePicture: publicUrl });
      setProgress(90);

      // 9. Actualizar store local
      setUser({ ...user, profilePicture: publicUrl });
      setProgress(100);

      setStatus("success");
      console.log("✅ [UPLOAD] Foto de perfil actualizada exitosamente");
      return true;
    } catch (err: unknown) {
      console.error("❌ [UPLOAD] Error:", err);
      const message =
        err instanceof Error ? err.message : "Error al subir la imagen";
      setError(message);
      setStatus("error");
      return false;
    }
  }, [user, setUser, reset]);

  const removePhoto = useCallback(async (): Promise<boolean> => {
    if (!user?.id) {
      setError("No hay usuario logueado");
      setStatus("error");
      return false;
    }

    try {
      reset();
      setStatus("saving");
      setProgress(50);

      // Actualizar base de datos
      await usersRepo.update(user.id, { profilePicture: null });
      setProgress(80);

      // Actualizar store local
      setUser({ ...user, profilePicture: null });
      setProgress(100);

      setStatus("success");
      console.log("✅ [UPLOAD] Foto de perfil eliminada");
      return true;
    } catch (err: unknown) {
      console.error("❌ [UPLOAD] Error al eliminar:", err);
      const message =
        err instanceof Error ? err.message : "Error al eliminar la foto";
      setError(message);
      setStatus("error");
      return false;
    }
  }, [user, setUser, reset]);

  return {
    status,
    progress,
    error,
    pickAndUpload,
    removePhoto,
    reset,
  };
}

export { STATUS_MESSAGES };
