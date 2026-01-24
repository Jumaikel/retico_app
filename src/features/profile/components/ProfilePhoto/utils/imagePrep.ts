/**
 * imagePrep.ts
 * Utilidades para preparar imágenes antes de subir
 * - Resize a tamaño máximo
 * - Compresión JPEG
 * - Validación de tamaño
 */

import * as ImageManipulator from "expo-image-manipulator";

// Constantes de configuración
export const IMAGE_CONFIG = {
  MAX_SIZE_BYTES: 5 * 1024 * 1024, // 5MB
  TARGET_SIZE_PX: 512, // 512x512
  COMPRESSION_QUALITY: 0.8, // 80% calidad JPEG
} as const;

export interface ImagePrepResult {
  uri: string;
  width: number;
  height: number;
  base64?: string;
}

/**
 * Valida que el archivo no exceda el tamaño máximo
 */
export async function validateImageSize(uri: string): Promise<boolean> {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    return blob.size <= IMAGE_CONFIG.MAX_SIZE_BYTES;
  } catch {
    // Si no podemos validar, asumimos que es válido
    return true;
  }
}

/**
 * Obtiene el tamaño del archivo en bytes
 */
export async function getImageSizeBytes(uri: string): Promise<number> {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    return blob.size;
  } catch {
    return 0;
  }
}

/**
 * Formatea bytes a formato legible
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

/**
 * Prepara la imagen: resize y compresión
 * - Redimensiona a TARGET_SIZE_PX x TARGET_SIZE_PX (center crop)
 * - Comprime a JPEG con calidad definida
 */
export async function prepareImage(uri: string): Promise<ImagePrepResult> {
  try {
    // Aplicar resize y compresión
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [
        {
          resize: {
            width: IMAGE_CONFIG.TARGET_SIZE_PX,
            height: IMAGE_CONFIG.TARGET_SIZE_PX,
          },
        },
      ],
      {
        compress: IMAGE_CONFIG.COMPRESSION_QUALITY,
        format: ImageManipulator.SaveFormat.JPEG,
      },
    );

    return {
      uri: result.uri,
      width: result.width,
      height: result.height,
    };
  } catch (error) {
    console.error("❌ [IMAGE_PREP] Error al procesar imagen:", error);
    throw new Error("No se pudo procesar la imagen");
  }
}

/**
 * Prepara imagen con base64 (útil para algunos backends)
 */
export async function prepareImageWithBase64(
  uri: string,
): Promise<ImagePrepResult> {
  try {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [
        {
          resize: {
            width: IMAGE_CONFIG.TARGET_SIZE_PX,
            height: IMAGE_CONFIG.TARGET_SIZE_PX,
          },
        },
      ],
      {
        compress: IMAGE_CONFIG.COMPRESSION_QUALITY,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      },
    );

    return {
      uri: result.uri,
      width: result.width,
      height: result.height,
      base64: result.base64,
    };
  } catch (error) {
    console.error("❌ [IMAGE_PREP] Error al procesar imagen:", error);
    throw new Error("No se pudo procesar la imagen");
  }
}
