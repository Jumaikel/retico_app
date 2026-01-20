***REMOVED*** 06 - Gestión de Imágenes y Storage

**ReTico App - Supabase Storage**  
**Última actualización:** 20 de enero de 2026

---

***REMOVED******REMOVED*** 📖 Descripción General

Sistema de gestión de imágenes usando **Supabase Storage** con políticas RLS (Row Level Security) para control de acceso.

---

***REMOVED******REMOVED*** 🗂️ Estructura de Buckets

***REMOVED******REMOVED******REMOVED*** court-images

Almacena imágenes de canchas deportivas.

**Path:** `{courtId}/{tipo}-{timestamp}-{random}.{ext}`

**Ejemplo:**
```
court-images/
├── 123/
│   ├── logo-1705612800-abc123.jpg
│   ├── cover-1705612900-def456.jpg
│   ├── gallery-1705613000-ghi789.jpg
│   └── gallery-1705613100-jkl012.jpg
```

***REMOVED******REMOVED******REMOVED*** user-images

Almacena fotos de perfil de usuarios.

**Path:** `{userId}/profile-{timestamp}.{ext}`

**Ejemplo:**
```
user-images/
├── usr-1/
│   └── profile-1705612800.jpg
└── usr-2/
    └── profile-1705615000.jpg
```

---

***REMOVED******REMOVED*** 🔐 Políticas RLS de Storage

***REMOVED******REMOVED******REMOVED*** court-images - INSERT

```sql
-- Solo el propietario de la cancha puede subir imágenes
bucket_id = 'court-images'
AND (storage.foldername(name))[1] IN (
    SELECT cnc_id::text 
    FROM canchas 
    WHERE cnc_administrador = auth.uid()
)
```

***REMOVED******REMOVED******REMOVED*** court-images - SELECT (Public)

```sql
-- Cualquiera puede ver imágenes de canchas activas
bucket_id = 'court-images'
```

***REMOVED******REMOVED******REMOVED*** court-images - DELETE

```sql
-- Solo el propietario puede eliminar
bucket_id = 'court-images'
AND (storage.foldername(name))[1] IN (
    SELECT cnc_id::text 
    FROM canchas 
    WHERE cnc_administrador = auth.uid()
)
```

---

***REMOVED******REMOVED*** 📦 Servicios de Imágenes

***REMOVED******REMOVED******REMOVED*** Upload de Imagen

```typescript
// src/services/storage.service.ts
import { supabase } from '@/lib/supabase/client';
import * as FileSystem from 'expo-file-system';

export async function uploadCourtImage(
  courtId: number,
  uri: string,
  type: 'logo' | 'cover' | 'gallery'
): Promise<string> {
  try {
    // 1. Generar nombre único
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(7);
    const ext = uri.split('.').pop();
    const fileName = `${type}-${timestamp}-${random}.${ext}`;
    const path = `${courtId}/${fileName}`;
    
    // 2. Convertir a blob (web) o leer como base64 (mobile)
    let fileData: Blob | ArrayBuffer;
    
    if (uri.startsWith('blob:') || uri.startsWith('data:')) {
      // Web
      const response = await fetch(uri);
      fileData = await response.blob();
    } else {
      // Mobile
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const byteCharacters = atob(base64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      fileData = new Uint8Array(byteNumbers);
    }
    
    // 3. Upload a Supabase Storage
    const { data, error } = await supabase.storage
      .from('court-images')
      .upload(path, fileData, {
        contentType: `image/${ext}`,
        upsert: false,
      });
    
    if (error) throw error;
    
    return data.path;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
}
```

***REMOVED******REMOVED******REMOVED*** Obtener URL Pública

```typescript
export function getPublicUrl(bucket: string, path: string): string {
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);
  
  return data.publicUrl;
}
```

***REMOVED******REMOVED******REMOVED*** Eliminar Imagen

```typescript
export async function deleteCourtImage(path: string): Promise<void> {
  const { error } = await supabase.storage
    .from('court-images')
    .remove([path]);
  
  if (error) throw error;
}
```

---

***REMOVED******REMOVED*** 🏗️ Integración con Tabla de Imágenes

***REMOVED******REMOVED******REMOVED*** Crear Cancha con Imágenes

```typescript
// src/features/courts/services/createCourt.service.ts
import { uploadCourtImage } from '@/services/storage.service';
import { supabase } from '@/lib/supabase/client';

export async function createCourtWithImages(data: {
  court: Partial<Court>;
  images: {
    logo?: string;
    cover?: string;
    gallery: string[];
  };
}) {
  try {
    // 1. Crear cancha
    const { data: court, error: courtError } = await supabase
      .from('canchas')
      .insert(data.court)
      .select()
      .single();
    
    if (courtError) throw courtError;
    
    // 2. Subir imágenes
    const imageUploads: Promise<void>[] = [];
    
    // Logo
    if (data.images.logo) {
      const logoPath = await uploadCourtImage(court.cnc_id, data.images.logo, 'logo');
      imageUploads.push(
        supabase.from('imagenes_cancha').insert({
          img_url: logoPath,
          img_nombre: 'Logo',
          img_cancha: court.cnc_id,
        })
      );
    }
    
    // Cover
    if (data.images.cover) {
      const coverPath = await uploadCourtImage(court.cnc_id, data.images.cover, 'cover');
      imageUploads.push(
        supabase.from('imagenes_cancha').insert({
          img_url: coverPath,
          img_nombre: 'Portada',
          img_cancha: court.cnc_id,
        })
      );
    }
    
    // Gallery
    for (const galleryUri of data.images.gallery) {
      const galleryPath = await uploadCourtImage(court.cnc_id, galleryUri, 'gallery');
      imageUploads.push(
        supabase.from('imagenes_cancha').insert({
          img_url: galleryPath,
          img_nombre: 'Galería',
          img_cancha: court.cnc_id,
        })
      );
    }
    
    await Promise.all(imageUploads);
    
    return court;
  } catch (error) {
    console.error('Error creating court with images:', error);
    throw error;
  }
}
```

---

***REMOVED******REMOVED*** ✏️ Actualizar Imágenes

```typescript
export async function updateCourtImages(courtId: number, updates: {
  newLogo?: string;
  newCover?: string;
  newGallery: string[];
  deletedImages: string[]; // paths a eliminar
}) {
  try {
    // 1. Eliminar imágenes viejas
    if (updates.deletedImages.length > 0) {
      await supabase.storage
        .from('court-images')
        .remove(updates.deletedImages);
      
      await supabase
        .from('imagenes_cancha')
        .delete()
        .in('img_url', updates.deletedImages);
    }
    
    // 2. Subir nuevas
    if (updates.newLogo) {
      const logoPath = await uploadCourtImage(courtId, updates.newLogo, 'logo');
      await supabase.from('imagenes_cancha').insert({
        img_url: logoPath,
        img_nombre: 'Logo',
        img_cancha: courtId,
      });
    }
    
    if (updates.newCover) {
      const coverPath = await uploadCourtImage(courtId, updates.newCover, 'cover');
      await supabase.from('imagenes_cancha').insert({
        img_url: coverPath,
        img_nombre: 'Portada',
        img_cancha: courtId,
      });
    }
    
    for (const uri of updates.newGallery) {
      const path = await uploadCourtImage(courtId, uri, 'gallery');
      await supabase.from('imagenes_cancha').insert({
        img_url: path,
        img_nombre: 'Galería',
        img_cancha: courtId,
      });
    }
  } catch (error) {
    console.error('Error updating images:', error);
    throw error;
  }
}
```

---

***REMOVED******REMOVED*** 🗑️ Eliminar Cancha y sus Imágenes

```typescript
export async function deleteCourt(courtId: number) {
  try {
    // 1. Obtener todas las imágenes
    const { data: images } = await supabase
      .from('imagenes_cancha')
      .select('img_url')
      .eq('img_cancha', courtId);
    
    // 2. Eliminar archivos de storage
    if (images && images.length > 0) {
      const paths = images.map((img) => img.img_url);
      await supabase.storage
        .from('court-images')
        .remove(paths);
    }
    
    // 3. Eliminar cancha (cascade eliminará registros de imagenes_cancha)
    const { error } = await supabase
      .from('canchas')
      .delete()
      .eq('cnc_id', courtId);
    
    if (error) throw error;
  } catch (error) {
    console.error('Error deleting court:', error);
    throw error;
  }
}
```

---

***REMOVED******REMOVED*** 🖼️ Componente de Image Picker

```typescript
// src/components/ui/ImagePicker/ImagePicker.tsx
import * as ExpoImagePicker from 'expo-image-picker';
import { useState } from 'react';

interface ImagePickerProps {
  onImageSelected: (uri: string) => void;
  maxImages?: number;
}

export function ImagePicker({ onImageSelected, maxImages = 1 }: ImagePickerProps) {
  const [images, setImages] = useState<string[]>([]);
  
  const pickImage = async () => {
    // Pedir permisos
    const { status } = await ExpoImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      alert('Se necesitan permisos para acceder a la galería');
      return;
    }
    
    // Abrir picker
    const result = await ExpoImagePicker.launchImageLibraryAsync({
      mediaTypes: ExpoImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
      allowsMultipleSelection: maxImages > 1,
    });
    
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setImages([...images, uri]);
      onImageSelected(uri);
    }
  };
  
  return (
    <Pressable onPress={pickImage}>
      <Text>Seleccionar Imagen</Text>
    </Pressable>
  );
}
```

---

***REMOVED******REMOVED*** 📷 Componente de Galería

```typescript
// src/features/courts/components/CourtGallery.tsx
import { Image, FlatList } from 'react-native';
import { getPublicUrl } from '@/services/storage.service';

interface CourtGalleryProps {
  images: CourtImage[];
}

export function CourtGallery({ images }: CourtGalleryProps) {
  return (
    <FlatList
      data={images}
      horizontal
      renderItem={({ item }) => (
        <Image
          source={{ uri: getPublicUrl('court-images', item.img_url) }}
          style={{ width: 300, height: 200, borderRadius: 12, marginRight: 12 }}
        />
      )}
      keyExtractor={(item) => item.img_id.toString()}
      showsHorizontalScrollIndicator={false}
    />
  );
}
```

---

***REMOVED******REMOVED*** 🔄 Hook para Upload con Progreso

```typescript
// src/hooks/useImageUpload.ts
import { useState } from 'react';
import { uploadCourtImage } from '@/services/storage.service';

export function useImageUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const upload = async (
    courtId: number,
    uri: string,
    type: 'logo' | 'cover' | 'gallery'
  ) => {
    setIsUploading(true);
    setError(null);
    setProgress(0);
    
    try {
      const path = await uploadCourtImage(courtId, uri, type);
      setProgress(100);
      return path;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsUploading(false);
    }
  };
  
  return { upload, isUploading, progress, error };
}
```

---

***REMOVED******REMOVED*** 🧪 Validación de Imágenes

```typescript
// src/utils/imageHelpers.ts

export function isNewImage(uri: string): boolean {
  return (
    uri.startsWith('file://') ||
    uri.startsWith('blob:') ||
    uri.startsWith('data:')
  );
}

export function validateImageSize(sizeInBytes: number, maxMB: number = 5): boolean {
  const maxBytes = maxMB * 1024 * 1024;
  return sizeInBytes <= maxBytes;
}

export function validateImageType(uri: string): boolean {
  const validExtensions = ['jpg', 'jpeg', 'png', 'webp'];
  const ext = uri.split('.').pop()?.toLowerCase();
  return ext ? validExtensions.includes(ext) : false;
}
```

---

***REMOVED******REMOVED*** 📊 Límites de Imágenes

Según el modelo de datos sugerido:

```typescript
const IMAGE_LIMITS = {
  court: {
    logo: 1,
    cover: 1,
    gallery: 6,
    total: 8,
  },
  user: {
    profile: 1,
  },
};
```

---

***REMOVED******REMOVED*** 🚨 Manejo de Errores

```typescript
export async function uploadWithRetry(
  courtId: number,
  uri: string,
  type: 'logo' | 'cover' | 'gallery',
  retries: number = 3
): Promise<string> {
  let lastError: Error;
  
  for (let i = 0; i < retries; i++) {
    try {
      return await uploadCourtImage(courtId, uri, type);
    } catch (error) {
      lastError = error;
      console.warn(`Upload attempt ${i + 1} failed, retrying...`);
      await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
  
  throw lastError!;
}
```

---

***REMOVED******REMOVED*** 📋 Checklist de Imágenes

- [ ] ✅ Buckets creados en Supabase
- [ ] ✅ Políticas RLS configuradas
- [ ] ✅ Upload service implementado
- [ ] ✅ Delete service implementado
- [ ] ✅ ImagePicker component creado
- [ ] ✅ Validaciones de tamaño/tipo
- [ ] ✅ Límites de imágenes respetados
- [ ] ✅ Manejo de errores robusto
- [ ] ✅ Cleanup al eliminar entidades

---

***REMOVED******REMOVED*** 🔍 Debugging

***REMOVED******REMOVED******REMOVED*** Ver contenido del bucket:

```typescript
const { data: files } = await supabase.storage
  .from('court-images')
  .list('123'); // listar folder de cancha 123

console.log('Files:', files);
```

***REMOVED******REMOVED******REMOVED*** Verificar permisos:

```typescript
const { data: user } = await supabase.auth.getUser();
console.log('User ID:', user.user?.id);

const { data: court } = await supabase
  .from('canchas')
  .select('cnc_administrador')
  .eq('cnc_id', 123)
  .single();

console.log('Court owner:', court.cnc_administrador);
console.log('Can upload:', user.user?.id === court.cnc_administrador);
```

---

**Fin de la documentación** 🎉

---

***REMOVED******REMOVED*** 📚 Resumen de Documentos

1. **01_ESTANDARES.md** - Convenciones de código
2. **02_MODELO_BD.md** - Estructura de base de datos
3. **03_AUTENTICACION.md** - Sistema de auth
4. **04_TEMAS.md** - Dark mode y temas
5. **05_ARQUITECTURA.md** - Features y organización
6. **06_IMAGENES.md** - Storage y gestión de imágenes

---

**ReTico Team** - Sistema de Reservas de Canchas Deportivas
