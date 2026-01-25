***REMOVED*** Módulo de Retos y Postulaciones

Este documento describe la arquitectura y funcionamiento del módulo de **Retos** (challenges) y **Postulaciones** (applications) en la aplicación.

***REMOVED******REMOVED*** Definiciones de Dominio

***REMOVED******REMOVED******REMOVED*** RETO (Challenge)
Un **reto** se crea automáticamente cuando una reserva tiene `rsv_necesita_rival = 'SI'`. Representa una invitación abierta para que otros usuarios se postulen a jugar en esa cancha/horario.

- **Almacenamiento**: Tabla `retos` vinculada desde `reservas.rsv_reto → retos.rto_id`
- **Estados** (`ChallengeStatus`):
  - `OPEN`: Abierto para postulaciones
  - `FULL`: Alcanzó el máximo de jugadores confirmados
  - `CONFIRMED`: Partido confirmado (listo para jugar)
  - `CANCELLED`: Cancelado

***REMOVED******REMOVED******REMOVED*** POSTULACIÓN (Application)
Una **postulación** es cuando un usuario aplica a participar en un reto existente.

- **Almacenamiento**: Tabla `reto_postulaciones` vinculada por `rtp_reto` (ID del reto) y `rtp_usuario` (ID del usuario)
- **Estados** (`MatchStatus`):
  - `PENDIENTE`: Esperando respuesta del organizador
  - `ACEPTADA`: Aceptada por el organizador
  - `RECHAZADA`: Rechazada por el organizador
  - `CANCELADA`: Cancelada por el postulante

***REMOVED******REMOVED*** Estructura del Módulo

```
src/features/proposals/
├── shared/                    ***REMOVED*** Código compartido
│   ├── types.ts              ***REMOVED*** ViewModels e interfaces
│   ├── mappers.ts            ***REMOVED*** Funciones de mapeo BD → VM
│   ├── rules.ts              ***REMOVED*** Reglas de negocio puras
│   └── index.ts
├── challenges/               ***REMOVED*** Servicios de Retos
│   ├── challenges.service.ts ***REMOVED*** CRUD de retos, feed
│   └── index.ts
├── applications/             ***REMOVED*** Servicios de Postulaciones
│   ├── applications.service.ts
│   └── index.ts
├── hooks/                    ***REMOVED*** React Query hooks
│   ├── useChallengesFeed.ts  ***REMOVED*** Feed de retos con filtros
│   ├── useChallengeDetail.ts ***REMOVED*** Detalle de un reto
│   ├── useApplicationMutations.ts
│   └── index.ts
├── components/               ***REMOVED*** Componentes UI
│   ├── ChallengeCard.tsx     ***REMOVED*** Tarjeta de reto en feed
│   ├── ChallengeFilters.tsx  ***REMOVED*** Filtros por estado/deporte
│   ├── ApplyModal.tsx        ***REMOVED*** Modal para postularse
│   ├── ChallengeEmptyState.tsx
│   └── index.ts
├── screens/                  ***REMOVED*** Pantallas
│   ├── RetosScreen.tsx       ***REMOVED*** Feed principal de retos
│   └── ProposalDetailScreen.tsx
└── index.ts                  ***REMOVED*** Barrel exports
```

***REMOVED******REMOVED*** ViewModels Principales

***REMOVED******REMOVED******REMOVED*** ChallengeFeedItemVM
Representa un reto en el listado/feed:

```typescript
interface ChallengeFeedItemVM {
  id: number;                    // ID del reto
  reservationId: number;         // ID de la reserva asociada
  
  // Info de cancha
  courtId: number;
  courtName: string;
  courtAddress: string;
  courtImageUrl?: string;
  
  // Info de fecha/hora
  date: string;                  // ISO date
  startTime: string;             // HH:mm
  endTime: string;
  
  // Deporte
  sportId: number;
  sportName: string;
  sportIcon?: string;
  
  // Estado y plazas
  status: ChallengeStatus;
  statusLabel: string;           // "Abierto", "Completo", etc.
  maxPlayers: number;
  confirmedPlayers: number;
  availableSpots: number;
  
  // Organizador
  organizerId: number;
  organizerName: string;
  organizerAvatar?: string;
  
  // Contexto del usuario actual
  isOrganizer: boolean;          // ¿Soy el creador?
  hasApplied: boolean;           // ¿Ya me postulé?
  myApplicationStatus?: MatchStatus;
  canApply: boolean;             // ¿Puedo postularme?
  
  // Geo
  distance?: number;             // km desde ubicación del usuario
  coordinates?: { lat: number; lng: number };
}
```

***REMOVED******REMOVED******REMOVED*** ChallengeDetailVM
Información completa para la pantalla de detalle:

```typescript
interface ChallengeDetailVM extends ChallengeFeedItemVM {
  // Detalles adicionales
  message?: string;              // Mensaje del organizador
  expiresAt?: string;            // Fecha de expiración
  
  // Postulaciones
  applications: ApplicationVM[];
  pendingApplicationsCount: number;
  
  // Organizador completo
  organizerPhone?: string;
  organizerEmail?: string;
  
  // Acciones permitidas
  canAcceptApplications: boolean;
  canCancelChallenge: boolean;
}
```

***REMOVED******REMOVED******REMOVED*** ApplicationVM
Representa una postulación:

```typescript
interface ApplicationVM {
  id: number;
  challengeId: number;
  status: MatchStatus;
  statusLabel: string;           // "Pendiente", "Aceptada", etc.
  appliedAt: string;
  playersCount: number;          // Cantidad de jugadores que trae
  
  // Usuario que se postuló
  userId: number;
  userName: string;
  userAvatar?: string;
  
  // Acciones
  canCancel: boolean;
  canAccept: boolean;
  canReject: boolean;
}
```

***REMOVED******REMOVED*** Servicios

***REMOVED******REMOVED******REMOVED*** ChallengesService
Funciones para gestionar retos:

```typescript
// Obtener feed de retos con filtros
getChallengeFeed(
  filters: ChallengeFiltersState,
  currentUserId?: number,
  pagination?: PaginationParams,
  geoFilter?: GeoFilterParams
): Promise<ChallengeFeedResult>

// Detalle de un reto
getChallengeDetail(
  challengeId: number,
  currentUserId?: number
): Promise<ChallengeDetailResult>

// Mis retos (donde soy organizador)
getMyChallenges(userId: number): Promise<ChallengeFeedItemVM[]>

// Crear un reto (con su reserva)
createChallenge(params: CreateChallengeParams): Promise<Challenge>
```

***REMOVED******REMOVED******REMOVED*** ApplicationsService
Funciones para gestionar postulaciones:

```typescript
// Postularse a un reto
applyToChallenge(params: ApplyParams): Promise<ApplicationResult>

// Cancelar mi postulación
cancelApplication(applicationId: number, userId: number): Promise<void>

// Aceptar postulación (organizador)
acceptApplication(
  applicationId: number,
  organizerId: number
): Promise<AcceptResult>

// Rechazar postulación (organizador)
rejectApplication(
  applicationId: number,
  organizerId: number,
  reason?: string
): Promise<void>
```

***REMOVED******REMOVED*** Hooks de React Query

***REMOVED******REMOVED******REMOVED*** useChallengesFeed
Hook principal para el feed de retos con filtros y paginación infinita:

```typescript
const {
  challenges,           // ChallengeFeedItemVM[]
  sports,               // Para filtro de deportes
  filters,              // Estado actual de filtros
  isLoading,
  hasNextPage,
  setStatusFilter,      // "all" | "open" | "my_challenges" | "applied"
  setSportFilter,       // "all" | sportId
  setDistanceFilter,    // null | km
  setFavoritesFilter,   // boolean
  resetFilters,
  fetchNextPage,
  refetch,
} = useChallengesFeed({ currentUserId: 123 });
```

***REMOVED******REMOVED******REMOVED*** useChallengeDetail
Hook para obtener detalle de un reto:

```typescript
const {
  challenge,            // ChallengeDetailVM | null
  isLoading,
  error,
  refetch,
} = useChallengeDetail({
  challengeId: 456,
  currentUserId: 123,
});
```

***REMOVED******REMOVED******REMOVED*** useApplicationMutations
Hook con mutations para postulaciones:

```typescript
const {
  applyToChallenge,
  cancelApplication,
  acceptApplication,
  rejectApplication,
  isApplying,
  isCancelling,
  isAccepting,
  isRejecting,
} = useApplicationMutations({
  onApplySuccess: () => {},
  onCancelSuccess: () => {},
  onAcceptSuccess: () => {},
  onRejectSuccess: () => {},
});
```

***REMOVED******REMOVED*** Rutas de Navegación

| Ruta | Pantalla | Descripción |
|------|----------|-------------|
| `/(player-tabs)/proposals` | `RetosScreen` | Feed de retos |
| `/(player-tabs)/proposals/[id]` | `ProposalDetailScreen` | Detalle del reto |

La pestaña en el tab navigator dice **"Retos"** (no "Propuestas").

***REMOVED******REMOVED*** Reglas de Negocio

***REMOVED******REMOVED******REMOVED*** ¿Quién puede postularse?
```typescript
// rules.ts → canUserApply()
- No ser el organizador del reto
- No tener ya una postulación activa (PENDIENTE o ACEPTADA)
- El reto debe estar OPEN
- Debe haber plazas disponibles
```

***REMOVED******REMOVED******REMOVED*** ¿Quién puede aceptar postulaciones?
```typescript
// rules.ts → canAcceptApplication()
- Ser el organizador del reto
- La postulación debe estar PENDIENTE
- Debe haber plazas disponibles para la cantidad de jugadores
```

***REMOVED******REMOVED******REMOVED*** Estado del reto después de aceptar
```typescript
// rules.ts → getStatusAfterAccept()
- Si confirmedPlayers + newPlayers >= maxPlayers → FULL
- Si no → sigue OPEN
```

***REMOVED******REMOVED*** Filtros Disponibles

***REMOVED******REMOVED******REMOVED*** Por Estado
- **Todos**: Todos los retos visibles
- **Abiertos**: Solo `OPEN`
- **Mis Retos**: Donde soy organizador
- **Postulados**: Donde tengo postulación activa

***REMOVED******REMOVED******REMOVED*** Por Deporte
- **Todos los deportes**
- Deporte específico (Pádel, Tenis, etc.)

***REMOVED******REMOVED******REMOVED*** Por Distancia
- Sin filtro (null)
- 5 km, 10 km, 25 km, 50 km

***REMOVED******REMOVED******REMOVED*** Canchas Favoritas
- Toggle para mostrar solo retos en canchas que tengo como favoritas

***REMOVED******REMOVED*** Terminología UI

| Concepto | Español UI |
|----------|------------|
| Challenge | Reto |
| Application | Postulación |
| Apply | Postularse |
| Organizer | Organizador |
| Open | Abierto |
| Full | Completo |
| Pending | Pendiente |
| Accepted | Aceptada |
| Rejected | Rechazada |
| Cancelled | Cancelada |
| Spots | Plazas |
| Players | Jugadores |

***REMOVED******REMOVED*** Notificaciones

El sistema envía notificaciones push/in-app para:

1. **Nueva postulación** → Al organizador
2. **Postulación aceptada** → Al postulante
3. **Postulación rechazada** → Al postulante
4. **Postulación cancelada** → Al organizador
5. **Reto completo** → A todos los confirmados
6. **Reto cancelado** → A todos los postulantes

***REMOVED******REMOVED*** Consideraciones Técnicas

***REMOVED******REMOVED******REMOVED*** Paginación
El feed usa **infinite scroll** con React Query's `useInfiniteQuery`. Tamaño de página por defecto: 20 items.

***REMOVED******REMOVED******REMOVED*** Geolocalización
- El filtro de distancia requiere permisos de ubicación
- Los cálculos de distancia son aproximados (fórmula haversine)
- Coordenadas almacenadas en campos `can_latitud` y `can_longitud` de canchas

***REMOVED******REMOVED******REMOVED*** Cache
- Query key para feed: `["challenges", "feed", userId, filters]`
- Query key para detalle: `["challenges", "detail", challengeId, userId]`
- Invalidación automática tras mutations

***REMOVED******REMOVED******REMOVED*** Error Handling
Todos los servicios devuelven objetos estructurados:
```typescript
type ServiceResult<T> = 
  | { success: true; data: T }
  | { success: false; error: string };
```
