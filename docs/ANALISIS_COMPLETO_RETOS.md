***REMOVED*** Análisis Completo del Módulo de Retos y Postulaciones

**Fecha de Análisis:** 24 de enero de 2026  
**Última Actualización:** 27 de enero de 2026  
**Estado Actual:** Módulo funcional con gestión de jugadores y notificaciones implementadas  
**Desarrollador:** GitHub Copilot

---

***REMOVED******REMOVED*** 📌 Resumen Ejecutivo

El módulo de **Retos y Postulaciones** permite a los usuarios crear retos deportivos (cuando necesitan contrincante en una reserva) y a otros jugadores postularse a esos retos. El sistema actual está funcional pero requiere mejoras significativas en UX, filtros, gestión de jugadores y visualización de estados.

***REMOVED******REMOVED******REMOVED*** Conceptos Clave

- **RETO (Challenge):** Se crea automáticamente cuando una reserva tiene `rsv_necesita_rival = 'SI'`. Almacenado en tabla `retos` vinculado por `reservas.rsv_reto → retos.rto_id`.
- **POSTULACIÓN (Application):** Cuando un usuario aplica a un reto. Almacenado en tabla `reto_postulaciones`.
- **Organizador/Coordinador:** Usuario que creó la reserva y el reto.
- **Postulante:** Usuario que se postula a un reto existente.

---

***REMOVED******REMOVED*** 📂 Estructura del Módulo

```
src/features/proposals/
├── applications/                ***REMOVED*** Lógica de postulaciones
│   └── applications.service.ts  ***REMOVED*** CRUD de postulaciones
├── challenges/                  ***REMOVED*** Lógica de retos
│   └── challenges.service.ts    ***REMOVED*** Feed, detalle, creación de retos
├── components/                  ***REMOVED*** Componentes UI reutilizables
│   ├── ApplyModal.tsx          ***REMOVED*** Modal para postularse (con stepper de jugadores)
│   ├── ChallengeCard.tsx       ***REMOVED*** Tarjeta de reto en el feed
│   ├── ChallengeCardSkeleton.tsx ***REMOVED*** Skeleton loader para cards
│   ├── ChallengeFilters.tsx    ***REMOVED*** Filtros del feed (estado, deporte, distancia, favoritas)
│   ├── ChallengeEmptyState.tsx ***REMOVED*** Estado vacío con variantes contextuales
│   ├── EditPlayersModal.tsx    ***REMOVED*** Modal para editar jugadores confirmados
│   ├── FAB.tsx                 ***REMOVED*** Botón flotante "Crear"
│   ├── ProposalDetailHeader.tsx ***REMOVED*** Header del detalle
│   ├── ParticipantRow.tsx      ***REMOVED*** Fila de participante con acciones
│   ├── PlayerProgressBar.tsx   ***REMOVED*** Barra de progreso de jugadores
│   ├── OrganizerCard.tsx       ***REMOVED*** Tarjeta del organizador
│   ├── LocationCard.tsx        ***REMOVED*** Tarjeta de ubicación (cancha)
│   ├── ProposalSection.tsx     ***REMOVED*** Sección genérica
│   ├── SuccessModal.tsx        ***REMOVED*** Modal de éxito
│   └── index.ts                ***REMOVED*** Exports públicos
├── hooks/                       ***REMOVED*** React Query hooks
│   ├── useChallengesFeed.ts    ***REMOVED*** Feed infinito con filtros
│   ├── useChallengeDetail.ts   ***REMOVED*** Detalle de un reto
│   ├── useApplicationMutations.ts ***REMOVED*** Mutations: apply, cancel
│   ├── useLocation.ts          ***REMOVED*** Geolocalización para filtros
│   ├── useProposalMutations.ts ***REMOVED*** Mutations de propuestas
│   └── index.ts                ***REMOVED*** Exports públicos
├── screens/                     ***REMOVED*** Pantallas principales
│   ├── RetosScreen.tsx         ***REMOVED*** 🎯 PRINCIPAL: Feed de retos con tabs
│   ├── ProposalDetailScreen.tsx ***REMOVED*** Detalle de reto/propuesta
│   ├── ProposalParticipantsScreen.tsx ***REMOVED*** Gestión de postulantes
│   ├── CreateProposalScreen.tsx ***REMOVED*** Crear nueva propuesta/reto
│   └── index.ts                ***REMOVED*** Exports públicos
├── services/
│   └── notifications.service.ts ***REMOVED*** Notificaciones push
├── shared/                      ***REMOVED*** Código compartido
│   ├── types.ts                ***REMOVED*** ViewModels, filtros, enums
│   ├── mappers.ts              ***REMOVED*** Entity → ViewModel
│   └── rules.ts                ***REMOVED*** Reglas de negocio
└── utils/
    ├── geo.ts                  ***REMOVED*** Cálculo de distancias
    └── proposalMappers.ts      ***REMOVED*** Mappers (deprecated)
```

---

***REMOVED******REMOVED*** 🖼️ Pantallas del Módulo

***REMOVED******REMOVED******REMOVED*** 1. **RetosScreen.tsx** - Pantalla Principal del Feed

**Ubicación:** `src/features/proposals/screens/RetosScreen.tsx`

**Propósito:**  
Pantalla principal donde los usuarios ven todos los retos disponibles cerca de su ubicación.

**Funcionalidades Principales:**

1. **Feed Infinito de Retos**
   - Hook: `useChallengesFeed()` con paginación infinita
   - Renderiza: `ChallengeCard` por cada reto
   - Infinite scroll: `onEndReached` + `fetchNextPage`
   - RefreshControl para pull-to-refresh

2. **Sistema de Filtros**
   - Componente: `ChallengeFilters`
   - Filtros disponibles:
     - **Estado:** Todos / Abiertos / Mis retos / Postulados
     - **Deporte:** Dropdown con todos los deportes
     - **Distancia:** 2km, 5km, 10km, 20km (requiere ubicación)
     - **Favoritas:** Toggle para mostrar solo canchas favoritas

3. **Acciones del Usuario**
   - Click en tarjeta → `handleChallengePress` → Navega a detalle (`/(app)/(player-tabs)/proposals/${id}`)
   - Botón "Postularse" en tarjeta → Abre `ApplyModal`
   - FAB (+) → Navega a `/(app)/reservations/select-court` (crear nueva reserva)

4. **Modales**
   - `ApplyModal`: Permite ingresar cantidad de jugadores que trae
   - `SuccessModal`: Confirmación de postulación enviada

**Hooks Utilizados:**
- `useChallengesFeed`: Feed principal con filtros
- `useChallengeDetail`: Detalle del reto seleccionado para el modal
- `useApplicationMutations`: Mutaciones de postulación (apply)
- `useLocation`: Geolocalización para filtro de distancia

**Estado Actual:**
- ✅ Funcional con filtros básicos
- ✅ Infinite scroll implementado
- ⚠️ Filtros con UI básica, necesita mejoras visuales
- ⚠️ Falta integración con perfil para favoritas
- ⚠️ Falta sistema de tabs (Todos / Mis retos / Postulaciones)

---

***REMOVED******REMOVED******REMOVED*** 2. **ProposalDetailScreen.tsx** - Detalle de Reto

**Ubicación:** `src/features/proposals/screens/ProposalDetailScreen.tsx`

**Propósito:**  
Muestra todos los detalles de un reto específico y permite postularse o gestionar postulaciones.

**Funcionalidades Principales:**

1. **Información del Reto**
   - Componente: `ProposalDetailHeader` (deporte, fecha/hora, estado)
   - Componente: `LocationCard` (cancha, dirección, mapa)
   - Componente: `OrganizerCard` (info del coordinador)
   - Sección: Descripción/mensaje del reto (`rto_mensaje`)

2. **Información de Jugadores**
   - Cupos confirmados vs. máximo de jugadores
   - Precio por hora de la cancha
   - Fecha de expiración del reto

3. **Acciones Contextuales (según rol)**

   **Si es Organizador:**
   - Botón "Ver solicitudes" → Navega a `ProposalParticipantsScreen`
   
   **Si es Postulante (no aplicado):**
   - Botón "Postularme" → Ejecuta mutation `apply()`
   - Validaciones:
     - Reto no expirado
     - Cupos disponibles
     - No es el organizador
   
   **Si ya se postuló:**
   - Badge "Ya te postulaste" con estado de la postulación
   - Botón "Cancelar postulación"
   
   **Si el reto está completo/expirado/cancelado:**
   - Indicadores visuales con iconos y mensajes

4. **Navegación a Chat**
   - Función: `handleContactOrganizer()`
   - Si tiene postulación → `/(app)/(player-tabs)/messages/${applicationId}`
   - Si no → `/(app)/(player-tabs)/messages`

**Hooks Utilizados:**
- `useProposalDetailQuery`: Carga detalle completo del reto
- `useProposalMutations`: apply, cancelApplication

**Estado Actual:**
- ✅ Funcional con todas las validaciones
- ✅ Manejo de estados (expirado, completo, cancelado)
- ⚠️ No muestra contador de jugadores actual vs. necesario de forma prominente
- ⚠️ Falta mensaje predispuesto para chat con coordinador
- ⚠️ No muestra el mensaje/descripción del reto en el card del feed

---

***REMOVED******REMOVED******REMOVED*** 3. **ProposalParticipantsScreen.tsx** - Gestión de Postulantes

**Ubicación:** `src/features/proposals/screens/ProposalParticipantsScreen.tsx`

**Propósito:**  
Permite al organizador gestionar las postulaciones a su reto (aceptar/rechazar).

**Funcionalidades Principales:**

1. **Resumen de Participantes**
   - Componente: `SummaryStats`
   - Confirmados: `confirmedCount / maxPlayers`
   - Pendientes: `pendingCount`

2. **Listas de Participantes**
   - **Confirmados:**
     - Componente: `ParticipantRow` con badge "Confirmado"
     - Acción: Navegación a chat con aplicante
   
   - **Pendientes:**
     - Componente: `ParticipantRow` con acciones de aceptar/rechazar
     - Botón "Aceptar" → Mutation `acceptApplication()`
     - Botón "Rechazar" → Mutation `rejectApplication()`

3. **Validaciones**
   - Solo organizador puede acceder
   - Cupos disponibles antes de aceptar
   - Confirmaciones con `Alert` antes de acciones

4. **Navegación a Chat (PR2)**
   - Usa `applicationId` para abrir conversación directa
   - Ruta: `/(app)/(player-tabs)/messages/${applicationId}`

**Hooks Utilizados:**
- `useProposalParticipantsQuery`: Carga listas de postulantes
- `useProposalMutations`: acceptApplication, rejectApplication

**Estado Actual:**
- ✅ Funcional con gestión completa
- ✅ Integración con chat
- ⚠️ No permite editar cantidad de jugadores confirmados manualmente
- ⚠️ Falta validación de cupo máximo alcanzado para cerrar reto automáticamente

---

***REMOVED******REMOVED******REMOVED*** 4. **CreateProposalScreen.tsx** - Crear Reto

**Ubicación:** `src/features/proposals/screens/CreateProposalScreen.tsx`

**Propósito:**  
Permite crear una nueva propuesta/reto desde cero.

**Funcionalidades Principales:**

1. **Formulario de Creación**
   - Selección de deporte (chips)
   - Selección de cancha (dropdown con canchas disponibles)
   - Fecha y hora de inicio/fin
   - Número máximo de jugadores
   - Descripción/mensaje (`rto_mensaje`)
   - Fecha de expiración (por defecto: 24h antes del partido)

2. **Validación en Tiempo Real**
   - Hook: `useCreateProposalMutation`
   - Objeto `validationErrors` con mensajes por campo
   - Botón "Crear" deshabilitado si `!isValid`

3. **Creación Atómica**
   - Service: `ProposalsService.create()`
   - Crea reserva + challenge en una transacción
   - Rollback automático si falla

4. **Modal de Éxito**
   - Componente: `SuccessModal`
   - Resetea formulario y navega de vuelta

**Hooks Utilizados:**
- `useCreateProposalMutation`: Gestión completa del formulario

**Estado Actual:**
- ✅ Funcional con validaciones
- ✅ Integración Supabase completa
- ⚠️ Campos `skillLevel` y `format` eliminados (no existen en BD)
- ⚠️ No está conectado al flujo principal (usuarios deben crear reserva primero)

---

***REMOVED******REMOVED******REMOVED*** 5. **ProposalsScreen.tsx** - Feed Legacy

**Ubicación:** `src/features/proposals/screens/ProposalsScreen.tsx`

**Propósito:**  
Versión legacy del feed de propuestas. Similar a `RetosScreen` pero con nomenclatura antigua.

**Estado:** LEGACY - Se mantiene por compatibilidad pero debe deprecarse en favor de `RetosScreen`.

---

***REMOVED******REMOVED*** 🔧 Componentes Principales

***REMOVED******REMOVED******REMOVED*** **ChallengeCard.tsx** - Tarjeta de Reto en el Feed

**Propósito:** Muestra un reto en el feed de manera compacta.

**Información Mostrada:**
- Badge de deporte (con ícono)
- Badges de estado: Expirado / Expira pronto / Estado del reto
- Nombre de la cancha
- Fecha y hora (formato: "Lun, 27 Ene • 10:00 - 12:00")
- Distancia (si filtro geo está activo)
- **Contador de jugadores:** `{playersConfirmed}/{maxPlayers} jugadores` (⚠️ **DEPRECATED**)
- Avatar y nombre del organizador
- Botón "Postularse" (solo si `canApply`)

**Funciones Clave:**
- `formatDate()`: Formatea fecha a "Lun, 27 Ene"
- `formatTime()`: Extrae HH:mm de timestamp
- Validación: `canApply` = no expirado + no es organizador + estado OPEN + cupos disponibles

**Estado Actual:**
- ✅ Funcional con toda la información
- ⚠️ **Contador `0/2 jugadores` debe eliminarse** (gestión manual)
- ⚠️ **Falta mostrar mensaje/descripción del reto** (`rto_mensaje`)
- ⚠️ **Falta call-to-action más prominente** para motivar el click

---

***REMOVED******REMOVED******REMOVED*** **ChallengeFilters.tsx** - Sistema de Filtros

**Propósito:** Barra de filtros horizontales para el feed.

**Filtros Disponibles:**

1. **Status Chips (horizontal scroll):**
   - Todos (grid-outline)
   - Abiertos (lock-open-outline)
   - Mis retos (person-outline)
   - Postulados (hand-left-outline)

2. **Sport Filter (horizontal scroll):**
   - "Todos los deportes"
   - Chips por cada deporte disponible

3. **Distance Filter (horizontal scroll):**
   - Requiere permiso de ubicación
   - Opciones: 2km, 5km, 10km, 20km
   - Botón "Pedir ubicación" si no está habilitada

4. **Favorites Filter:**
   - Toggle "Solo favoritas"
   - Vinculado con `FavoriteCourtsDatasource`

**Estado Actual:**
- ✅ Funcional con todos los filtros
- ⚠️ **UI básica, necesita diseño mejorado** con theme/styles
- ⚠️ **Filtro de favoritas no redirige a perfil** si no hay favoritas
- ⚠️ Falta integración visual con sistema de diseño

---

***REMOVED******REMOVED******REMOVED*** **ApplyModal.tsx** - Modal de Postulación

**Propósito:** Permite al usuario especificar cuántos jugadores trae al postularse.

**Información Mostrada:**
- Nombre de la cancha
- Fecha y hora del reto
- Cupos disponibles (`playersNeeded`)

**Controles:**
- Stepper (+ / -) para cantidad de jugadores
- Input numérico editable
- Validación: `1 <= playersCount <= availableSpots`

**Botones:**
- "Postularse" (disabled si inválido o loading)
- "Cancelar"

**Estado Actual:**
- ✅ Funcional con validaciones
- ⚠️ **Campo `playersCount` no se guarda en BD** (falta columna `rtp_cantidad_jugadores`)
- ⚠️ **Falta mensaje recordatorio:** "Recuerda decirle al administrador cuántos jugadores traes"

---

***REMOVED******REMOVED*** 🪝 Hooks Principales

***REMOVED******REMOVED******REMOVED*** **useChallengesFeed.ts** - Feed Infinito con Filtros

**Propósito:** Hook principal para el feed de retos con paginación infinita.

**Parámetros:**
- `currentUserId`: ID del usuario actual
- `enabled`: Habilitar/deshabilitar query
- `pageSize`: Tamaño de página (default: 20)

**Estado Interno:**
- `statusFilter`: ChallengeStatusFilter
- `sportFilter`: SportFilterValue
- `distanceFilter`: DistanceFilterValue
- `favoritesOnly`: boolean
- `userLocation`: Coordinates | null

**Query:**
- `useInfiniteQuery` con key `["challenges-feed", filters, geoFilter]`
- Service: `ChallengesService.getChallengeFeed()`
- Paginación: `getNextPageParam` basado en `hasMore`

**Retorno:**
- `challenges`: Array flat de todos los retos
- `sports`: Lista de deportes para filtro
- `filters`: Estado actual de filtros
- `isLoading`, `isRefetching`, `isFetchingNextPage`: Estados de carga
- `hasNextPage`: Booleano para infinite scroll
- Setters: `setStatusFilter`, `setSportFilter`, etc.
- Acciones: `refetch()`, `fetchNextPage()`, `resetFilters()`

**Estado Actual:**
- ✅ Funcional con paginación infinita
- ✅ Filtros geo funcionando
- ⚠️ No filtra por fecha de expiración automáticamente

---

***REMOVED******REMOVED******REMOVED*** **useApplicationMutations.ts** - Mutaciones de Postulación

**Propósito:** Gestiona las mutaciones de postulaciones (aplicar, cancelar).

**Mutations:**

1. **apply(playersCount: number)**
   - Service: `ApplicationsService.applyToChallenge()`
   - Invalidaciones: `["challenges-feed"]`, `["challenge-detail"]`
   - Callback: `onApplySuccess()`

2. **cancel(applicationId: number)**
   - Service: `ApplicationsService.cancelApplication()`
   - Invalidaciones: `["challenges-feed"]`, `["challenge-detail"]`
   - Callback: `onCancelSuccess()`

**Estados:**
- `isApplying`: Booleano de carga para apply
- `isCancelling`: Booleano de carga para cancel

**Estado Actual:**
- ✅ Funcional con invalidaciones correctas
- ⚠️ **playersCount no se persiste** (falta columna en BD)

---

***REMOVED******REMOVED*** 🎯 Servicios (Business Logic)

***REMOVED******REMOVED******REMOVED*** **ChallengesService** - Lógica de Retos

**Ubicación:** `src/features/proposals/challenges/challenges.service.ts`

**Funciones Principales:**

***REMOVED******REMOVED******REMOVED******REMOVED*** `getChallengeFeed(filters, currentUserId, pagination, geoFilter)`

**Propósito:** Obtiene el feed de retos con filtros complejos.

**Lógica:**

1. **Filtro por estado:**
   - `"all"`: Todos los retos no expirados
   - `"open"`: Solo estado OPEN
   - `"my_challenges"`: Retos donde soy el organizador (bookerId)
   - `"applied"`: Retos donde me postulé

2. **Filtro por deporte:**
   - Si `sportId !== null` → filtra por deporte

3. **Filtro por favoritas:**
   - Si `favoriteCourtsOnly === true`:
     - Obtiene favoritos de `FavoriteCourtsDatasource.getByUserId()`
     - Filtra retos cuya `courtId` esté en favoritos
     - Si no hay favoritos → log warning + retorna array vacío

4. **Enriquecimiento de datos:**
   - Por cada reto, hace join con:
     - `Reservation` (fecha, hora, precio)
     - `Court` (nombre, ubicación)
     - `Sport` (nombre)
     - `User` (organizador)
   - Cuenta postulaciones confirmadas
   - Calcula `playersNeeded = maxPlayers - confirmedCount`

5. **Cálculo de distancia:**
   - Si `geoFilter.userLocation` está presente:
     - Usa `calculateDistance()` de `geo.ts`
     - Filtra por `radiusKm`
     - Ordena por distancia ascendente

6. **Paginación:**
   - Aplica `slice(start, end)` según `page` y `pageSize`

**Retorno:**
```typescript
{
  challenges: ChallengeFeedItemVM[],
  total: number,
  page: number,
  pageSize: number,
  hasMore: boolean
}
```

**Estado Actual:**
- ✅ Funcional con todos los filtros
- ⚠️ **No filtra automáticamente retos expirados en `"all"`** (debe filtrarse)
- ⚠️ Performance: Hace joins individuales por cada reto (puede optimizarse)

---

***REMOVED******REMOVED******REMOVED******REMOVED*** `getChallengeDetail(challengeId, currentUserId)`

**Propósito:** Obtiene el detalle completo de un reto.

**Lógica:**

1. Obtiene challenge de `ChallengesDatasource`
2. Obtiene reserva vinculada
3. Obtiene court, sport, organizador (user)
4. Obtiene todas las postulaciones:
   - Separa en `confirmedApplications` (ACCEPTED)
   - Separa en `pendingApplications` (PENDING)
5. Verifica si el usuario actual tiene postulación (`userApplication`)
6. Calcula campos computados:
   - `isExpired = new Date() > new Date(expiresAt)`
   - `playersNeeded = maxPlayers - confirmedCount`

**Retorno:**
```typescript
{
  challenge: ChallengeDetailVM,
  userApplication: ApplicationVM | null
}
```

**Estado Actual:**
- ✅ Funcional con toda la información
- ⚠️ No valida si la reserva existe (puede fallar)

---

***REMOVED******REMOVED******REMOVED*** **ApplicationsService** - Lógica de Postulaciones

**Ubicación:** `src/features/proposals/applications/applications.service.ts`

**Funciones Principales:**

***REMOVED******REMOVED******REMOVED******REMOVED*** `applyToChallenge(input: ApplyToChallengeInput)`

**Parámetros:**
```typescript
{
  challengeId: number,
  userId: number,
  playersCount: number
}
```

**Lógica:**

1. Obtiene challenge y reserva
2. Verifica postulación existente
3. Cuenta postulaciones confirmadas
4. Valida con `canUserApply()`:
   - No es el organizador
   - Reto no expirado
   - No tiene postulación previa
   - Hay cupos disponibles (`confirmedCount + playersCount <= maxPlayers`)

5. Crea postulación con estado `PENDING`
6. **TODO:** Guardar `playersCount` (falta columna `rtp_cantidad_jugadores`)
7. Notifica al organizador: `notifyNewApplication()`

**Retorno:** `ApplicationVM` creada

**Estado Actual:**
- ✅ Funcional con validaciones
- ⚠️ **playersCount no se guarda** (falta columna en BD)
- ⚠️ **No actualiza contador de jugadores** (gestión manual pendiente)

---

***REMOVED******REMOVED******REMOVED******REMOVED*** `acceptApplication(applicationId)`

**Lógica:**

1. Obtiene postulación y challenge
2. Valida con `canAcceptApplication()`:
   - Solo el organizador puede aceptar
   - Postulación está en estado PENDING
   - Hay cupos disponibles

3. Actualiza postulación a estado `ACCEPTED`
4. Cuenta confirmados y calcula nuevo estado del reto:
   - Si `confirmedCount >= maxPlayers` → Actualiza challenge a `FULL`
5. Notifica al postulante: `notifyApplicationAccepted()`

**Retorno:** `ApplicationVM` actualizada

**Estado Actual:**
- ✅ Funcional con transición OPEN → FULL
- ⚠️ **No considera `playersCount` del postulante** (debe sumarse al contador)
- ⚠️ **No cierra el reto automáticamente** cuando se completa el cupo

---

***REMOVED******REMOVED******REMOVED******REMOVED*** `rejectApplication(applicationId)`

**Lógica:**

1. Actualiza postulación a estado `REJECTED`
2. Notifica al postulante: `notifyApplicationRejected()`

**Estado Actual:**
- ✅ Funcional

---

***REMOVED******REMOVED******REMOVED******REMOVED*** `cancelApplication(applicationId)`

**Lógica:**

1. Obtiene postulación
2. Actualiza a estado `CANCELLED`
3. Notifica al organizador: `notifyApplicationCancelled()`

**Estado Actual:**
- ✅ Funcional

---

***REMOVED******REMOVED*** 📊 ViewModels y Tipos

***REMOVED******REMOVED******REMOVED*** **ChallengeFeedItemVM** - Item del Feed

```typescript
{
  id: number;                    // rto_id
  reservationId: number;         // rsv_id
  status: ChallengeStatus;       // OPEN | FULL | CONFIRMED | CANCELLED
  isExpired: boolean;            // Calculado
  isExpiringSoon: boolean;       // Expira en < 24h
  maxPlayers: number;            // rto_max_jugadores
  playersConfirmed: number;      // Conteo de postulaciones ACCEPTED
  playersNeeded: number;         // maxPlayers - playersConfirmed
  date: string;                  // rsv_fecha
  startTime: string;             // rsv_hora_inicio
  endTime: string;               // rsv_hora_fin
  expiresAt: string;             // rto_expira_en
  courtId: number;
  courtName: string;
  courtAddress: string;
  sportId: number;
  sportName: string;
  organizerId: number;           // User.usr_id
  organizerName: string;
  organizerAvatar: string | null;
  distance?: number;             // km (solo si geo filter activo)
}
```

---

***REMOVED******REMOVED******REMOVED*** **ChallengeDetailVM** - Detalle Completo

```typescript
{
  id: number;
  status: ChallengeStatus;
  maxPlayers: number;
  playersConfirmed: number;      // Conteo manual/automático
  expiresAt: string;
  createdAt: string;
  description: string | null;    // rto_mensaje
  reservationId: number;
  date: string;
  startTime: string;
  endTime: string;
  pricePerHour: number;
  location: ChallengeLocationVM;
  sport: { id: number; name: string };
  organizer: ChallengeOrganizerVM;
  confirmedApplications: ApplicationVM[];
  pendingApplications: ApplicationVM[];
  isExpired: boolean;
  playersNeeded: number;
}
```

---

***REMOVED******REMOVED******REMOVED*** **ApplicationVM** - Postulación

```typescript
{
  id: number;                    // rtp_id
  challengeId: number;
  userId: number;
  firstName: string;
  lastName: string;
  profilePicture: string | null;
  phone: string | null;
  status: MatchStatus;           // PENDING | ACCEPTED | REJECTED | CANCELLED
  appliedAt: string;             // rtp_fecha
  playersCount?: number;         // ⚠️ NO EXISTE EN BD (falta rtp_cantidad_jugadores)
}
```

---

***REMOVED******REMOVED*** 🔍 Reglas de Negocio (Business Rules)

**Ubicación:** `src/features/proposals/shared/rules.ts`

***REMOVED******REMOVED******REMOVED*** **canUserApply()**

Valida si un usuario puede postularse a un reto.

**Validaciones:**
- ✅ No es el organizador
- ✅ Reto no expirado
- ✅ No tiene postulación previa (o está cancelada/rechazada)
- ✅ Hay cupos disponibles
- ⚠️ **No considera `playersCount` del postulante** (falta implementación)

**Retorno:**
```typescript
{
  canApply: boolean;
  reason?: string;
}
```

---

***REMOVED******REMOVED******REMOVED*** **canAcceptApplication()**

Valida si un organizador puede aceptar una postulación.

**Validaciones:**
- ✅ Usuario es el organizador
- ✅ Postulación está en estado PENDING
- ✅ Hay cupos disponibles

---

***REMOVED******REMOVED******REMOVED*** **getStatusAfterAccept()**

Determina el nuevo estado del reto después de aceptar una postulación.

**Lógica:**
```typescript
if (newConfirmedCount >= maxPlayers) {
  return ChallengeStatus.FULL;
}
return currentStatus; // Mantiene OPEN
```

**Estado Actual:**
- ✅ Funcional
- ⚠️ **No considera cerrar automáticamente** el reto cuando está FULL

---

***REMOVED******REMOVED******REMOVED*** **isExpired(expiresAt: string)**

Verifica si un reto expiró.

```typescript
return new Date() > new Date(expiresAt);
```

---

***REMOVED******REMOVED******REMOVED*** **calculateDefaultExpiration(date: string, time: string)**

Calcula la fecha de expiración por defecto (24h antes del partido).

```typescript
const matchDate = new Date(`${date}T${time}`);
const expirationDate = new Date(matchDate.getTime() - 24 * 60 * 60 * 1000);
return expirationDate.toISOString();
```

---

***REMOVED******REMOVED*** 🗺️ Utilidades Geo

**Ubicación:** `src/features/proposals/utils/geo.ts`

***REMOVED******REMOVED******REMOVED*** **calculateDistance()**

Calcula distancia entre dos coordenadas usando fórmula Haversine.

**Parámetros:**
```typescript
{
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
}
```

**Retorno:** Distancia en km (number)

---

***REMOVED******REMOVED******REMOVED*** **DISTANCE_FILTER_OPTIONS**

Constante con opciones de filtro de distancia:
```typescript
[
  { label: "2 km", value: 2 },
  { label: "5 km", value: 5 },
  { label: "10 km", value: 10 },
  { label: "20 km", value: 20 },
]
```

---

***REMOVED******REMOVED*** 🔔 Sistema de Notificaciones

**Ubicación:** `src/features/proposals/services/notifications.service.ts`

***REMOVED******REMOVED******REMOVED*** Funciones Disponibles:

1. **notifyNewApplication(organizerId, applicantName)**
   - Envía: "Nueva postulación de [nombre]"

2. **notifyApplicationAccepted(userId, challengeDetails)**
   - Envía: "Tu postulación fue aceptada"

3. **notifyApplicationRejected(userId, challengeDetails)**
   - Envía: "Tu postulación fue rechazada"

4. **notifyApplicationCancelled(organizerId, applicantName)**
   - Envía: "[nombre] canceló su postulación"

**Integración:** Usa `NotificationsDatasource.create()` para almacenar en BD.

---

***REMOVED******REMOVED*** 🐛 Problemas Identificados (Antes de Mejoras)

***REMOVED******REMOVED******REMOVED*** 1. **Base de Datos**


---

***REMOVED******REMOVED******REMOVED*** 2. **Feed de Retos**

❌ **Contador "0/2 jugadores" en ChallengeCard está deprecated**
- Impacto: Confunde al usuario, ya que la gestión será manual
- Solución: Eliminar del card

❌ **No se muestra el mensaje/descripción del reto en el card**
- Impacto: Usuarios no saben de qué trata el reto sin abrir detalle
- Solución: Agregar campo `rto_mensaje` en el card

❌ **Call-to-action no es claro**
- Impacto: Usuarios no entienden que deben tocar el card
- Solución: Diseño más prominente o botón explícito

---

***REMOVED******REMOVED******REMOVED*** 3. **Filtros**

❌ **UI de filtros es básica y poco atractiva**
- Impacto: Mala experiencia de usuario
- Solución: Rediseñar con theme/styles

❌ **Filtro de favoritas no redirige a perfil**
- Impacto: Si no hay favoritas, el feed queda vacío sin guía
- Solución: Modal o mensaje que redirija a perfil para agregar favoritas

❌ **No hay sistema de tabs en la pantalla**
- Impacto: Todos los filtros en una sola vista, difícil navegar
- Solución: Tabs/SegmentedTabs: "Todos" / "Mis Retos" / "Postulaciones"

---

***REMOVED******REMOVED******REMOVED*** 4. **Gestión de Jugadores**

❌ **Contador de jugadores es automático, debería ser manual**
- Impacto: Organizador no puede actualizar manualmente cuántos jugadores ya tiene
- Solución: Campo editable en detalle del reto (solo para organizador)

❌ **No se valida cupo máximo para cerrar el reto**
- Impacto: Reto sigue abierto aunque ya tenga suficientes jugadores
- Solución: Mensaje al organizador cuando alcanza cupo + cierre automático opcional

❌ **No aparece en dashboard del admin hasta cerrar el reto**
- Impacto: Cancha no sabe que el reto está listo
- Solución: Al completar cupo, marcar reserva como confirmada y visible en dashboard

---

***REMOVED******REMOVED******REMOVED*** 5. **Experiencia de Usuario**

❌ **Modal de postulación no tiene mensaje recordatorio**
- Impacto: Usuario no sabe que debe coordinar con el organizador
- Solución: Agregar texto: "Recuerda decirle al administrador cuántos jugadores traes"

❌ **No hay mensaje predispuesto para chat con coordinador**
- Impacto: Usuario no sabe qué decir al contactar
- Solución: Pre-rellenar mensaje: "Hola, me interesa postularme a tu reto del [fecha] en [cancha]"

❌ **Organizador y postulante ven lo mismo**
- Impacto: Confusión de roles
- Solución: Vistas diferenciadas según rol (organizador ve postulaciones, postulante ve detalles)

---

***REMOVED******REMOVED******REMOVED*** 6. **Estados del Reto**

❌ **Retos expirados siguen apareciendo en feed "Todos"**
- Impacto: Feed con retos obsoletos
- Solución: Filtrar automáticamente en `getChallengeFeed` cuando `status === "all"`

❌ **No hay auto-cierre cuando cupo está completo**
- Impacto: Reto sigue abierto aunque ya no necesite más jugadores
- Solución: Cambiar a estado CONFIRMED cuando `playersConfirmed >= maxPlayers`

---

***REMOVED******REMOVED*** 📝 MEJORAS PENDIENTES (LISTA DEL USUARIO)

> **Actualizado:** 24 de enero de 2026 - Implementaciones completadas ✅
> 
> **Última actualización UI:** 25 de enero de 2026 - Rediseño de tabs y colores ✅

***REMOVED******REMOVED******REMOVED*** 🎨 1. Mejora de Filtros

**Objetivo:** Rediseñar sistema de filtros con UI atractiva y funcional.

**Tareas:**

- [x] **Rediseñar ChallengeFilters con theme/styles** ✅
  - Ya usa `colors`, `spacing`, `typography` de theme
  - Chips horizontales con scroll para: deporte, distancia, favoritas
  - **Actualización:** Removidos chips de estado (ahora están en SegmentedTabs)

- [ ] **Implementar filtro de cercanía mejorado** (Futuro)
  - Slider visual para distancia (en lugar de chips)
  - Mapa preview de área de búsqueda
  - Mostrar cantidad de retos por rango de distancia

- [x] **Implementar filtro de deporte mejorado** ✅ (Actualizado 27-ene-2026)
  - Iconos de deportes en lugar de solo texto
  - Mapeo `SPORT_ICONS` con iconos de Ionicons para cada deporte
  - Función `getSportIcon()` con fuzzy matching para nombres de deportes
  - Multi-select opcional (varios deportes a la vez) - (Futuro)

- [ ] **Implementar filtro de favoritas con integración a perfil** (Futuro)
  - Si no hay favoritas:
    - Mostrar modal: "No tienes canchas favoritas. ¿Quieres agregar una?"
    - Botón "Ir a Perfil" → Navega a perfil donde puede agregar favoritas
  - Si hay favoritas:
    - Mostrar lista de canchas favoritas en un panel lateral/modal
    - Permitir ver/editar favoritas desde filtros

---

***REMOVED******REMOVED******REMOVED*** 📑 2. Sistema de Tabs en RetosScreen

**Objetivo:** Separar el feed en tabs deslizables para mejor organización.

**Tareas:**

- [x] **Implementar SegmentedTabs para navegación principal** ✅ (Actualizado 25-ene-2026)
  - Componente `SegmentedTabs` de `@/components/ui`
  - 3 tabs principales: "Retos" | "Mis Retos" | "Postulados"
  - Removidos chips de estado de ChallengeFilters (ahora en tabs)
  - Filtro "Abiertos" eliminado por solicitud del usuario

- [x] **Tab 1: "Retos"** ✅
  - Muestra: Todos los retos disponibles (estado OPEN, no expirados)
  - Filtros: Deporte, distancia, favoritas
  - No incluye retos propios ni donde ya se postuló

- [x] **Tab 2: "Mis Retos" con sub-tabs** ✅ (Actualizado 25-ene-2026)
  - Muestra: Retos donde el usuario es organizador
  - **Sub-tabs implementados:**
    - "Activos (X)" - Retos aún no expirados
    - "Vencidos (X)" - Retos ya expirados
  - Contadores dinámicos en cada sub-tab

- [x] **Tab 3: "Postulados"** ✅
  - Muestra: Retos donde el usuario se ha postulado
  - Incluye todos los estados de postulación

---

***REMOVED******REMOVED******REMOVED*** 🃏 3. Mejoras en ChallengeCard

**Objetivo:** Hacer el card más atractivo y claro para motivar interacción.

**Tareas:**

- [x] **Eliminar contador "0/2 jugadores" del card** ✅
  - Razón: Gestión será manual, no automática
  - Implementado: Removido contador de jugadores

- [x] **Agregar mensaje/descripción del reto en el card** ✅
  - Ubicación: Debajo de la información de cancha
  - Formato: Truncar a 2 líneas con estilo quote
  - Campo: `challenge.description` añadido a tipos y mapper

- [x] **Mejorar call-to-action (CTA)** ✅
  - Implementado `renderCTA()` contextual:
    - Si expirado: Badge "Expirado" gris
    - Si organizador: Botón "Ver postulaciones" con ícono
    - Si ya postulado: Badge verde "Ya te postulaste"
    - Si cupo completo: Badge "Cupo completo"
    - Si puede postularse: Botón primario "¡Postúlate!"
    - Default: "Ver detalles"

- [x] **Diferenciación visual según rol** ✅
  - Si es organizador: Badge "Tu reto" con estrella en esquina
  - Si ya se postuló: Badge verde "Ya te postulaste"
  - Si puede postularse: Botón primario "¡Postúlate!"

- [x] **Mejorar diseño general del card** ✅
  - Fecha/hora destacados en contenedor con fondo azul claro
  - Distancia mostrada como texto secundario bajo ubicación
  - Mensaje/descripción con estilo quote (borde lateral)
  - Sombras añadidas al card

- [x] **Actualizar colores de ChallengeCard** ✅ (Actualizado 25-ene-2026)
  - Contenedor fecha/hora: Cambiado de celeste a gris neutro (`colors.light.background.tertiary`)
  - Texto fecha: Color neutro (`colors.light.text.primary`)
  - Texto hora: Color secundario (`colors.light.text.secondary`)
  - CTAs: Todos los botones ahora usan estilo primario (fondo teal, texto blanco)
    - "Ver postulaciones" → Botón teal con texto blanco
    - "Ver detalles" → Botón teal con texto blanco

---

***REMOVED******REMOVED******REMOVED*** 👥 4. Gestión Manual de Jugadores

**Objetivo:** Permitir al organizador editar manualmente la cantidad de jugadores confirmados.

> ✅ **Actualizado 27-ene-2026:** Funcionalidad implementada usando columna existente `rto_jugadores_confirmados`.

**Tareas:**

- [x] **Agregar campo editable en ProposalDetailScreen (solo organizador)** ✅
  - Componente `EditPlayersModal` con stepper +/- para ajustar cantidad
  - Validación de mínimo (1) y máximo (maxPlayers)
  - Animaciones suaves
  - Mensaje de advertencia cuando está lleno

- [x] **Usar columna existente `rto_jugadores_confirmados` en tabla `retos`** ✅
  - La columna ya existe (INTEGER DEFAULT 1)
  - Servicio `updateConfirmedPlayers()` actualiza el valor
  - Hook `useProposalMutations.updatePlayers()` para la UI

- [x] **Mostrar progreso visual** ✅
  - Componente `PlayerProgressBar` con barra de progreso animada
  - Estados visuales: normal (teal), lleno (amarillo), confirmado (verde)
  - Muestra contador X/Y jugadores confirmados
  - Ícono de edición para organizador

- [x] **Mensaje cuando alcanza cupo máximo** ✅
  - Alert al guardar con cupo completo
  - Mensaje en barra de progreso: "¡Cupo completo! Confirma el reto para proceder."
  - Notificación enviada al organizador y admin de cancha

---

***REMOVED******REMOVED******REMOVED*** 🔒 5. Cierre Automático de Retos

**Objetivo:** Cerrar retos cuando se completa el cupo y hacerlos visibles en dashboard.

> ✅ **Actualizado 27-ene-2026:** Funcionalidad implementada con notificaciones.

**Tareas:**

- [x] **Validar cupo completo** ✅
  - Función `updateConfirmedPlayers()` en `challenges.service.ts`
  - Cambia automáticamente a estado FULL cuando `playersConfirmed >= maxPlayers`
  
- [x] **Ocultar del feed cuando está CONFIRMED** ✅
  - Filtro en `ChallengesService.getChallengeFeed()`
  - Los retos CONFIRMED solo se ven en "Mis Retos" y "Postulados"

- [x] **Actualizar reserva como confirmada** ✅
  - Función `confirmChallenge()` actualiza reserva a status ACCEPTED
  - Se ejecuta desde `useProposalMutations.confirmChallengeWithNotifications()`

- [x] **Notificar al admin de la cancha** ✅
  - `NotificationsDatasource.create()` con tipo "CHALLENGE_CONFIRMED"
  - Usa `court.adminId` para identificar al admin

- [x] **Mensaje al organizador** ✅
  - Notificación "CHALLENGE_FULL" cuando se llena el cupo
  - SuccessModal cuando confirma el reto

---

***REMOVED******REMOVED******REMOVED*** 💬 6. Integración Mejorada con Mensajes

**Objetivo:** Facilitar la comunicación entre organizador y postulantes.

> ✅ **Actualizado 27-ene-2026:** Mensaje inicial automático implementado.

**Tareas:**

- [x] **Mensaje predispuesto al contactar coordinador** ✅ (Actualizado 27-ene-2026)
  - Servicio `MessagesService.sendInitialContextMessage()` envía mensaje automático
  - Incluye: deporte, cancha, fecha del reto
  - Solo se envía si el chat no tiene mensajes previos
  - Mensaje: "📋 Conversación sobre reto: [detalles]. ¡Hola! Me interesa participar..."

- [x] **Card de contexto del reto en chat** ✅ (Actualizado 27-ene-2026)
  - Componente `ChallengeContextCard` al inicio del chat
  - Muestra: cancha, fecha, deporte, estado de postulación
  - Clickeable: navega al detalle del reto
  - Evita conversaciones sin contexto

- [x] **Recordatorio en ApplyModal** ✅
  - Texto: "Recuerda decirle al coordinador cuántos jugadores traes y coordinar los detalles del encuentro."
  - Ubicación: Debajo del stepper de jugadores, con estilo info box

---

***REMOVED******REMOVED******REMOVED*** 🎭 7. Diferenciación de Vistas Organizador vs. Postulante

**Objetivo:** Mostrar información relevante según el rol del usuario.

**Tareas:**

- [x] **Vista de Organizador en ProposalDetailScreen** ✅
  - Mostrar: Lista de postulaciones (pending + confirmed)
  - Acciones: Aceptar/Rechazar postulantes (ya implementado)
  - Botón principal: "Ver solicitudes"

- [x] **Vista de Postulante en ProposalDetailScreen** ✅
  - Mostrar: Detalles del reto (fecha, hora, cancha, mensaje)
  - Acciones: "Postularme" / "Cancelar Postulación"
  - Estados visuales: expirado, completo, confirmado, cancelado

- [x] **Condicionales en ChallengeCard** ✅
  - Si `isCurrentUserOrganizer`:
    - Mostrar badge "Tu reto"
    - CTA "Ver postulaciones" en lugar de "Postularse"
  - Si `hasApplied`:
    - Mostrar badge "Ya te postulaste" con ícono check

---

***REMOVED******REMOVED******REMOVED*** 🗃️ 8. Mejoras en Base de Datos

**Objetivo:** Agregar columnas faltantes para soportar nuevas funcionalidades.

**Tareas:**

- [ ] **Agregar columna `rtp_cantidad_jugadores` en `reto_postulaciones`**
  - Tipo: INTEGER
  - Default: 1
  - Descripción: Cantidad de jugadores que trae el postulante

- [ ] **Agregar columna `rto_jugadores_confirmados` en `retos`**
  - Tipo: INTEGER
  - Default: 0
  - Descripción: Contador manual de jugadores confirmados por el organizador

- [ ] **Migración de datos existentes**
  - Actualizar registros existentes con valores por defecto

---

***REMOVED******REMOVED******REMOVED*** 🧹 9. Limpieza y Refactorización

**Objetivo:** Eliminar código legacy y optimizar performance.

**Tareas:**

- [x] **Deprecar ProposalsScreen.tsx** ✅ (Eliminado 28-ene-2026)
  - Archivo eliminado: `src/features/proposals/screens/ProposalsScreen.tsx`
  - Export removido de `src/features/proposals/screens/index.ts`
  - Todas las rutas ahora apuntan a RetosScreen

- [x] **Optimizar getChallengeFeed()** ✅ (Revisado 28-ene-2026)
  - Analizado estructura actual - usa Promise.all para queries paralelas
  - Estructura funcional, mantiene buen performance
  - Oportunidades futuras: consolidar queries con joins de Supabase

- [x] **Eliminar hooks/componentes legacy no utilizados** ✅ (Eliminado 28-ene-2026)
  - **Hooks eliminados:**
    - `useProposalsList.ts` (reemplazado por `useChallengesFeed`)
    - `useProposals.ts` (usaba mocks)
    - `useProposalDetail.ts` (usaba mocks)
    - `useProposalParticipants.ts` (usaba mocks)
    - `useCreateProposal.ts` (usaba mocks)
  - **Componentes eliminados:**
    - `ProposalCard.tsx` (reemplazado por `ChallengeCard`)
    - `FilterChips.tsx` (reemplazado por `ChallengeFilters`)
  - **Index.ts actualizados:**
    - `screens/index.ts`: Removido export de ProposalsScreen
    - `components/index.ts`: Removido exports de ProposalCard, FilterChips y tipos
    - `hooks/index.ts`: Removido todos los hooks legacy

---

***REMOVED******REMOVED******REMOVED*** 🎨 10. Mejoras de UX/UI Generales

**Objetivo:** Mejorar la experiencia visual y de interacción.

**Tareas:**

- [x] **Animaciones de transición** ✅ (Implementado 25-ene-2026)
  - Componentes reutilizables creados en `@/components/ui/animations/`:
    - `FadeIn`: Animación de aparición con fade
    - `SlideUp`: Animación deslizamiento (ideal para modales)
    - `ScaleIn`: Animación de escala (ideal para badges, botones)
    - `StaggeredList`: Animación escalonada para listas
    - `getStaggerDelay`: Utilidad para calcular delay en FlatList
  - Aplicado: FadeIn en cards del feed con delay escalonado

- [x] **Skeleton loaders** ✅ (Implementado 25-ene-2026)
  - Componentes creados:
    - `Skeleton`: Componente base con animación shimmer
    - `SkeletonText`: Para simular líneas de texto
    - `ChallengeCardSkeleton`: Skeleton específico para cards de retos
  - Aplicado: Mostrar 4 skeleton cards durante carga inicial

- [x] **Pull-to-refresh mejorado** ✅ (Implementado 25-ene-2026)
  - Componente `RefreshHeader` creado
  - Mensaje "Actualizando retos..." durante refresh
  - Mensaje "¡Retos actualizados!" al completar
  - Animación de entrada/salida del header

- [x] **Empty states contextuales** ✅ (Completado 28-ene-2026)
  - ChallengeEmptyState refactorizado con sistema de variantes:
    - `EmptyStateVariant`: "default" | "no_results" | "no_favorites" | "no_nearby" | "my_challenges" | "applied"
  - Nueva configuración por variante con iconos, títulos y mensajes específicos:
    - **no_results**: "No hay resultados" - cuando hay filtros activos sin coincidencias
    - **no_favorites**: "Configura tus favoritas" - con botón "Agregar Favoritas"
    - **no_nearby**: "No hay retos cerca" - con botón "Ampliar búsqueda"
    - **my_challenges**: "No tienes retos" - invita a crear uno
    - **applied**: "Sin postulaciones" - invita a explorar retos
  - RetosScreen actualizado para usar variantes según contexto:
    - Detecta si filtro de favoritas activo → muestra `no_favorites`
    - Detecta si filtro de distancia activo → muestra `no_nearby`
    - Detecta tab "Mis Retos" → muestra `my_challenges`
    - Detecta tab "Postulados" → muestra `applied`
  - Botón "Ampliar búsqueda" limpia filtro de distancia

- [x] **Badge "Tu reto" reubicado** ✅ (Implementado 25-ene-2026)
  - Movido del contenido al header, junto a badges "Por vencer" y "Abierto"
  - Ahora usa componente Badge con variant="info"

---

***REMOVED******REMOVED*** 📊 Diagrama de Flujo de Retos

```
┌─────────────────────────────────────────────────────────────────┐
│                      USUARIO CREA RESERVA                       │
│                  (con rsv_necesita_rival = 'SI')                │
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│              SE CREA RETO AUTOMÁTICAMENTE                       │
│    - Estado: OPEN                                               │
│    - maxPlayers: Definido por organizador                       │
│    - playersConfirmed: 0                                        │
│    - expiresAt: 24h antes del partido                           │
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                   RETO APARECE EN FEED                          │
│    - Visible para todos (excepto organizador)                   │
│    - Filtrable por: deporte, distancia, favoritas               │
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      ▼
        ┌─────────────┴─────────────┐
        │                           │
        ▼                           ▼
┌───────────────┐          ┌────────────────┐
│ POSTULANTE    │          │ ORGANIZADOR    │
│ ve detalle    │          │ ve postulaciones│
└───────┬───────┘          └────────┬───────┘
        │                           │
        ▼                           ▼
┌───────────────┐          ┌────────────────┐
│ Se postula    │          │ Acepta/Rechaza │
│ (playersCount)│──────────▶│ postulantes    │
└───────────────┘          └────────┬───────┘
                                    │
                                    ▼
                          ┌─────────────────────┐
                          │ Actualiza contador  │
                          │ playersConfirmed    │
                          └─────────┬───────────┘
                                    │
                                    ▼
                          ┌─────────────────────┐
                          │ ¿Cupo completo?     │
                          └─────────┬───────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
                    ▼                               ▼
            ┌───────────────┐              ┌───────────────┐
            │ NO: Mantiene  │              │ SÍ: Cambia a  │
            │ estado OPEN   │              │ CONFIRMED     │
            └───────────────┘              └───────┬───────┘
                                                   │
                                                   ▼
                                          ┌────────────────┐
                                          │ Se oculta del  │
                                          │ feed           │
                                          └────────┬───────┘
                                                   │
                                                   ▼
                                          ┌────────────────┐
                                          │ Aparece en     │
                                          │ dashboard admin│
                                          └────────────────┘
```

---

***REMOVED******REMOVED*** 🚀 Próximos Pasos Recomendados

***REMOVED******REMOVED******REMOVED*** **Sprint 1: Fundamentos (Alta Prioridad)**

1. Agregar columnas faltantes en BD (`rtp_cantidad_jugadores`, `rto_jugadores_confirmados`)
2. Implementar sistema de tabs en RetosScreen
3. Mejorar UI de filtros con theme/styles
4. Eliminar contador "0/2 jugadores" del ChallengeCard

***REMOVED******REMOVED******REMOVED*** **Sprint 2: Gestión de Jugadores (Alta Prioridad)**

1. Implementar edición manual de `playersConfirmed` (solo organizador)
2. Agregar validación de cupo completo
3. Implementar cierre automático de retos (OPEN → CONFIRMED)
4. Mostrar mensaje/descripción del reto en el card

***REMOVED******REMOVED******REMOVED*** **Sprint 3: Mejoras de UX (Media Prioridad)**

1. Mejorar call-to-action en ChallengeCard
2. Integración con perfil para filtro de favoritas
3. Mensaje predispuesto para chat con coordinador
4. Diferenciación visual organizador vs. postulante

***REMOVED******REMOVED******REMOVED*** **Sprint 4: Optimización y Pulido (Baja Prioridad)**

1. Optimizar queries de `getChallengeFeed`
2. Implementar animaciones y skeleton loaders
3. Deprecar código legacy (ProposalsScreen, hooks antiguos)
4. Agregar tests unitarios para reglas de negocio

---

***REMOVED******REMOVED*** 📚 Documentación Relacionada

- [RETOS_Y_POSTULACIONES.md](./RETOS_Y_POSTULACIONES.md) - Documentación técnica detallada
- [PROPOSALS_CHECKLIST.md](./PROPOSALS_CHECKLIST.md) - Checklist de implementación PR1 y PR2
- [ESTANDARES.md](./ESTANDARES.md) - Estándares de código del proyecto

---

***REMOVED******REMOVED*** 🔗 Referencias

**Pantallas:**
- [RetosScreen.tsx](../src/features/proposals/screens/RetosScreen.tsx)
- [ProposalDetailScreen.tsx](../src/features/proposals/screens/ProposalDetailScreen.tsx)
- [ProposalParticipantsScreen.tsx](../src/features/proposals/screens/ProposalParticipantsScreen.tsx)

**Servicios:**
- [challenges.service.ts](../src/features/proposals/challenges/challenges.service.ts)
- [applications.service.ts](../src/features/proposals/applications/applications.service.ts)

**Componentes:**
- [ChallengeCard.tsx](../src/features/proposals/components/ChallengeCard.tsx)
- [ChallengeFilters.tsx](../src/features/proposals/components/ChallengeFilters.tsx)
- [ApplyModal.tsx](../src/features/proposals/components/ApplyModal.tsx)

---

***REMOVED******REMOVED*** 📊 RESUMEN DE IMPLEMENTACIONES

***REMOVED******REMOVED******REMOVED*** ✅ Completado (24/01/2026)

| Componente | Mejora | Descripción |
|------------|--------|-------------|
| **ChallengeCard** | CTAs contextuales | `renderCTA()` con 6 variantes: expirado, organizador, postulado, lleno, aplicar, default |
| **ChallengeCard** | Badge "Tu reto" | Indicador visual para retos propios del usuario |
| **ChallengeCard** | Mensaje del reto | Muestra `challenge.description` con estilo quote |
| **ChallengeCard** | Fecha destacada | Contenedor con fondo azul para fecha/hora |
| **ChallengeCard** | Distancia textual | "📍 X km de distancia" bajo ubicación |
| **ChallengeCard** | Sin contador | Removido "0/2 jugadores" (gestión manual) |
| **ApplyModal** | Recordatorio | Info box: "Recuerda decirle al coordinador cuántos jugadores traes..." |
| **Types** | Nuevos campos | `description`, `hasApplied`, `userApplicationStatus` en `ChallengeFeedItemVM` |
| **Mappers** | Actualizado | `mapToChallengeFeedItem` incluye nuevos campos |

***REMOVED******REMOVED******REMOVED*** ✅ Completado (27/01/2026) - Gestión de Jugadores y Notificaciones

| Componente | Mejora | Descripción |
|------------|--------|-------------|
| **ChallengeFilters** | Iconos de deportes | `SPORT_ICONS` con mapeo de deportes a iconos Ionicons |
| **PlayerProgressBar** | Barra de progreso | Visualización animada de jugadores confirmados vs máximo |
| **EditPlayersModal** | Editor de jugadores | Stepper +/- para que organizador ajuste cantidad |
| **challenges.service** | `updateConfirmedPlayers()` | Actualiza contador y auto-cambia a FULL si lleno |
| **challenges.service** | `confirmChallenge()` | Confirma reto, actualiza reserva, envía notificaciones |
| **challenges.service** | Filtro CONFIRMED | Oculta retos confirmados del feed general |
| **useProposalMutations** | Nuevas mutations | `updatePlayers()` y `confirmChallengeWithNotifications()` |
| **ProposalDetailScreen** | Sección progreso | Muestra `PlayerProgressBar` con botón confirmar |
| **Notificaciones** | A organizador | Cuando el reto alcanza cupo máximo |
| **Notificaciones** | A admin cancha | Cuando se confirma el reto |
| **Notificaciones** | A participantes | Cuando se confirma el reto (a todos los aceptados) |

***REMOVED******REMOVED******REMOVED*** 🚀 Sugerencias Futuras

1. **Slider de distancia**: Reemplazar chips por slider visual más intuitivo
2. **Multi-select deportes**: Permitir filtrar por varios deportes
3. **Integración favoritas**: Modal para gestionar canchas favoritas desde filtros
4. ~~**Mensaje predispuesto**: Auto-completar mensaje al contactar coordinador~~ ✅ Implementado
5. **Animaciones**: Transiciones suaves en cards y modales

---

***REMOVED******REMOVED*** 📁 Nuevos Archivos (27/01/2026)

***REMOVED******REMOVED******REMOVED*** Componentes - Módulo Proposals

| Archivo | Propósito |
|---------|-----------|
| `PlayerProgressBar.tsx` | Barra de progreso visual para jugadores confirmados |
| `EditPlayersModal.tsx` | Modal para editar cantidad de jugadores (organizador) |

***REMOVED******REMOVED******REMOVED*** Componentes - Módulo Messages

| Archivo | Propósito |
|---------|-----------|
| `ChallengeContextCard.tsx` | Card que muestra contexto del reto al inicio del chat |

***REMOVED******REMOVED******REMOVED*** Servicios - Nuevas Funciones

***REMOVED******REMOVED******REMOVED******REMOVED*** `updateConfirmedPlayers(challengeId, newCount, currentUserId)`
```typescript
// Actualiza la cantidad de jugadores confirmados
// Auto-cambia a FULL si alcanza maxPlayers
// Envía notificaciones al organizador y admin de cancha
// Retorna: { challenge, isFull, isConfirmed, notificationsSent }
```

***REMOVED******REMOVED******REMOVED******REMOVED*** `confirmChallenge(challengeId, currentUserId)`
```typescript
// Confirma el reto (cambia a CONFIRMED)
// Actualiza la reserva asociada a ACCEPTED
// Notifica al admin de la cancha
// Notifica a todos los participantes aceptados
// Retorna: { challenge, reservation, notificationsSent }
```

***REMOVED******REMOVED******REMOVED******REMOVED*** `MessagesService.getChallengeContext(chatId, userId)`
```typescript
// Obtiene información completa del contexto del reto para un chat
// Incluye: cancha, fecha, hora, deporte, estado de postulación
// Retorna: ChatChallengeInfo | null
```

***REMOVED******REMOVED******REMOVED******REMOVED*** `MessagesService.sendInitialContextMessage(chatId, userId, context)`
```typescript
// Envía mensaje automático con contexto del reto
// Solo se envía si el chat no tiene mensajes previos
// Incluye: deporte, cancha, fecha + mensaje de saludo
// Retorna: { sent: boolean, error?: string }
```

***REMOVED******REMOVED******REMOVED*** Utilidades

| Archivo | Función | Propósito |
|---------|---------|-----------|
| `dateHelpers.ts` | `formatDateShort()` | Formato corto de fecha: "Lun, 27 Ene" |

---

**Fin del Análisis Completo**
