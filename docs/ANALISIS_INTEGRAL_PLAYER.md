# Análisis Integral de la Aplicación - Vista Jugador (PLAYER)

**Fecha de Creación:** 28 de enero de 2026  
**Autor:** GitHub Copilot  
**Versión:** 1.0.0

---

## 📌 Resumen Ejecutivo

Esta aplicación es una plataforma de reservas deportivas que permite a jugadores (PLAYER) reservar canchas, crear retos para encontrar rivales, y gestionar sus partidos. El admin tiene una vista separada para administrar canchas y reservas.

### Arquitectura General

```
retico_app/
├── app/                     # Expo Router - Navegación y rutas
│   ├── (app)/              # Rutas protegidas (requieren auth)
│   │   ├── (admin-tabs)/   # Tabs para administradores
│   │   ├── (player-tabs)/  # Tabs para jugadores
│   │   ├── courts/         # Gestión de canchas
│   │   ├── reservations/   # Flujo de reservación
│   │   ├── profile/        # Perfil del usuario
│   │   ├── settings/       # Configuraciones
│   │   └── support/        # Soporte
│   ├── (auth)/             # Flujo de autenticación
│   ├── (onboarding)/       # Onboarding inicial
│   └── new-reservation/    # Flujo de nueva reserva
├── src/
│   ├── components/         # Componentes UI reutilizables
│   │   ├── layout/        # Header, layouts
│   │   └── ui/            # Button, Card, Input, etc.
│   ├── datasources/       # Capa de datos
│   │   ├── repositories/  # Implementación de repositorios
│   │   └── supabase/      # Datasources de Supabase
│   ├── features/          # Módulos de funcionalidad
│   │   ├── auth/          # Autenticación
│   │   ├── courts/        # Canchas
│   │   ├── messages/      # Chat
│   │   ├── payments/      # Pagos (Paywall)
│   │   ├── profile/       # Perfil de usuario
│   │   ├── proposals/     # Retos y postulaciones
│   │   ├── reservations/  # Reservaciones
│   │   └── ...
│   ├── hooks/             # Hooks globales
│   ├── lib/               # Configuración de librerías
│   │   ├── react-query/   # Configuración React Query
│   │   └── supabase/      # Cliente Supabase
│   ├── store/             # Zustand stores
│   ├── styles/            # Tema y estilos globales
│   ├── types/             # TypeScript types y entities
│   └── utils/             # Utilidades
└── docs/                   # Documentación del proyecto
```

---

## 🗺️ Flujo de Navegación del Jugador

### Tabs Principales (Player)

```
(player-tabs)/
├── home          → Mapa de Canchas y Exploración
├── proposals     → Feed de Retos (RetosScreen)
├── messages      → Conversaciones y Chat
└── reservations  → Mis Reservaciones
```

### Flujo 1: Explorar y Reservar Cancha

```
[home] → Ver mapa/lista de canchas
   ↓
[courts/[courtId]] → Ver detalle de cancha
   ↓
[courts/[courtId]-reserve] → Seleccionar fecha/hora
   ↓
[reservations/select-court] → Confirmar cancha
   ↓
[reservations/select-date] → Seleccionar fecha
   ↓
[reservations/select-time] → Seleccionar hora
   ↓
[reservations/confirm] → Confirmar y pagar
   ↓
[reservations] → Ver en lista de reservaciones
```

### Flujo 2: Crear Reto (Buscar Rival)

```
[reservations/confirm] → Al crear reserva, marcar "Necesito rival"
   ↓
Se crea RETO automáticamente en tabla `retos`
   ↓
[proposals] → Reto visible en tab "Mis Retos"
   ↓
Otros jugadores ven el reto en tab "Retos"
```

### Flujo 3: Postularse a un Reto

```
[proposals] → Feed de retos disponibles
   ↓
[proposals/[id]] → Ver detalle del reto
   ↓
Tap "Postularse" → ApplyModal (seleccionar jugadores)
   ↓
Organizador ve postulación en [proposals/[id]/participants]
   ↓
Si acepta → Chat habilitado entre participantes
```

---

## 📱 Módulos Principales

### 1. Autenticación (`features/auth/`)

**Pantallas:**
- `login.tsx` - Login con email/contraseña o Google
- `register.tsx` - Registro de nuevo usuario
- `recover.tsx` - Recuperar contraseña
- `reset-password.tsx` - Resetear contraseña

**Store:** `authStore.ts`
- Estado: user, isAuthenticated, isLoading
- Acciones: login, logout, refreshSession

**Funcionalidades:**
- ✅ Login con email/contraseña
- ✅ Login con Google (Supabase Auth)
- ✅ Registro de usuarios
- ✅ Recuperación de contraseña
- ✅ Persistencia de sesión

---

### 2. Canchas (`features/courts/`)

**Pantallas:**
- `[courtId].tsx` - Detalle de cancha
- `[courtId]-reserve.tsx` - Reservar cancha
- `[courtId]-ratings.tsx` - Ratings de la cancha
- `[courtId]-comments.tsx` - Comentarios
- `create.tsx` - Crear cancha (Admin)
- `[courtId]/edit.tsx` - Editar cancha (Admin)

**Servicios:**
- `courts.service.ts` - CRUD de canchas
- `favorite_courts.service.ts` - Favoritos del usuario

**Funcionalidades:**
- ✅ Listado de canchas con mapa
- ✅ Detalle con fotos, horarios, precios
- ✅ Sistema de ratings y comentarios
- ✅ Canchas favoritas
- ✅ Filtro por deporte y ubicación

---

### 3. Reservaciones (`features/reservations/`)

**Pantallas:**
- `reservations.tsx` - Lista de mis reservaciones
- `[id].tsx` - Detalle de reservación
- `select-court.tsx` - Paso 1: Seleccionar cancha
- `select-date.tsx` - Paso 2: Seleccionar fecha
- `select-time.tsx` - Paso 3: Seleccionar horario
- `confirm.tsx` - Paso 4: Confirmar y opciones

**Hooks (React Query):**
- `useReservations.ts` - Lista y detalle de reservas
- `useNewReservationFlow.ts` - Flujo de creación

**Servicios:**
- `reservations.service.ts` - CRUD completo

**Funcionalidades:**
- ✅ Crear reservación con flujo paso a paso
- ✅ Ver mis reservaciones con filtros
- ✅ Cancelar reservación
- ✅ Ver detalle de reservación
- ✅ Marcar "Necesito rival" → Crear reto

---

### 4. Retos y Postulaciones (`features/proposals/`)

**Pantallas:**
- `RetosScreen.tsx` - Feed principal con tabs:
  - "Retos" - Feed de retos disponibles
  - "Mis Retos" - Retos creados por el usuario
  - "Postulados" - Retos donde se postuló
- `ProposalDetailScreen.tsx` - Detalle del reto
- `ProposalParticipantsScreen.tsx` - Gestión de postulantes

**Componentes Principales:**
- `ChallengeCard.tsx` - Tarjeta de reto en feed
- `ChallengeFilters.tsx` - Filtros (deporte, distancia, favoritas)
- `ChallengeEmptyState.tsx` - Estados vacíos contextuales
- `ApplyModal.tsx` - Modal para postularse
- `EditPlayersModal.tsx` - Editar jugadores confirmados
- `PlayerProgressBar.tsx` - Progreso visual de cupos

**Hooks (React Query):**
- `useChallengesFeed.ts` - Feed infinito con filtros
- `useChallengeDetail.ts` - Detalle de un reto
- `useApplicationMutations.ts` - Postularse, cancelar

**Servicios:**
- `challenges.service.ts` - Feed, detalle, creación
- `applications.service.ts` - CRUD de postulaciones
- `notifications.service.ts` - Notificaciones push

**Funcionalidades:**
- ✅ Feed infinito con skeleton loaders
- ✅ Sistema de tabs (Retos / Mis Retos / Postulados)
- ✅ Filtros: deporte, distancia, favoritas
- ✅ Postulación con selección de jugadores
- ✅ Gestión de postulantes (aceptar/rechazar)
- ✅ Estados vacíos contextuales (variantes)
- ✅ Animaciones y transiciones

---

### 5. Mensajes (`features/messages/`)

**Pantallas:**
- `index.tsx` - Lista de conversaciones
- `[id].tsx` - Chat individual

**Funcionalidades:**
- ✅ Lista de conversaciones
- ✅ Chat en tiempo real
- ✅ Notificaciones de nuevos mensajes

---

### 6. Perfil (`features/profile/`)

**Pantallas:**
- `index.tsx` - Hub de perfil
- `player_profile.tsx` - Perfil del jugador
- `admin_profile.tsx` - Perfil del admin

**Funcionalidades:**
- ✅ Ver/editar información personal
- ✅ Cambiar foto de perfil
- ✅ Configurar notificaciones
- ⚠️ Agregar canchas favoritas (pendiente enlace desde retos)

---

## 🔄 Integración entre Módulos

### Reservaciones → Retos

```typescript
// Al crear reservación con needsOpponent = true:
1. Se crea registro en tabla `reservas` con rsv_necesita_rival = 'SI'
2. Se crea registro en tabla `retos` vinculado por rsv_reto
3. El reto aparece en feed de RetosScreen
```

### Retos → Mensajes

```typescript
// Cuando el organizador acepta postulación:
1. Se actualiza match_application.status = 'ACCEPTED'
2. Se habilita chat entre organizador y postulante
3. Ruta: /(app)/(player-tabs)/messages/${applicationId}
```

### Canchas Favoritas → Filtro de Retos

```typescript
// ChallengesService.getChallengeFeed() filtra por favoritas:
if (filters.favoriteCourtsOnly && currentUserId) {
  const favorites = await FavoriteCourtsDatasource.getByUserId(currentUserId);
  // Filtra retos cuya cancha esté en favoritas
}
```

---

## 📊 Tecnologías y Patrones

### Stack Técnico

| Capa | Tecnología |
|------|------------|
| Framework | Expo SDK 51 + React Native |
| Navegación | Expo Router (file-based) |
| Estado Global | Zustand |
| Data Fetching | React Query (TanStack) |
| Backend | Supabase (PostgreSQL + Auth + Realtime) |
| Validación | Zod Schemas |
| UI Components | Custom components + Lucide Icons |
| Animaciones | React Native Animated (built-in) |

### Patrones de Arquitectura

1. **Feature-based Structure**
   - Cada módulo en `features/` es autónomo
   - Contiene: screens, components, hooks, services, types

2. **Repository Pattern**
   - Datasources para acceso a datos (Supabase)
   - Repositories para lógica de dominio
   - Services para orquestación

3. **React Query para Server State**
   - Queries con cache y revalidación
   - Mutations con optimistic updates
   - Query keys estructuradas para invalidación granular

4. **Zustand para UI State**
   - Filtros, tabs, estados de modal
   - Persistencia selectiva con middleware

---

## ⚠️ Áreas de Mejora Identificadas

### Alta Prioridad

1. **Perfil → Canchas Favoritas**
   - Necesita flujo claro para agregar favoritas desde feed de retos
   - ChallengeEmptyState tiene variante "no_favorites" pero falta el link

2. **Errores en ProfileScreens**
   - Imports rotos a módulos que no resuelven
   - Posible problema de path aliases

3. **Geolocalización**
   - Filtro de distancia funciona pero requiere permisos
   - UX podría mejorar cuando usuario niega permisos

### Media Prioridad

4. **Optimización de Queries**
   - `getChallengeFeed()` hace múltiples Promise.all
   - Podría usar joins de Supabase para reducir round-trips

5. **Push Notifications**
   - NotificationsDatasource existe pero integración parcial
   - Falta registro de device token

6. **Pagos**
   - Módulo `payments/` existe pero no integrado
   - Paywall básico implementado

### Baja Prioridad

7. **Testing**
   - Sin cobertura de tests automatizados
   - Agregar tests unitarios para services y hooks

8. **i18n**
   - Todo el texto está hardcodeado en español
   - Considerar react-i18next para multi-idioma

---

## 📈 Estado Actual por Módulo

| Módulo | Estado | Completitud |
|--------|--------|-------------|
| Auth | ✅ Funcional | 95% |
| Canchas | ✅ Funcional | 90% |
| Reservaciones | ✅ Funcional | 90% |
| **Retos** | ✅ Funcional | 85% |
| Mensajes | ✅ Funcional | 80% |
| Perfil | ⚠️ Con errores | 75% |
| Pagos | ⚠️ Parcial | 40% |
| Notificaciones | ⚠️ Parcial | 50% |

---

## 🎯 Próximos Pasos Recomendados

1. **Corregir errores de Profile** - Resolver imports rotos
2. **Integrar Favoritas en flujo de Retos** - Link desde empty state
3. **Completar Push Notifications** - Device registration + triggers
4. **Integrar Pagos** - Flujo de pago al confirmar reserva
5. **Agregar Tests** - Comenzar por services críticos
6. **Documentar API** - Endpoints de Supabase usados

---

## 📚 Documentación Relacionada

- [ESTANDARES.md](./ESTANDARES.md) - Estándares de código
- [RESERVATIONS_MODULE.md](./RESERVATIONS_MODULE.md) - Detalle del módulo de reservas
- [ANALISIS_COMPLETO_RETOS.md](./ANALISIS_COMPLETO_RETOS.md) - Detalle del módulo de retos
- [proposals-player.md](./proposals-player.md) - Especificación de propuestas
