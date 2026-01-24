***REMOVED*** Profile Module - Documentación

***REMOVED******REMOVED*** Descripción

Módulo de perfil de usuario (ADMIN y PLAYER roles) conectado al backend real (Supabase).
Ambos roles comparten la misma UI base, con variaciones de color para distinguirlos:

- **Admin**: Tarjeta de suscripción con degradado naranja
- **Player**: Tarjeta de suscripción con degradado azul

***REMOVED******REMOVED*** Estructura de Archivos

```
src/features/profile/
├── components/
│   ├── AdminProfileComponents.tsx   ***REMOVED*** Componentes compartidos (IdentityCard, SubscriptionCard, etc.)
│   └── ProfileSharedComponents.tsx  ***REMOVED*** Componentes base (ProfileSection, InfoRow, etc.)
├── hooks/
│   ├── index.ts
│   ├── useActiveSubscription.ts     ***REMOVED*** Hook para suscripción con React Query
│   ├── usePlayerProfile.ts          ***REMOVED*** Hook específico para player
│   └── useUpdateProfilePicture.ts   ***REMOVED*** Hook para cambiar foto de perfil
├── schemas/
│   ├── index.ts
│   └── profile.schema.ts            ***REMOVED*** Zod schemas
├── screens/
│   ├── index.ts
│   ├── PlayerProfileScreen.tsx      ***REMOVED*** Pantalla de perfil PLAYER
│   └── ProfileScreenAdmin.tsx       ***REMOVED*** Pantalla de perfil ADMIN
├── services/
│   ├── index.ts
│   └── profile.service.ts           ***REMOVED*** Servicio de perfil
├── types/
│   └── index.ts
└── index.ts                         ***REMOVED*** Exports públicos del feature
```

***REMOVED******REMOVED*** Rutas (Expo Router)

```
app/(app)/profile/
├── index.tsx          ***REMOVED*** Detecta rol y muestra Admin o Player profile
├── admin_profile.tsx  ***REMOVED*** Ruta directa a Admin Profile
└── player_profile.tsx ***REMOVED*** Ruta directa a Player Profile
```

***REMOVED******REMOVED*** Tablas de Base de Datos Utilizadas

| Tabla           | Campos Utilizados                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| `usuarios`      | id, nombre, apellidos, email, telefono, foto_perfil, codigo_pais, rol, activo, fecha_creacion, auth_provider |
| `suscripciones` | id, usuario_id, plan_id, estado, fecha_inicio, fecha_fin                                                     |
| `planes`        | id, nombre, precio, duracion_dias                                                                            |
| `plan_limites`  | plan_id, limite_tipo, limite_valor, muestra_anuncios, max_equipos, max_canchas                               |

***REMOVED******REMOVED*** Funcionalidades Implementadas

***REMOVED******REMOVED******REMOVED*** ✅ Implementado

1. **Identity Card (compartido)**
   - Avatar con foto o iniciales
   - Nombre completo
   - Badge de rol (Admin/Jugador)
   - Fecha de registro ("Miembro desde...")
   - Botón de cambio de foto (solo usuarios locales)

2. **Subscription Card (compartido)**
   - Nombre del plan actual
   - Badge de estado (Activo)
   - Lista de características del plan
   - Fecha de validez
   - Botón "Gestionar suscripción"
   - **Variante por rol**: Admin (naranja) / Player (azul)

3. **Información Personal (editable)**
   - Nombre y apellido
   - Email (solo lectura)
   - Teléfono con selector de país
   - Fecha de registro
   - Botón editar/guardar/cancelar

4. **Configuración**
   - Notificaciones (placeholder)
   - Privacidad (placeholder)
   - Seguridad (placeholder)
   - Ayuda y soporte (placeholder)

5. **Acciones**
   - Cerrar sesión con confirmación

6. **Estados de UI**
   - Loading para suscripción
   - Empty state si no hay usuario
   - Manejo de errores en edición

***REMOVED******REMOVED*** Componentes Compartidos

***REMOVED******REMOVED******REMOVED*** SubscriptionCard

```tsx
<SubscriptionCard
  planName="Premium"
  price={9.99}
  statusLabel="Activo"
  features={["Sin anuncios", "Equipos ilimitados"]}
  endDate="2025-12-31"
  variant="player" // "admin" | "player"
  onManagePlan={() => {}}
/>
```

| Prop           | Tipo                | Descripción              |
| -------------- | ------------------- | ------------------------ |
| `planName`     | string              | Nombre del plan          |
| `price`        | number              | Precio del plan          |
| `statusLabel`  | string              | Estado ("Activo")        |
| `features`     | string[]            | Lista de características |
| `endDate`      | string \| null      | Fecha de fin             |
| `variant`      | "admin" \| "player" | Colores: naranja/azul    |
| `onManagePlan` | () => void          | Callback del botón       |

***REMOVED******REMOVED******REMOVED*** AdminIdentityCard

```tsx
<AdminIdentityCard
  initials="JD"
  fullName="John Doe"
  badgeLabel="Jugador"
  memberSince="Miembro desde enero 2025"
  profilePicture={url}
  isLocalUser={true}
  onChangePhoto={() => {}}
/>
```

***REMOVED******REMOVED*** Hooks

***REMOVED******REMOVED******REMOVED*** useActiveSubscription

```typescript
const { data, isLoading, error, refetch } = useActiveSubscription(userId);
// data: { subscription, plan, limits }
```

***REMOVED******REMOVED******REMOVED*** usePlayerProfile

```typescript
const {
  user,
  fullName,
  initials,
  memberSinceLabel,
  isLoading,
  error,
  refetch,
} = usePlayerProfile();
```

***REMOVED******REMOVED******REMOVED*** useUpdatePlayerProfile

```typescript
const mutation = useUpdatePlayerProfile();
mutation.mutate({ firstName: "New", lastName: "Name" });
```

---

***REMOVED******REMOVED*** 📋 Plan de lo que Falta (Next Steps)

Las siguientes mejoras son posibles **sin cambios en la base de datos**:

***REMOVED******REMOVED******REMOVED*** 1. Implementar pantallas de Configuración (Alta prioridad)

- **Notificaciones**: Ya existe tabla `notificaciones` - crear pantalla para gestionar preferencias
- **Seguridad**: Cambio de contraseña vía Supabase Auth
- **Ayuda y soporte**: Pantalla con FAQs y formulario de contacto

***REMOVED******REMOVED******REMOVED*** 2. Gestionar Suscripción / Paywall

- Navegar a `/(app)/paywall` desde el botón "Gestionar suscripción"
- Mostrar planes disponibles desde tabla `planes`
- Integrar con pasarela de pago

***REMOVED******REMOVED******REMOVED*** 3. Edición de Foto de Perfil (mejoras)

- Agregar crop/resize de imagen antes de subir
- Mostrar progreso de carga
- Validar tamaño máximo de archivo

***REMOVED******REMOVED******REMOVED*** 4. Historial de Suscripciones

- Consultar tabla `suscripciones` con filtro por usuario
- Mostrar historial de pagos desde `pagos` (si existe)

***REMOVED******REMOVED******REMOVED*** 5. Estadísticas del Jugador

- **Reservaciones**: COUNT desde `reservaciones` WHERE usuario_id = ?
- **Equipos**: COUNT desde `equipos_miembros` WHERE usuario_id = ?
- No requiere nuevas tablas

***REMOVED******REMOVED******REMOVED*** 6. Cerrar Sesión en Todos los Dispositivos

- Usar Supabase Auth para invalidar todas las sesiones

***REMOVED******REMOVED******REMOVED*** 7. Eliminar Cuenta

- Soft delete (cambiar `activo` a false en `usuarios`)
- Borrar datos sensibles

***REMOVED******REMOVED******REMOVED*** 8. Privacidad

- Control de visibilidad del perfil (requeriría campo `perfil_publico` en usuarios - cambio menor)

---

***REMOVED******REMOVED*** Fecha de Implementación

- **Fecha**: Enero 2026
- **Versión**: 2.0.0 (Refactor completo con UI consistente Admin/Player)
