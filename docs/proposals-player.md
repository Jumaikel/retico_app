***REMOVED*** Módulo de Propuestas (Player)

***REMOVED******REMOVED*** Descripción

El módulo de Propuestas permite a los jugadores crear y postularse a partidos organizados por otros usuarios. Es la funcionalidad principal para conectar jugadores que buscan rivales o compañeros de equipo.

***REMOVED******REMOVED*** Estructura de Archivos

```
src/features/proposals/
├── data/
│   ├── index.ts
│   └── proposals.mock.ts          ***REMOVED*** Tipos y datos mock
├── hooks/
│   ├── index.ts
│   ├── useProposals.ts            ***REMOVED*** Lista y filtros de propuestas
│   ├── useProposalDetail.ts       ***REMOVED*** Detalle y postulación
│   ├── useProposalParticipants.ts ***REMOVED*** Gestión de participantes
│   └── useCreateProposal.ts       ***REMOVED*** Creación de propuestas
├── components/
│   ├── index.ts
│   ├── ProposalCard.tsx           ***REMOVED*** Tarjeta de propuesta
│   ├── FilterChips.tsx            ***REMOVED*** Chips de filtro
│   ├── ProposalDetailHeader.tsx   ***REMOVED*** Header con gradiente
│   ├── ParticipantRow.tsx         ***REMOVED*** Fila de participante
│   ├── ProposalSection.tsx        ***REMOVED*** Sección genérica
│   ├── OrganizerCard.tsx          ***REMOVED*** Info del organizador
│   ├── LocationCard.tsx           ***REMOVED*** Ubicación con mapa
│   ├── SuccessModal.tsx           ***REMOVED*** Modal de éxito
│   └── FAB.tsx                    ***REMOVED*** Botón flotante
├── screens/
│   ├── index.ts
│   ├── ProposalsScreen.tsx        ***REMOVED*** Lista principal
│   ├── ProposalDetailScreen.tsx   ***REMOVED*** Detalle de propuesta
│   ├── ProposalParticipantsScreen.tsx ***REMOVED*** Gestión participantes
│   └── CreateProposalScreen.tsx   ***REMOVED*** Crear propuesta
└── index.ts

app/(app)/(player-tabs)/proposals/
├── _layout.tsx                    ***REMOVED*** Stack Navigator
├── index.tsx                      ***REMOVED*** → ProposalsScreen
├── new.tsx                        ***REMOVED*** → CreateProposalScreen
├── [id].tsx                       ***REMOVED*** → ProposalDetailScreen
└── [id]/
    └── participants.tsx           ***REMOVED*** → ProposalParticipantsScreen
```

***REMOVED******REMOVED*** Tipos de Datos

***REMOVED******REMOVED******REMOVED*** ProposalVM (View Model)

```typescript
interface ProposalVM {
  id: number;
  date: string;
  startTime: string;
  endTime: string;
  pricePerHour: number;
  status: ProposalStatus; // "open" | "closed" | "confirmed" | "cancelled"
  sport: Sport;
  location: ProposalLocation;
  organizer: ProposalOrganizer;
  format: string;
  playersNeeded: number;
  playersConfirmed: number;
  skillLevel: SkillLevel;
  description?: string;
  confirmedParticipants: ProposalParticipant[];
  pendingParticipants: ProposalParticipant[];
  createdAt: string;
}
```

***REMOVED******REMOVED******REMOVED*** Filtros

```typescript
type ProposalFilter = "all" | "open" | "my_proposals" | "applied";
type SportFilter = number | "all";

interface ProposalsFilters {
  status: ProposalFilter;
  sport: SportFilter;
  date?: string;
}
```

***REMOVED******REMOVED*** Hooks

***REMOVED******REMOVED******REMOVED*** useProposals

```typescript
const {
  filteredProposals, // Lista filtrada de propuestas
  sports, // Lista de deportes
  filters, // Filtros actuales
  isLoading,
  setStatusFilter, // Cambiar filtro de estado
  setSportFilter, // Cambiar filtro de deporte
  refreshProposals, // Refrescar lista
} = useProposals(currentUserId);
```

***REMOVED******REMOVED******REMOVED*** useProposalDetail

```typescript
const {
  proposal, // Propuesta actual
  isLoading,
  isApplying, // Estado de postulación
  hasApplied, // Ya se postuló
  isOrganizer, // Es el organizador
  applyToProposal, // Postularse
  cancelApplication, // Cancelar postulación
} = useProposalDetail(proposalId, currentUserId);
```

***REMOVED******REMOVED******REMOVED*** useProposalParticipants

```typescript
const {
  confirmedParticipants,
  pendingParticipants,
  isProcessing,
  acceptParticipant, // Aceptar postulación
  rejectParticipant, // Rechazar postulación
  removeParticipant, // Remover participante
} = useProposalParticipants(proposalId);
```

***REMOVED******REMOVED******REMOVED*** useCreateProposal

```typescript
const {
  form, // Formulario actual
  sports, // Deportes disponibles
  isSubmitting,
  isValid, // Validación del form
  updateField, // Actualizar campo
  submitProposal, // Enviar propuesta
  resetForm, // Limpiar formulario
} = useCreateProposal();
```

***REMOVED******REMOVED*** Componentes

***REMOVED******REMOVED******REMOVED*** ProposalCard

Tarjeta de propuesta para la lista. Muestra:

- Deporte y estado (badges)
- Fecha y hora
- Ubicación
- Formato y nivel
- Organizador (avatar + nombre)
- Lugares disponibles

***REMOVED******REMOVED******REMOVED*** FilterChips

Sistema de filtros con dos filas:

1. Filtros de estado (Todos, Abiertos, Mis propuestas, Postulados)
2. Filtros de deporte (chips horizontales)

***REMOVED******REMOVED******REMOVED*** ProposalDetailHeader

Header con gradiente (`LinearGradient`) mostrando:

- Deporte y estado
- Fecha completa y horario
- Info del partido (formato, nivel, lugares)
- Barra de progreso de jugadores

***REMOVED******REMOVED******REMOVED*** ParticipantRow

Fila de participante con:

- Avatar
- Nombre y stats (rating, partidos)
- Estado o acciones (aceptar/rechazar para organizador)

***REMOVED******REMOVED******REMOVED*** SuccessModal

Modal animado de confirmación con:

- Ícono de check
- Título y mensaje
- Botón de acción

***REMOVED******REMOVED******REMOVED*** FAB

Botón flotante para crear propuestas:

- Posición absoluta bottom-right
- Sombra elevada
- Ícono de +

***REMOVED******REMOVED*** Navegación

```
/proposals                    → Lista de propuestas
/proposals/new               → Crear propuesta
/proposals/[id]              → Detalle de propuesta
/proposals/[id]/participants → Gestión de participantes
```

***REMOVED******REMOVED*** Estilos

Todos los componentes usan:

- `StyleSheet.create()` (NO NativeWind)
- Tokens del theme (`colors`, `spacing`, `typography`, `shadows`)
- Color primario: `colors.brand.primary` (***REMOVED***59a5d8)
- Gradientes: `expo-linear-gradient`
- Íconos: `@expo/vector-icons` (Ionicons)

***REMOVED******REMOVED*** Integración con Backend

Los hooks están preparados para conectar con Supabase:

```typescript
// En producción, reemplazar los mocks con:
const { data, error } = await supabase
  .from("reservations")
  .select(
    `
    *,
    court:courts(*),
    booker:users(*),
    applications:match_applications(
      *,
      user:users(*)
    )
  `,
  )
  .eq("needs_opponent", "SI")
  .order("date", { ascending: true });
```

***REMOVED******REMOVED*** Entidades Relacionadas

- `Reservation` - Reserva base con `needsOpponent: "SI"`
- `MatchApplication` - Postulaciones de jugadores
- `User` - Organizador y participantes
- `Court` - Ubicación del partido
- `Sport` - Tipo de deporte

***REMOVED******REMOVED*** Estados de Propuesta

| Estado    | Descripción                 | Badge           |
| --------- | --------------------------- | --------------- |
| open      | Aceptando postulaciones     | success (verde) |
| closed    | Cupos llenos, sin confirmar | neutral (gris)  |
| confirmed | Partido confirmado          | info (azul)     |
| cancelled | Cancelado                   | error (rojo)    |

***REMOVED******REMOVED*** Estados de Postulación

| Estado   | Descripción                | Acción del Organizador |
| -------- | -------------------------- | ---------------------- |
| pending  | Esperando respuesta        | Aceptar / Rechazar     |
| accepted | Confirmado para el partido | Contactar / Remover    |
| rejected | Rechazado                  | -                      |
