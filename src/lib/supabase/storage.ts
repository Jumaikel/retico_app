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
 * @returns URL pública
 */
export function getPublicAvatarUrl(path: string) {
  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  console.log("🔗 [STORAGE] URL pública generada:", data.publicUrl);
  return data.publicUrl;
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
 * @returns URL pública
 */
export function getPublicCourtImageUrl(path: string) {
  const { data } = supabase.storage.from("canchas").getPublicUrl(path);
  console.log("🔗 [STORAGE] URL pública de cancha generada:", data.publicUrl);
  return data.publicUrl;
}
