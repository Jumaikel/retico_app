***REMOVED*** Módulo de Perfil - ReTico App

**Última actualización:** Enero 2025

---

***REMOVED******REMOVED*** 📋 Tabla de Contenidos

1. [Resumen](***REMOVED***resumen)
2. [Estructura del Módulo](***REMOVED***estructura-del-módulo)
3. [Componentes](***REMOVED***componentes)
4. [Screens](***REMOVED***screens)
5. [Hooks](***REMOVED***hooks)
6. [Flujos de Usuario](***REMOVED***flujos-de-usuario)
7. [Integración con authStore](***REMOVED***integración-con-authstore)
8. [Consideraciones Técnicas](***REMOVED***consideraciones-técnicas)
9. [Pendientes](***REMOVED***pendientes)

---

***REMOVED******REMOVED*** 1. Resumen

El módulo de perfil gestiona la visualización y edición de información del usuario, incluyendo:

- **Foto de perfil** con upload a Supabase Storage
- **Información personal** (nombre, apellido, teléfono, email)
- **Diferenciación por rol** (Player vs Admin)
- **OAuth vs Local users** (restricciones de edición)

***REMOVED******REMOVED******REMOVED*** Arquitectura Feature-First

```
src/features/profile/
├── components/
│   ├── AdminProfileComponents.tsx     ***REMOVED*** Componentes específicos Admin
│   ├── ProfileSharedComponents.tsx    ***REMOVED*** Componentes compartidos
│   └── ProfilePhoto/                  ***REMOVED*** Componente unificado de foto
│       ├── index.ts
│       ├── ProfilePhoto.tsx
│       ├── ProfilePhoto.styles.ts
│       ├── hooks/
│       │   └── useProfilePhotoUpload.ts
│       └── utils/
│           └── imageProcessor.ts
├── hooks/
│   ├── index.ts
│   ├── useActiveSubscription.ts
│   ├── usePlayerProfile.ts
│   └── useUpdateProfilePicture.ts     ***REMOVED*** (legacy, reemplazado por ProfilePhoto)
├── screens/
│   ├── index.ts
│   ├── PlayerProfileScreen.tsx
│   └── ProfileScreenAdmin.tsx
├── schemas/
├── services/
├── types/
└── index.ts                           ***REMOVED*** Barrel exports
```

---

***REMOVED******REMOVED*** 2. Estructura del Módulo

***REMOVED******REMOVED******REMOVED*** Rutas (app/)

```
app/
├── (app)/
│   └── profile/
│       ├── index.tsx           ***REMOVED*** Wrapper → PlayerProfileScreen (default)
│       ├── player_profile.tsx  ***REMOVED*** Wrapper → PlayerProfileScreen
│       └── admin_profile.tsx   ***REMOVED*** Wrapper → ProfileScreenAdmin
```

Las rutas actúan como **wrappers simples** que importan las screens desde `src/features/profile`.

---

***REMOVED******REMOVED*** 3. Componentes

***REMOVED******REMOVED******REMOVED*** ProfilePhoto (Componente Unificado)

**Ubicación:** `src/features/profile/components/ProfilePhoto/`

Componente reutilizable para mostrar y editar la foto de perfil.

***REMOVED******REMOVED******REMOVED******REMOVED*** Props

```typescript
interface ProfilePhotoProps {
  avatarUrl?: string | null; // URL de la foto actual
  displayName: string; // Nombre para iniciales
  variant?: "player" | "admin"; // Estilo visual
  editable?: boolean; // Mostrar botón de edición
  onUpdated?: (newUrl: string | null) => void; // Callback al actualizar
}
```

***REMOVED******REMOVED******REMOVED******REMOVED*** Uso

```tsx
import { ProfilePhoto } from "@/features/profile";

<ProfilePhoto
  avatarUrl={user.profilePicture}
  displayName={fullName}
  variant="player"
  editable={isLocalUser}
  onUpdated={handlePhotoUpdated}
/>;
```

***REMOVED******REMOVED******REMOVED******REMOVED*** Variantes

| Variante | Avatar Size | Badge Color    | Uso                  |
| -------- | ----------- | -------------- | -------------------- |
| `player` | 100px       | Verde primario | Perfil jugador       |
| `admin`  | 120px       | Azul primario  | Perfil administrador |

***REMOVED******REMOVED******REMOVED******REMOVED*** Flujo interno

1. Usuario presiona el avatar o botón de cámara
2. Se muestra `ActionSheet` con opciones:
   - 📷 Tomar foto
   - 🖼️ Elegir de galería
   - 🗑️ Eliminar foto (si existe)
3. Se procesa la imagen (resize, compress)
4. Se sube a Supabase Storage (`profile-pictures/{userId}`)
5. Se actualiza `profilePicture` en tabla `usuarios`
6. Se invoca `onUpdated` callback

***REMOVED******REMOVED******REMOVED*** ProfileSharedComponents

Componentes compartidos entre Admin y Player:

- `ProfileSection` - Sección con título y contenido
- `InfoRowItem` - Fila de información (label + value)
- `EditableInfoRowItem` - Fila editable con Input

***REMOVED******REMOVED******REMOVED*** AdminProfileComponents

Componentes específicos para Admin:

- `SettingsMenuSection` - Menú de configuración
- `DangerOutlineButton` - Botón de acción peligrosa
- `SubscriptionCard` - Tarjeta de suscripción activa

---

***REMOVED******REMOVED*** 4. Screens

***REMOVED******REMOVED******REMOVED*** PlayerProfileScreen

**Ubicación:** `src/features/profile/screens/PlayerProfileScreen.tsx`

Pantalla de perfil para usuarios con rol "Player".

***REMOVED******REMOVED******REMOVED******REMOVED*** Secciones

1. **Photo Section** - ProfilePhoto + nombre + badge + fecha registro
2. **Personal Info** - Datos editables (nombre, apellido, teléfono)
3. **Settings Menu** - Notificaciones, Privacidad, Seguridad, Ayuda
4. **Logout Button**

***REMOVED******REMOVED******REMOVED******REMOVED*** Integración authStore

```tsx
const { user, setUser } = useAuthStore();

const handlePhotoUpdated = useCallback(
  (newUrl: string | null) => {
    if (user) {
      setUser({ ...user, profilePicture: newUrl });
    }
  },
  [user, setUser],
);
```

***REMOVED******REMOVED******REMOVED*** ProfileScreenAdmin

**Ubicación:** `src/features/profile/screens/ProfileScreenAdmin.tsx`

Pantalla de perfil para usuarios con rol "Admin" o "SuperAdmin".

***REMOVED******REMOVED******REMOVED******REMOVED*** Secciones

1. **Photo Section** - ProfilePhoto + nombre + badge admin + fecha registro
2. **Subscription Card** - Información de plan activo (si aplica)
3. **Personal Info** - Datos editables
4. **Settings Menu** - Navegación a soporte
5. **Logout Button**
6. **Version Footer** - "ReTico Admin v1.0.0"

---

***REMOVED******REMOVED*** 5. Hooks

***REMOVED******REMOVED******REMOVED*** useProfilePhotoUpload

**Ubicación:** `src/features/profile/components/ProfilePhoto/hooks/`

Hook interno del componente ProfilePhoto que maneja:

- Permisos de cámara y galería
- Selección/captura de imagen
- Procesamiento (resize, compress)
- Upload a Supabase Storage
- Actualización en BD

```typescript
const { isUploading, error, pickFromGallery, takePhoto, deletePhoto } =
  useProfilePhotoUpload({
    userId: user.id,
    currentPhotoUrl: avatarUrl,
    onSuccess: (url) => onUpdated?.(url),
  });
```

***REMOVED******REMOVED******REMOVED*** useUpdateProfilePicture (Legacy)

⚠️ **Deprecado** - Usar `ProfilePhoto` component en su lugar.

Este hook era usado anteriormente para manejar la foto de perfil. Ahora está encapsulado dentro del componente `ProfilePhoto`.

***REMOVED******REMOVED******REMOVED*** useActiveSubscription

Hook para obtener la suscripción activa del usuario (Admin).

```typescript
const { data: subscriptionData, isLoading } = useActiveSubscription(userId);
```

***REMOVED******REMOVED******REMOVED*** usePlayerProfile

Hook para obtener y actualizar el perfil de un jugador.

```typescript
const { profile, isLoading, updateProfile } = usePlayerProfile(userId);
```

---

***REMOVED******REMOVED*** 6. Flujos de Usuario

***REMOVED******REMOVED******REMOVED*** Cambiar Foto de Perfil (Local User)

```
[PlayerProfileScreen/ProfileScreenAdmin]
       │
       ▼
[ProfilePhoto editable=true]
       │
       ├─► Tap Avatar/Camera Button
       │
       ▼
[ActionSheet: Tomar foto | Galería | Eliminar]
       │
       ├─► Tomar foto ─► Camera ─► ImageProcessor
       │
       ├─► Galería ─► ImagePicker ─► ImageProcessor
       │
       └─► Eliminar ─► deletePhoto()
              │
              ▼
[Supabase Storage: upload/delete]
              │
              ▼
[Supabase DB: UPDATE usuarios.profilePicture]
              │
              ▼
[onUpdated callback]
              │
              ▼
[setUser({...user, profilePicture})]
```

***REMOVED******REMOVED******REMOVED*** Usuario OAuth (Google/Apple)

Los usuarios OAuth **no pueden cambiar su foto de perfil** desde la app porque está vinculada a su cuenta externa.

```tsx
<ProfilePhoto
  avatarUrl={user.profilePicture}
  displayName={fullName}
  variant="player"
  editable={false} // ← OAuth users
  onUpdated={handlePhotoUpdated}
/>;

{
  !isLocalUser && (
    <Text style={styles.oauthNote}>Conectado con {user.authProvider}</Text>
  );
}
```

---

***REMOVED******REMOVED*** 7. Integración con authStore

***REMOVED******REMOVED******REMOVED*** Actualización de foto en store

Cuando se actualiza la foto de perfil, es necesario sincronizar el estado global:

```tsx
// En PlayerProfileScreen o ProfileScreenAdmin

const { user, setUser } = useAuthStore();

const handlePhotoUpdated = useCallback(
  (newUrl: string | null) => {
    if (user) {
      setUser({ ...user, profilePicture: newUrl });
    }
  },
  [user, setUser],
);
```

***REMOVED******REMOVED******REMOVED*** Flujo completo

1. `ProfilePhoto` recibe `onUpdated` callback
2. Al subir/eliminar foto exitosamente → `onUpdated(newUrl)`
3. `handlePhotoUpdated` actualiza `authStore.user.profilePicture`
4. Todos los componentes que consumen `authStore.user` se re-renderizan

---

***REMOVED******REMOVED*** 8. Consideraciones Técnicas

***REMOVED******REMOVED******REMOVED*** Dependencias

```json
{
  "expo-image-manipulator": "^12.x",
  "expo-image-picker": "^15.x",
  "@supabase/supabase-js": "^2.x"
}
```

***REMOVED******REMOVED******REMOVED*** Procesamiento de imágenes

El componente usa `expo-image-manipulator` para:

- **Resize:** Max 500x500 pixels
- **Compress:** Quality 0.7 (JPEG)
- **Format:** JPEG

```typescript
// utils/imageProcessor.ts
const processedImage = await ImageManipulator.manipulateAsync(
  uri,
  [{ resize: { width: 500, height: 500 } }],
  { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
);
```

***REMOVED******REMOVED******REMOVED*** Storage en Supabase

```
Bucket: profile-pictures
Path: {userId}/avatar.jpg
Policy: Authenticated users can upload to their own folder
```

***REMOVED******REMOVED******REMOVED*** Restricciones

| Provider | Editar foto | Razón                          |
| -------- | ----------- | ------------------------------ |
| LOCAL    | ✅ Sí       | Controlamos la imagen          |
| GOOGLE   | ❌ No       | Foto vinculada a cuenta Google |
| APPLE    | ❌ No       | Foto vinculada a cuenta Apple  |

---

***REMOVED******REMOVED*** 9. Pendientes

***REMOVED******REMOVED******REMOVED*** Tests

- [ ] Tests unitarios para `useProfilePhotoUpload`
- [ ] Tests unitarios para `imageProcessor`
- [ ] Tests de integración para `ProfilePhoto`
- [ ] Tests E2E para flujo completo de cambio de foto

***REMOVED******REMOVED******REMOVED*** Mejoras Futuras

- [ ] Crop/zoom de imagen antes de subir
- [ ] Preview de imagen antes de confirmar
- [ ] Indicador de progreso de upload
- [ ] Caché de imagen local
- [ ] Soporte para múltiples fotos (galería de perfil)

***REMOVED******REMOVED******REMOVED*** Documentación

- [x] Documentación del módulo Profile
- [ ] Diagramas de flujo en Mermaid
- [ ] Guía de contribución para el módulo

---

***REMOVED******REMOVED*** Changelog

***REMOVED******REMOVED******REMOVED*** v1.1.0 (Enero 2025)

- ✅ Creado componente `ProfilePhoto` unificado
- ✅ Integrado en `PlayerProfileScreen` y `ProfileScreenAdmin`
- ✅ Eliminada duplicación de código entre screens
- ✅ Callback `onUpdated` para sincronizar con `authStore`
- ✅ Soporte para `editable` prop (OAuth vs Local)
- ✅ Deprecado `useUpdateProfilePicture` hook directo

***REMOVED******REMOVED******REMOVED*** v1.0.0 (Diciembre 2024)

- Implementación inicial del módulo de perfil
- Screens separadas para Player y Admin
- Hook `useUpdateProfilePicture` para manejo de foto
