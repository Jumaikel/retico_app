/**
 * ImagePickerService
 * Servicio para seleccionar y subir imágenes a Supabase Storage
 */

import * as ImagePicker from "expo-image-picker";
import { supabase } from "@/lib/supabase/client";

export interface PickedImage {
  uri: string;
  fileName: string;
  mimeType: string;
  fileSize?: number;
}

export interface UploadedImage {
  url: string;
  name: string;
  path: string;
}

export class ImagePickerService {
  private readonly BUCKET_NAME = "canchas";
  private readonly MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  /**
   * Solicitar permisos de galería
   */
  async requestGalleryPermissions(): Promise<boolean> {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === "granted";
  }

  /**
   * Solicitar permisos de cámara
   */
  async requestCameraPermissions(): Promise<boolean> {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    return status === "granted";
  }

  /**
   * Seleccionar imagen de la galería
   */
  async pickFromGallery(): Promise<PickedImage | null> {
    const hasPermission = await this.requestGalleryPermissions();
    if (!hasPermission) {
      throw new Error(
        "Se requieren permisos para acceder a la galería de fotos",
      );
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (result.canceled) {
      return null;
    }

    const asset = result.assets[0];
    return {
      uri: asset.uri,
      fileName: asset.fileName || `image_${Date.now()}.jpg`,
      mimeType: asset.mimeType || "image/jpeg",
      fileSize: asset.fileSize,
    };
  }

  /**
   * Tomar foto con la cámara
   */
  async takePhoto(): Promise<PickedImage | null> {
    const hasPermission = await this.requestCameraPermissions();
    if (!hasPermission) {
      throw new Error("Se requieren permisos para acceder a la cámara");
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (result.canceled) {
      return null;
    }

    const asset = result.assets[0];
    return {
      uri: asset.uri,
      fileName: asset.fileName || `photo_${Date.now()}.jpg`,
      mimeType: asset.mimeType || "image/jpeg",
      fileSize: asset.fileSize,
    };
  }

  /**
   * Convierte un URI local a ArrayBuffer para React Native
   */
  private async uriToArrayBuffer(uri: string): Promise<ArrayBuffer> {
    const response = await fetch(uri);
    const blob = await response.blob();

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result instanceof ArrayBuffer) {
          resolve(reader.result);
        } else {
          reject(new Error("Failed to convert blob to ArrayBuffer"));
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(blob);
    });
  }

  /**
   * Subir imagen temporal a Supabase Storage
   * @param image Imagen seleccionada
   * @param tempId ID temporal único
   * @param imageNumber Número de la imagen (1-6)
   */
  async uploadTempImage(
    image: PickedImage,
    tempId: string,
    imageNumber: number,
  ): Promise<UploadedImage> {
    try {
      console.log("📤 [IMAGE_PICKER] Iniciando upload temporal");
      console.log("📤 [IMAGE_PICKER] Temp ID:", tempId);
      console.log("📤 [IMAGE_PICKER] Número imagen:", imageNumber);

      // Validar tamaño del archivo
      if (image.fileSize && image.fileSize > this.MAX_FILE_SIZE) {
        throw new Error("La imagen es muy grande. Máximo 5MB");
      }

      // Convertir URI a ArrayBuffer
      const arrayBuffer = await this.uriToArrayBuffer(image.uri);

      // Path temporal
      const filePath = `temp/${tempId}_${imageNumber}.jpg`;
      const fileName = `${tempId}_${imageNumber}.jpg`;

      console.log("✅ [IMAGE_PICKER] Path temporal:", filePath);

      // Subir a Supabase Storage
      const { data, error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .upload(filePath, arrayBuffer, {
          upsert: true,
          contentType: "image/jpeg",
        });

      if (error) {
        console.error("❌ [IMAGE_PICKER] Upload error:", error);
        throw error;
      }

      // Obtener URL pública
      const {
        data: { publicUrl },
      } = supabase.storage.from(this.BUCKET_NAME).getPublicUrl(data.path);

      // Agregar timestamp para evitar cache
      const urlWithTimestamp = `${publicUrl}?t=${Date.now()}`;

      console.log("✅ [IMAGE_PICKER] Imagen temporal subida:", urlWithTimestamp);

      return {
        url: urlWithTimestamp,
        name: fileName,
        path: data.path,
      };
    } catch (error) {
      console.error("❌ [IMAGE_PICKER] Error en upload temporal:", error);
      throw error;
    }
  }

  /**
   * Subir imagen a Supabase Storage
   * @param image Imagen seleccionada
   * @param courtId ID de la cancha
   * @param imageNumber Número de la imagen (1-6)
   */
  async uploadImage(
    image: PickedImage,
    courtId: string,
    imageNumber: number,
  ): Promise<UploadedImage> {
    try {
      console.log("📤 [IMAGE_PICKER] Iniciando upload de imagen");
      console.log("📤 [IMAGE_PICKER] Court ID:", courtId);
      console.log("📤 [IMAGE_PICKER] Número imagen:", imageNumber);
      console.log("📤 [IMAGE_PICKER] URI:", image.uri);
      console.log("📤 [IMAGE_PICKER] Tamaño:", image.fileSize);

      // Validar courtId
      if (!courtId || courtId.trim() === "") {
        throw new Error("courtId no puede estar vacío");
      }

      // Validar número de imagen
      if (imageNumber < 1 || imageNumber > 6) {
        throw new Error("El número de imagen debe estar entre 1 y 6");
      }

      // Validar tamaño del archivo
      if (image.fileSize && image.fileSize > this.MAX_FILE_SIZE) {
        throw new Error("La imagen es muy grande. Máximo 5MB");
      }
      console.log("✅ [IMAGE_PICKER] Validaciones pasadas");

      // Generar path siguiendo el mismo patrón que avatars
      const filePath = `canchas/${courtId}/${courtId}_${imageNumber}.jpg`;
      const fileName = `${courtId}_${imageNumber}.jpg`;
      console.log("✅ [IMAGE_PICKER] Path completo:", filePath);

      // Convertir URI a ArrayBuffer (método que funciona en React Native)
      console.log("📥 [IMAGE_PICKER] Convirtiendo URI a ArrayBuffer...");
      const arrayBuffer = await this.uriToArrayBuffer(image.uri);
      console.log(
        "✅ [IMAGE_PICKER] ArrayBuffer creado, tamaño:",
        arrayBuffer.byteLength,
      );

      // Subir a Supabase Storage con las mismas opciones que funcionan para avatars
      console.log("⬆️ [IMAGE_PICKER] Iniciando upload a Supabase...");

      const { data, error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .upload(filePath, arrayBuffer, {
          upsert: true,
          contentType: "image/jpeg",
        });

      if (error) {
        console.error("❌ [IMAGE_PICKER] Upload error:", error);
        console.error("❌ [IMAGE_PICKER] Error message:", error.message);
        throw error;
      }

      console.log("✅ [IMAGE_PICKER] Upload exitoso:", data);

      // Obtener URL pública
      console.log("🔗 [IMAGE_PICKER] Obteniendo URL pública...");
      const {
        data: { publicUrl },
      } = supabase.storage.from(this.BUCKET_NAME).getPublicUrl(data.path);

      // Agregar timestamp para evitar cache
      const urlWithTimestamp = `${publicUrl}?t=${Date.now()}`;

      console.log("✅ [IMAGE_PICKER] URL pública obtenida:", urlWithTimestamp);

      return {
        url: urlWithTimestamp,
        name: fileName,
        path: data.path,
      };
    } catch (error) {
      console.error("❌ [IMAGE_PICKER] Error general:", error);
      throw error;
    }
  }

  /**
   * Eliminar imagen de Supabase Storage
   * @param path Path completo del archivo (ej: "courtId/courtId_1.jpg")
   */
  async deleteImage(path: string): Promise<void> {
    try {
      console.log("🗑️ [IMAGE_PICKER] Eliminando imagen:", path);

      const { error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .remove([path]);

      if (error) {
        console.error("❌ [IMAGE_PICKER] Delete error:", error);
        throw new Error("No se pudo eliminar la imagen");
      }

      console.log("✅ [IMAGE_PICKER] Imagen eliminada exitosamente");
    } catch (error) {
      console.error("❌ [IMAGE_PICKER] Error deleting image:", error);
      throw error;
    }
  }

  /**
   * Seleccionar múltiples imágenes de la galería
   */
  async pickMultipleFromGallery(maxImages: number = 6): Promise<PickedImage[]> {
    const hasPermission = await this.requestGalleryPermissions();
    if (!hasPermission) {
      throw new Error(
        "Se requieren permisos para acceder a la galería de fotos",
      );
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: maxImages,
      quality: 0.8,
    });

    if (result.canceled) {
      return [];
    }

    return result.assets.map((asset) => ({
      uri: asset.uri,
      fileName: asset.fileName || `image_${Date.now()}.jpg`,
      mimeType: asset.mimeType || "image/jpeg",
      fileSize: asset.fileSize,
    }));
  }
}

// Exportar instancia singleton
export const imagePickerService = new ImagePickerService();
