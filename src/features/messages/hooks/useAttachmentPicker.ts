/**
 * useAttachmentPicker Hook
 * Gestiona la selección de archivos e imágenes
 */

import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import type { Attachment } from "../types";

export function useAttachmentPicker() {
  const pickImageFromGallery = async (): Promise<Attachment | null> => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return null;

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });

    if (res.canceled || !res.assets?.length) return null;

    const asset = res.assets[0];
    return {
      type: "image",
      uri: asset.uri,
      name: asset.fileName ?? "image",
      size: asset.fileSize,
    };
  };

  const pickImageFromCamera = async (): Promise<Attachment | null> => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return null;

    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });

    if (res.canceled || !res.assets?.length) return null;

    const asset = res.assets[0];
    return {
      type: "image",
      uri: asset.uri,
      name: asset.fileName ?? "photo",
      size: asset.fileSize,
    };
  };

  const pickDocument = async (): Promise<Attachment | null> => {
    const res = await DocumentPicker.getDocumentAsync({});
    if (res.canceled || !res.assets?.length) return null;

    const asset = res.assets[0];
    return {
      type: "file",
      uri: asset.uri,
      name: asset.name,
      size: asset.size,
    };
  };

  return {
    pickImageFromGallery,
    pickImageFromCamera,
    pickDocument,
  };
}
