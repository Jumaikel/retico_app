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
    console.log("📤 [STORAGE] URI:", fileUri);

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
 */
export async function uploadCourtImage(courtId: string, fileUri: string) {
  try {
    console.log("📤 [STORAGE] Subiendo imagen de cancha:", courtId);

    const arrayBuffer = await uriToArrayBuffer(fileUri);

    const filename = `${Date.now()}.jpg`;
    const path = `${courtId}/${filename}`;

    const { data, error } = await supabase.storage
      .from("canchas")
      .upload(path, arrayBuffer, {
        upsert: false,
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
