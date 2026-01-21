import { supabase } from "./client";

export async function uploadAvatar(userId: string, fileUri: string) {
  const res = await fetch(fileUri);
  const blob = await res.blob();

  const path = `${userId}/avatar.jpg`;

  const { error } = await supabase.storage.from("avatars").upload(path, blob, {
    upsert: true,
    contentType: "image/jpeg",
  });

  if (error) throw error;
  return path;
}

export function getPublicAvatarUrl(path: string) {
  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadCourtImage(courtId: string, fileUri: string) {
  const res = await fetch(fileUri);
  const blob = await res.blob();

  const filename = `${Date.now()}.jpg`;
  const path = `${courtId}/${filename}`;

  const { error } = await supabase.storage.from("canchas").upload(path, blob, {
    upsert: false,
    contentType: "image/jpeg",
  });

  if (error) throw error;
  return path;
}
