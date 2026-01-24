***REMOVED*** Implementación de Creación y Edición de Canchas

***REMOVED******REMOVED*** Resumen

Se ha implementado la funcionalidad completa para crear y editar canchas, incluyendo:

- ✅ Creación y edición de canchas
- ✅ Gestión de imágenes (máximo 6)
- ✅ Selección desde galería o cámara
- ✅ Subida de imágenes a Supabase Storage
- ✅ Gestión de horarios por día de la semana
- ✅ Selección de deporte desde base de datos
- ✅ Validación completa de formularios

***REMOVED******REMOVED*** Estructura de Archivos

***REMOVED******REMOVED******REMOVED*** Servicios

***REMOVED******REMOVED******REMOVED******REMOVED*** `CourtService.ts`
Servicio principal que coordina la creación/edición de canchas:
- `createCourt()`: Crea una cancha nueva con sus imágenes y horarios
- `updateCourt()`: Actualiza una cancha existente
- `getCourtWithDetails()`: Obtiene una cancha con todos sus detalles

**Características:**
- Manejo de transacciones para asegurar integridad de datos
- Gestión inteligente de imágenes (agregar, eliminar, mantener)
- Gestión inteligente de horarios (agregar, editar, eliminar)

***REMOVED******REMOVED******REMOVED******REMOVED*** `ImagePickerService.ts`
Servicio para gestión de imágenes:
- `pickFromGallery()`: Seleccionar imagen de la galería
- `takePhoto()`: Tomar foto con la cámara
- `uploadImage()`: Subir imagen a Supabase Storage
- `deleteImage()`: Eliminar imagen de Supabase Storage

**Características:**
- Validación de permisos
- Compresión de imágenes (calidad 0.8)
- Aspecto 16:9
- Validación de tamaño máximo (5MB)
- Nombres únicos para evitar colisiones

***REMOVED******REMOVED******REMOVED*** Hooks

***REMOVED******REMOVED******REMOVED******REMOVED*** `useSports.ts`
Hook para cargar deportes desde la base de datos:
```tsx
const { sports, loading, error, refetch } = useSports();
```

***REMOVED******REMOVED******REMOVED******REMOVED*** `useCourtUpsertForm.ts`
Hook principal para el formulario de canchas:
```tsx
const {
  state,              // Estado del formulario
  errors,             // Errores de validación
  setField,           // Actualizar campo
  pickImageFromGallery, // Seleccionar imagen
  takePhotoWithCamera,  // Tomar foto
  removeImage,        // Eliminar imagen
  addSchedule,        // Agregar horario
  updateSchedule,     // Actualizar horario
  removeSchedule,     // Eliminar horario
  buildPayload,       // Construir payload para enviar
  canAddImages,       // ¿Se pueden agregar más imágenes?
  uploadingImage,     // ¿Se está subiendo una imagen?
} = useCourtUpsertForm({ court, images, schedules });
```

***REMOVED******REMOVED******REMOVED*** Pantallas

***REMOVED******REMOVED******REMOVED******REMOVED*** `app/courts/create.tsx`
Pantalla de creación de canchas:
- Valida que el usuario esté autenticado
- Asigna el `adminId` del usuario actual
- Muestra loader durante la creación
- Muestra confirmación de éxito

***REMOVED******REMOVED******REMOVED******REMOVED*** `app/courts/[courtId]/edit.tsx`
Pantalla de edición de canchas:
- Carga los datos existentes de la cancha
- Permite editar todos los campos
- Gestiona imágenes (agregar, eliminar, mantener)
- Gestiona horarios (agregar, editar, eliminar)

***REMOVED******REMOVED*** Flujo de Datos

***REMOVED******REMOVED******REMOVED*** Creación de Cancha

```
1. Usuario completa formulario
   ↓
2. useCourtUpsertForm valida datos
   ↓
3. ImagePickerService sube imágenes a Supabase Storage
   ↓
4. buildPayload() construye payload
   ↓
5. CourtService.createCourt() ejecuta:
   - Crea registro de cancha
   - Crea registros de imágenes
   - Crea registros de horarios
   ↓
6. Muestra confirmación y regresa
```

***REMOVED******REMOVED******REMOVED*** Edición de Cancha

```
1. Carga datos existentes con CourtService.getCourtWithDetails()
   ↓
2. Usuario modifica formulario
   ↓
3. buildPayload() construye payload con cambios
   ↓
4. CourtService.updateCourt() ejecuta:
   - Actualiza registro de cancha
   - Compara imágenes:
     * Elimina las que ya no están
     * Crea las nuevas
     * Mantiene las existentes
   - Compara horarios:
     * Elimina los que ya no están
     * Actualiza los modificados
     * Crea los nuevos
   ↓
5. Muestra confirmación y regresa
```

***REMOVED******REMOVED*** Gestión de Imágenes

***REMOVED******REMOVED******REMOVED*** Límites y Validaciones
- **Máximo:** 6 imágenes por cancha
- **Tamaño máximo:** 5MB por imagen
- **Aspecto:** 16:9
- **Calidad:** 0.8 (compresión automática)
- **Formatos:** JPEG, PNG

***REMOVED******REMOVED******REMOVED*** Almacenamiento
- **Bucket:** `court-images`
- **Path:** `courts/{nombre_único}.{ext}`
- **URLs:** Públicas

***REMOVED******REMOVED******REMOVED*** Flujo de Subida
```
1. Usuario selecciona imagen
   ↓
2. ImagePickerService valida permisos
   ↓
3. Usuario edita imagen (crop 16:9)
   ↓
4. Imagen se convierte a blob
   ↓
5. Se sube a Supabase Storage
   ↓
6. Se obtiene URL pública
   ↓
7. Se agrega URL al formulario
```

***REMOVED******REMOVED*** Gestión de Horarios

***REMOVED******REMOVED******REMOVED*** Estructura
- **Día de la semana:** 1-7 (Lun-Dom)
- **Hora inicio:** Formato HH:mm:ss
- **Hora fin:** Formato HH:mm:ss
- **Activo:** SI/NO

***REMOVED******REMOVED******REMOVED*** Validaciones
- Hora inicio debe ser menor a hora fin
- Se pueden tener múltiples horarios por cancha
- Cada horario puede ser para un día diferente

***REMOVED******REMOVED******REMOVED*** UI
- Selector visual de días de la semana
- Inputs de tiempo
- Botón para agregar múltiples horarios
- Botón para eliminar horarios individuales

***REMOVED******REMOVED*** Validaciones del Formulario

***REMOVED******REMOVED******REMOVED*** Campos Requeridos
- ✅ Nombre de la cancha
- ✅ Dirección
- ✅ Teléfono
- ✅ Precio por hora
- ✅ Deporte

***REMOVED******REMOVED******REMOVED*** Validaciones Numéricas
- ✅ Latitud: Número válido
- ✅ Longitud: Número válido
- ✅ Precio: Número válido mayor a 0

***REMOVED******REMOVED******REMOVED*** Validaciones de Horarios
- ✅ Hora inicio < Hora fin

***REMOVED******REMOVED*** Uso

***REMOVED******REMOVED******REMOVED*** Crear Cancha
```tsx
// El usuario navega a /courts/create
// La pantalla se encarga de todo automáticamente
```

***REMOVED******REMOVED******REMOVED*** Editar Cancha
```tsx
// El usuario navega a /courts/[courtId]/edit
// La pantalla carga los datos y permite editar
```

***REMOVED******REMOVED******REMOVED*** En otro componente
```tsx
import { courtService } from '@/features/courts/services';

// Crear cancha
const result = await courtService.createCourt(payload);

// Actualizar cancha
const result = await courtService.updateCourt(courtId, payload);

// Obtener detalles
const details = await courtService.getCourtWithDetails(courtId);
```

***REMOVED******REMOVED*** Dependencias

***REMOVED******REMOVED******REMOVED*** Instaladas
- `expo-image-picker`: Selección de imágenes
- `@supabase/supabase-js`: Cliente de Supabase

***REMOVED******REMOVED******REMOVED*** Repositorios Utilizados
- `CourtsRepository`: CRUD de canchas
- `CourtImagesRepository`: CRUD de imágenes
- `CourtSchedulesRepository`: CRUD de horarios
- `SportsRepository`: Obtener deportes

***REMOVED******REMOVED*** Notas Técnicas

***REMOVED******REMOVED******REMOVED*** Manejo de Errores
Todos los servicios manejan errores y los propagan con mensajes amigables al usuario.

***REMOVED******REMOVED******REMOVED*** Estados de Carga
Se muestran loaders durante:
- Carga de datos de cancha
- Subida de imágenes
- Creación/actualización de cancha

***REMOVED******REMOVED******REMOVED*** Optimizaciones
- Operaciones paralelas con `Promise.all()` cuando es posible
- Compresión automática de imágenes
- Nombres únicos para evitar colisiones
- Bulk operations para imágenes y horarios

***REMOVED******REMOVED******REMOVED*** Seguridad
- Validación de permisos de cámara/galería
- Validación de tamaño de archivos
- Validación de tipos MIME
- Usuario debe estar autenticado para crear canchas

***REMOVED******REMOVED*** Próximas Mejoras Sugeridas

1. **Mapa interactivo** para seleccionar ubicación
2. **Vista previa** de cancha antes de crear
3. **Reordenamiento** de imágenes con drag & drop
4. **Copia de horarios** entre días
5. **Templates** de horarios comunes
6. **Validación de ubicación** con geocoding
7. **Progreso de subida** para imágenes grandes
8. **Múltiples imágenes** en una sola selección
