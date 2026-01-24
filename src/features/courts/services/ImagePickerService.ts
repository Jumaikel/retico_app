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
}

export class ImagePickerService {
  private readonly BUCKET_NAME = "court-images";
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
   * Subir imagen a Supabase Storage
   */
  async uploadImage(image: PickedImage): Promise<UploadedImage> {
    try {
      // Validar tamaño del archivo
      if (image.fileSize && image.fileSize > this.MAX_FILE_SIZE) {
        throw new Error("La imagen es muy grande. Máximo 5MB");
      }

      // Generar nombre único para el archivo
      const fileExt = image.fileName.split(".").pop() || "jpg";
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `courts/${fileName}`;

      // Convertir URI a blob para upload
      const response = await fetch(image.uri);
      const blob = await response.blob();

      // Subir a Supabase Storage
      const { data, error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .upload(filePath, blob, {
          contentType: image.mimeType,
          upsert: false,
        });

      if (error) {
        console.error("Upload error:", error);
        throw new Error("No se pudo subir la imagen");
      }

      // Obtener URL pública
      const {
        data: { publicUrl },
      } = supabase.storage.from(this.BUCKET_NAME).getPublicUrl(data.path);

      return {
        url: publicUrl,
        name: fileName,
      };
    } catch (error) {
      console.error("Error uploading image:", error);
      throw error;
    }
  }

  /**
   * Eliminar imagen de Supabase Storage
   */
  async deleteImage(fileName: string): Promise<void> {
    try {
      const filePath = `courts/${fileName}`;
      const { error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .remove([filePath]);

      if (error) {
        console.error("Delete error:", error);
        throw new Error("No se pudo eliminar la imagen");
      }
    } catch (error) {
      console.error("Error deleting image:", error);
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
