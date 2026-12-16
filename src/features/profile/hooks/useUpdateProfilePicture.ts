/**
 * Hook para actualizar la foto de perfil
 */

import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import {
  uploadAvatar,
  getPublicAvatarUrl,
  deleteAvatar,
} from "@/lib/supabase/storage";
import { UsersRepositoryImpl } from "@/datasources/repositories/users.repository.impl";
import { useAuthStore } from "@/store/authStore";

const usersRepo = new UsersRepositoryImpl();

export function useUpdateProfilePicture() {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, setUser } = useAuthStore();

  const pickAndUploadImage = async () => {
    if (!user?.id || !user.authUid) {
      setError("No hay usuario logueado");
      return false;
    }

    try {
      setError(null);

      // Solicitar permisos
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        setError("Se requieren permisos para acceder a la galería");
        return false;
      }

      // Abrir selector de imagen
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      // Si se cancela la selección, no hacer nada
      if (result.canceled) {
        console.log("📷 [PROFILE] Selección de imagen cancelada");
        return false;
      }

      setIsUploading(true);
      console.log("📤 [PROFILE] Subiendo nueva foto de perfil...");

      // Subir imagen a storage usando el authUid, que es el que validan las políticas
      const path = await uploadAvatar(user.authUid, result.assets[0].uri);

      // Obtener URL pública
      const publicUrl = getPublicAvatarUrl(path);

      // Actualizar base de datos
      await usersRepo.update(user.id, { profilePicture: publicUrl });

      // Actualizar store local
      setUser({ ...user, profilePicture: publicUrl });

      console.log("✅ [PROFILE] Foto de perfil actualizada");
      return true;
    } catch (err: any) {
      console.error("❌ [PROFILE] Error al subir imagen:", err);
      setError(err.message || "Error al subir la imagen");
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  const removeProfilePicture = async () => {
    if (!user?.id) {
      setError("No hay usuario logueado");
      return false;
    }

    try {
      setError(null);
      setIsUploading(true);
      console.log("🗑️ [PROFILE] Eliminando foto de perfil...");

      // Eliminar del storage
      try {
        if (user.authUid) await deleteAvatar(user.authUid);
      } catch (storageError) {
        console.warn(
          "⚠️ [PROFILE] Error al eliminar del storage (puede que no exista):",
          storageError,
        );
        // Continuar aunque falle el storage
      }

      // Actualizar base de datos (poner null)
      await usersRepo.update(user.id, { profilePicture: null });

      // Actualizar store local
      setUser({ ...user, profilePicture: null });

      console.log("✅ [PROFILE] Foto de perfil eliminada");
      return true;
    } catch (err: any) {
      console.error("❌ [PROFILE] Error al eliminar foto:", err);
      setError(err.message || "Error al eliminar la foto");
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    pickAndUploadImage,
    removeProfilePicture,
    isUploading,
    error,
  };
}
