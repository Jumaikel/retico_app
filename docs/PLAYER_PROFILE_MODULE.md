***REMOVED*** Player Profile Module - Documentación

***REMOVED******REMOVED*** Descripción

Módulo de perfil de jugador (PLAYER role) conectado al backend real (Supabase).

***REMOVED******REMOVED*** Estructura de Archivos

```
src/features/profile/
├── components/
│   └── player/
│       ├── index.ts
│       ├── PlayerActionItem.tsx
│       ├── PlayerContactInfoCard.tsx
│       ├── PlayerFavoriteSportsCard.tsx
│       ├── PlayerProfileHeaderCard.tsx
│       ├── PlayerRating.tsx
│       ├── PlayerStatsRow.tsx
│       └── PlayerTeamsShortcutCard.tsx
├── hooks/
│   ├── index.ts
│   ├── useActiveSubscription.ts
│   ├── usePlayerProfile.ts
│   └── usePlayerSubscription.ts
├── schemas/
│   ├── index.ts
│   └── profile.schema.ts
├── screens/
│   └── PlayerProfileScreen.tsx
└── services/
    ├── index.ts
    └── profile.service.ts
```

***REMOVED******REMOVED*** Tablas de Base de Datos Utilizadas

| Tabla | Campos Utilizados |
|-------|-------------------|
| `usuarios` | id, nombre, apellidos, email, telefono, foto_perfil, codigo_pais, rol, activo, fecha_creacion |
| `suscripciones` | id, usuario_id, plan_id, estado, fecha_inicio, fecha_fin |
| `planes` | id, nombre, precio, duracion_dias, muestra_anuncios |
| `plan_limites` | plan_id, limite_tipo, limite_valor |

***REMOVED******REMOVED*** Funcionalidades Implementadas

***REMOVED******REMOVED******REMOVED*** ✅ Implementado

1. **Visualización de Perfil**
   - Avatar con iniciales si no hay foto
   - Nombre completo
   - Fecha de registro (miembro desde)
   - Email y teléfono de contacto
   - Ubicación basada en código de país

2. **Plan y Suscripción**
   - Nombre del plan actual
   - Indica si tiene anuncios o no
   - Límite de equipos del plan
   - Botón para ver/actualizar plan

3. **Acciones**
   - Botón "Editar perfil" → Configuración
   - Configuración general
   - Soporte/Ayuda
   - Cerrar sesión con confirmación

4. **Estados de UI**
   - Loading con spinner
   - Error con botón de reintentar
   - Pull-to-refresh

***REMOVED******REMOVED******REMOVED*** ❌ No Implementado (Falta Soporte de BD)

1. **Rating del Jugador**
   - La tabla `calificaciones_jugador` existe pero no tiene la estructura esperada para rating promedio
   - Se muestra rating 0 como placeholder

2. **Estadísticas (Reservas, Equipos, Partidos)**
   - No existen tablas de estadísticas agregadas en el SQL
   - Se podría calcular con queries a `reservaciones` y `equipos` pero requiere definir la lógica

3. **Deportes Favoritos**
   - No existe tabla `usuario_deportes_favoritos` o similar
   - La tabla `deportes` existe pero sin relación con preferencias de usuario

4. **Logros/Achievements**
   - No existe sistema de logros en la BD actual

5. **Equipos del Usuario**
   - La tabla `equipos_miembros` existe pero no fue integrada en esta iteración

6. **Reseñas/Comentarios del Usuario**
   - La tabla `calificaciones_jugador` y `comentarios` existen pero necesitan integración

***REMOVED******REMOVED*** Schemas Zod

***REMOVED******REMOVED******REMOVED*** UserProfileSchema
```typescript
{
  id: z.string().uuid(),
  nombre: z.string().nullable(),
  apellidos: z.string().nullable(),
  email: z.string().email(),
  telefono: z.string().nullable(),
  fotoPerfil: z.string().nullable(),
  codigoPais: z.string().nullable(),
  rol: z.enum(["ADMIN", "PLAYER"]).nullable(),
  activo: z.boolean().nullable(),
  fechaCreacion: z.string().nullable(),
}
```

***REMOVED******REMOVED******REMOVED*** UpdateProfilePayloadSchema
```typescript
{
  nombre: z.string().min(2).max(100).optional(),
  apellidos: z.string().min(2).max(100).optional(),
  telefono: z.string().optional(),
  codigoPais: z.string().optional(),
}
```

***REMOVED******REMOVED******REMOVED*** SubscriptionViewModelSchema
```typescript
{
  planName: z.string(),
  hasAds: z.boolean(),
  maxTeams: z.number().nullable(),
  isActive: z.boolean(),
}
```

***REMOVED******REMOVED*** Servicios

***REMOVED******REMOVED******REMOVED*** ProfileService

```typescript
class ProfileService {
  // Obtiene el perfil del usuario autenticado
  async getMyProfile(userId: string): Promise<UserProfile>
  
  // Actualiza el perfil del usuario
  async updateMyProfile(userId: string, payload: UpdateProfilePayload): Promise<UserProfile>
  
  // Obtiene la suscripción activa del usuario con info del plan
  async getMySubscription(userId: string): Promise<SubscriptionViewModel | null>
}
```

***REMOVED******REMOVED*** Hooks

***REMOVED******REMOVED******REMOVED*** usePlayerProfile
```typescript
function usePlayerProfile() {
  return {
    user: UserProfile | null,
    fullName: string,
    initials: string,
    memberSinceLabel: string,
    stats: { reservations: 0, teams: 0, matches: 0 },
    rating: 0,
    isLoading: boolean,
    error: Error | null,
    refetch: () => Promise<void>,
  }
}
```

***REMOVED******REMOVED******REMOVED*** usePlayerSubscription
```typescript
function usePlayerSubscription() {
  return {
    data: SubscriptionViewModel | null,
    isLoading: boolean,
    error: Error | null,
    refetch: () => Promise<void>,
  }
}
```

***REMOVED******REMOVED*** Navegación

| Acción | Ruta |
|--------|------|
| Editar perfil | `/(app)/settings` |
| Configuración | `/(app)/settings` |
| Soporte | `/(app)/support` |
| Ver/Actualizar plan | `/(app)/paywall` |
| Cerrar sesión | `/(auth)/login` (con logout) |

***REMOVED******REMOVED*** Query Keys (React Query)

- `PLAYER_PROFILE_QUERY_KEY`: `['player-profile', userId]`
- `PLAYER_SUBSCRIPTION_QUERY_KEY`: `['player-subscription', userId]`

***REMOVED******REMOVED*** Dependencias

- `@tanstack/react-query` - Manejo de estado del servidor
- `zod` - Validación de schemas
- `expo-router` - Navegación
- `zustand` - Auth store
- `lucide-react-native` - Iconos

***REMOVED******REMOVED*** Próximos Pasos Sugeridos

1. **Implementar edición de perfil**
   - Crear modal o pantalla de edición
   - Usar `profileService.updateMyProfile()`
   - Agregar upload de foto de perfil

2. **Agregar estadísticas reales**
   - Query a `reservaciones` para contar reservas del usuario
   - Query a `equipos_miembros` para contar equipos

3. **Sistema de rating**
   - Definir cómo se calcula el rating promedio
   - Implementar query a `calificaciones_jugador`

4. **Equipos del usuario**
   - Integrar listado de equipos con `equipos_miembros`
   - Shortcut a "Mis Equipos"

***REMOVED******REMOVED*** Fecha de Implementación

- **Fecha**: $(date)
- **Versión**: 1.0.0
