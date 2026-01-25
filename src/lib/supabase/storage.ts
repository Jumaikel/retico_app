import { supabase } from "./client";

/**
 * Convierte un URI local a ArrayBuffer para React Native
 */
async function uriToArrayBuffer(uri: string): Promise<ArrayBuffer> {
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
 * Sube un avatar de usuario al bucket de storage
 * @param userId ID del usuario
 * @param fileUri URI del archivo local
 * @returns Path del archivo en storage
 */
export async function uploadAvatar(userId: string, fileUri: string) {
  try {
    console.log("📤 [STORAGE] Subiendo avatar para usuario:", userId);
    console.log("📤 [STORAGE] Tipo de userId:", typeof userId);
    console.log("📤 [STORAGE] userId es null/undefined?", userId == null);
    console.log("📤 [STORAGE] URI:", fileUri);

    // Validar que userId no esté vacío
    if (!userId || userId.trim() === "") {
      throw new Error("userId no puede estar vacío");
    }
    // Convertir URI a ArrayBuffer
    const arrayBuffer = await uriToArrayBuffer(fileUri);
    console.log(
      "✅ [STORAGE] ArrayBuffer creado, tamaño:",
      arrayBuffer.byteLength,
    );

    const path = `avatars/${userId}/avatar.jpg`;
    console.log("📤 [STORAGE] Path destino:", path);

    const { data, error } = await supabase.storage
      .from("avatars")
      .upload(path, arrayBuffer, {
        upsert: true,
        contentType: "image/jpeg",
      });

    if (error) {
      console.error("❌ [STORAGE] Error en upload:", error);

      // Mensajes de error más claros
      if (error.message?.includes("row-level security")) {
        throw new Error(
          "Error de permisos: El bucket 'avatars' necesita políticas RLS configuradas. Ver docs/SUPABASE_STORAGE_POLICIES.md",
        );
      }

      throw error;
    }

    console.log("✅ [STORAGE] Avatar subido exitosamente:", data);
    return path;
  } catch (error) {
    console.error("❌ [STORAGE] Error general:", error);
    throw error;
  }
}

/**
 * Obtiene la URL pública de un avatar
 * @param path Path del archivo en storage
 * @returns URL pública con cache-busting parameter
 */
export function getPublicAvatarUrl(path: string) {
  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  // Agregar timestamp para evitar cache
  const urlWithTimestamp = `${data.publicUrl}?t=${Date.now()}`;
  console.log("🔗 [STORAGE] URL pública generada:", urlWithTimestamp);
  return urlWithTimestamp;
}

/**
 * Elimina un avatar del bucket de storage
 * @param userId ID del usuario
 */
export async function deleteAvatar(userId: string) {
  try {
    console.log("🗑️ [STORAGE] Eliminando avatar para usuario:", userId);

    const path = `avatars/${userId}/avatar.jpg`;

    const { error } = await supabase.storage.from("avatars").remove([path]);

    if (error) {
      console.error("❌ [STORAGE] Error al eliminar avatar:", error);
      throw error;
    }

    console.log("✅ [STORAGE] Avatar eliminado exitosamente");
  } catch (error) {
    console.error("❌ [STORAGE] Error general eliminando avatar:", error);
    throw error;
  }
}

/**
 * Sube una imagen temporal al bucket de storage
 * @param fileUri URI del archivo local
 * @param tempId ID temporal único
 * @param imageNumber Número de la imagen
 * @returns Path del archivo en storage
 */
export async function uploadTempCourtImage(
  fileUri: string,
  tempId: string,
  imageNumber: number,
) {
  try {
    console.log("📤 [STORAGE] Subiendo imagen temporal:", tempId);
    console.log("📤 [STORAGE] Número de imagen:", imageNumber);

    // Convertir URI a ArrayBuffer
    const arrayBuffer = await uriToArrayBuffer(fileUri);
    console.log(
      "✅ [STORAGE] ArrayBuffer creado, tamaño:",
      arrayBuffer.byteLength,
    );

    const path = `canchas/temp/${tempId}_${imageNumber}.jpg`;
    console.log("📤 [STORAGE] Path temporal:", path);

    const { data, error } = await supabase.storage
      .from("canchas")
      .upload(path, arrayBuffer, {
        upsert: true,
        contentType: "image/jpeg",
      });

    if (error) {
      console.error("❌ [STORAGE] Error en upload temporal:", error);
      throw error;
    }

    console.log("✅ [STORAGE] Imagen temporal subida:", data);
    return path;
  } catch (error) {
    console.error("❌ [STORAGE] Error general imagen temporal:", error);
    throw error;
  }
}

/**
 * Sube una imagen de cancha al bucket de storage
 * @param courtId ID de la cancha
 * @param fileUri URI del archivo local
 * @param imageNumber Número de la imagen (1-6)
 * @returns Path del archivo en storage
 */
export async function uploadCourtImage(
  courtId: string,
  fileUri: string,
  imageNumber: number,
) {
  try {
    console.log("📤 [STORAGE] Subiendo imagen de cancha:", courtId);
    console.log("📤 [STORAGE] Número de imagen:", imageNumber);
    console.log("📤 [STORAGE] URI:", fileUri);

    // Validar que courtId no esté vacío
    if (!courtId || courtId.trim() === "") {
      throw new Error("courtId no puede estar vacío");
    }

    // Validar número de imagen
    if (imageNumber < 1 || imageNumber > 6) {
      throw new Error("imageNumber debe estar entre 1 y 6");
    }

    // Convertir URI a ArrayBuffer
    const arrayBuffer = await uriToArrayBuffer(fileUri);
    console.log(
      "✅ [STORAGE] ArrayBuffer creado, tamaño:",
      arrayBuffer.byteLength,
    );

    const path = `canchas/${courtId}/${courtId}_${imageNumber}.jpg`;
    console.log("📤 [STORAGE] Path destino:", path);

    const { data, error } = await supabase.storage
      .from("canchas")
      .upload(path, arrayBuffer, {
        upsert: true,
        contentType: "image/jpeg",
      });

    if (error) {
      console.error("❌ [STORAGE] Error en upload cancha:", error);
      throw error;
    }

    console.log("✅ [STORAGE] Imagen de cancha subida:", data);
    return path;
  } catch (error) {
    console.error("❌ [STORAGE] Error general cancha:", error);
    throw error;
  }
}

/**
 * Obtiene la URL pública de una imagen de cancha
 * @param path Path del archivo en storage
 * @returns URL pública con cache-busting parameter
 */
export function getPublicCourtImageUrl(path: string) {
  const { data } = supabase.storage.from("canchas").getPublicUrl(path);
  // Agregar timestamp para evitar cache
  const urlWithTimestamp = `${data.publicUrl}?t=${Date.now()}`;
  console.log("🔗 [STORAGE] URL pública de cancha generada:", urlWithTimestamp);
  return urlWithTimestamp;
}

/**
 * Elimina una imagen de cancha del bucket de storage
 * @param courtId ID de la cancha
 * @param imageNumber Número de la imagen (1-6)
 */
export async function deleteCourtImage(courtId: string, imageNumber: number) {
  try {
    console.log(
      "🗑️ [STORAGE] Eliminando imagen de cancha:",
      courtId,
      imageNumber,
    );

    const path = `canchas/${courtId}/${courtId}_${imageNumber}.jpg`;

    const { error } = await supabase.storage.from("canchas").remove([path]);

    if (error) {
      console.error("❌ [STORAGE] Error al eliminar imagen de cancha:", error);
      throw error;
    }

    console.log("✅ [STORAGE] Imagen de cancha eliminada exitosamente");
  } catch (error) {
    console.error("❌ [STORAGE] Error general eliminando imagen:", error);
    throw error;
  }
}

/**
 * Mueve una imagen de la carpeta temporal a su ubicación final
 * @param tempPath Path temporal (ej: "canchas/temp/temp123_1.jpg")
 * @param courtId ID de la cancha final
 * @param imageNumber Número de la imagen
 * @returns Nuevo path de la imagen
 */
export async function moveTempCourtImageToFinal(
  tempPath: string,
  courtId: string,
  imageNumber: number,
): Promise<string> {
  try {
    console.log("🔄 [STORAGE] Moviendo imagen temporal a ubicación final");
    console.log("🔄 [STORAGE] Path temporal:", tempPath);
    console.log("🔄 [STORAGE] Court ID:", courtId);

    // Obtener URL pública de la imagen temporal
    const { data: urlData } = supabase.storage
      .from("canchas")
      .getPublicUrl(tempPath);

    console.log("🔄 [STORAGE] URL temporal:", urlData.publicUrl);

    // Descargar usando fetch (compatible con React Native)
    const arrayBuffer = await uriToArrayBuffer(urlData.publicUrl);

    // Subir a la ubicación final
    const finalPath = `canchas/${courtId}/${courtId}_${imageNumber}.jpg`;
    console.log("📤 [STORAGE] Path final:", finalPath);

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("canchas")
      .upload(finalPath, arrayBuffer, {
        upsert: true,
        contentType: "image/jpeg",
      });

    if (uploadError) {
      console.error(
        "❌ [STORAGE] Error subiendo a ubicación final:",
        uploadError,
      );
      throw uploadError;
    }

    // Eliminar la imagen temporal
    const { error: deleteError } = await supabase.storage
      .from("canchas")
      .remove([tempPath]);

    if (deleteError) {
      console.warn(
        "⚠️ [STORAGE] Error eliminando imagen temporal:",
        deleteError,
      );
      // No fallar si no se puede eliminar el temporal
    }

    console.log("✅ [STORAGE] Imagen movida exitosamente");
    return finalPath;
  } catch (error) {
    console.error("❌ [STORAGE] Error moviendo imagen:", error);
    throw error;
  }
}

/**
 * Elimina todas las imágenes de una cancha del bucket de storage
 * @param courtId ID de la cancha
 */
export async function deleteAllCourtImages(courtId: string) {
  try {
    console.log(
      "🗑️ [STORAGE] Eliminando todas las imágenes de cancha:",
      courtId,
    );

    // Listar todos los archivos de la cancha
    const { data: files, error: listError } = await supabase.storage
      .from("canchas")
      .list(`canchas/${courtId}`);

    if (listError) {
      console.error("❌ [STORAGE] Error listando archivos:", listError);
      throw listError;
    }

    if (!files || files.length === 0) {
      console.log("ℹ️ [STORAGE] No hay imágenes para eliminar");
      return;
    }

    // Eliminar todos los archivos
    const paths = files.map((file: any) => `canchas/${courtId}/${file.name}`);
    const { error: deleteError } = await supabase.storage
      .from("canchas")
      .remove(paths);

    if (deleteError) {
      console.error("❌ [STORAGE] Error eliminando archivos:", deleteError);
      throw deleteError;
    }

    console.log("✅ [STORAGE] Todas las imágenes eliminadas exitosamente");
  } catch (error) {
    console.error("❌ [STORAGE] Error general eliminando imágenes:", error);
    throw error;
  }
}
