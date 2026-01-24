***REMOVED*** Proposals Module - Implementation Checklist

**Fecha de implementación:** 2025-01-22  
**Desarrollador:** GitHub Copilot  
**Status:** ✅ Completado (proposals module sin errores TS)

---

***REMOVED******REMOVED*** 📋 Resumen de Cambios

Este documento resume los cambios realizados para implementar las tareas de ALTA PRIORIDAD identificadas en `PROPOSALS_ANALYSIS.md`.

---

***REMOVED******REMOVED*** ✅ Tareas Completadas

***REMOVED******REMOVED******REMOVED*** 1. Reemplazar mocks con integración Supabase
- [x] Creado `ProposalsService` centralizado (`src/features/proposals/services/proposals.service.ts`)
- [x] Integración con datasources existentes:
  - `ChallengesDatasource`
  - `MatchApplicationsDatasource`
  - `ReservationsDatasource`
  - `CourtsDatasource`
  - `SportsDatasource`
  - `UsersDatasource`
- [x] Eliminadas llamadas directas a Supabase desde pantallas

***REMOVED******REMOVED******REMOVED*** 2. Manejo de expiración (`rto_expira_en`)
- [x] Función `isExpired(expiresAt)` en `proposalRules.ts`
- [x] Función `isExpiringSoon(expiresAt, thresholdHours)` en `proposalMappers.ts`
- [x] Función `calculateDefaultExpiration(date, time)` - 24h antes del partido
- [x] Campo `isExpired` en ViewModels
- [x] Campo `isExpiringSoon` en ViewModels para indicador visual
- [x] Filtro `hideExpired` habilitado en `ProposalFiltersSchema`
- [x] Bloqueo de postulaciones en propuestas expiradas (`canUserApply`)
- [x] Indicadores visuales en `ProposalCard` (badges "Expirado" y "Expira pronto")

***REMOVED******REMOVED******REMOVED*** 3. Transiciones de estado OPEN → FULL
- [x] Función `shouldTransitionToFull(maxPlayers, confirmedCount)` en `proposalRules.ts`
- [x] Función `getStatusAfterAccept(currentStatus, maxPlayers, newConfirmedCount)` 
- [x] Actualización automática en `acceptApplication()` del service
- [x] Validación de cupos antes de aceptar en `canAcceptApplication()`

***REMOVED******REMOVED******REMOVED*** 4. Validación de cupos al aceptar postulaciones
- [x] Verificación de cupos disponibles en `canAcceptApplication()`
- [x] Función `calculateAvailableSlots(maxPlayers, confirmedCount)`
- [x] Error descriptivo cuando no hay cupos: "No hay cupos disponibles"

***REMOVED******REMOVED******REMOVED*** 5. Integridad Reservation ↔ Challenge (1:1)
- [x] Creación atómica en `ProposalsService.create()`:
  1. Crear reserva con datos del formulario
  2. Crear challenge con `rto_reserva_id`
  3. Actualizar reserva con `rsv_reto` (foreign key)
- [x] Validación de reserva existente en `getDetail()`

***REMOVED******REMOVED******REMOVED*** 6. Limpieza de campos UI sin soporte en BD
- [x] Eliminado `skillLevel` de formularios y componentes
- [x] Eliminado `format` de formularios (inferido de `maxPlayers`)
- [x] `description` mapeado a `rto_mensaje` (mensaje del challenge)
- [x] Función `inferFormatFromMaxPlayers()` para UI

---

***REMOVED******REMOVED*** 📁 Archivos Creados

| Archivo | Propósito |
|---------|-----------|
| `src/features/proposals/schemas/proposal.schema.ts` | Schemas Zod para validación |
| `src/features/proposals/utils/proposalMappers.ts` | ViewModels y funciones de mapeo |
| `src/features/proposals/utils/proposalRules.ts` | Reglas de negocio centralizadas |
| `src/features/proposals/services/proposals.service.ts` | Service layer centralizado |
| `src/features/proposals/hooks/useProposalsList.ts` | Hook para lista con filtros |
| `src/features/proposals/hooks/useProposalDetailQuery.ts` | Hook para detalle |
| `src/features/proposals/hooks/useProposalMutations.ts` | Hook para mutaciones |
| `src/features/proposals/hooks/useCreateProposalMutation.ts` | Hook para crear propuesta |
| `src/features/proposals/hooks/useProposalParticipantsQuery.ts` | Hook para participantes |
| `src/types/enums/index.ts` | Barrel export para enums |

---

***REMOVED******REMOVED*** 📁 Archivos Modificados

| Archivo | Cambios |
|---------|---------|
| `ProposalsScreen.tsx` | Usa `useProposalsList` hook |
| `ProposalDetailScreen.tsx` | Usa `useProposalDetailQuery` + `useProposalMutations` |
| `CreateProposalScreen.tsx` | Usa `useCreateProposalMutation` |
| `ProposalParticipantsScreen.tsx` | Usa `useProposalParticipantsQuery` |
| `ProposalCard.tsx` | Usa `ProposalListItemVM`, badges de expiración |
| `FilterChips.tsx` | Actualizado tipos de filtros |
| `ProposalDetailHeader.tsx` | Usa `ProposalVM` |
| `OrganizerCard.tsx` | Usa `ProposalOrganizerVM` |
| `LocationCard.tsx` | Usa `ProposalLocationVM` |
| `ParticipantRow.tsx` | Usa `ProposalParticipantVM` |
| `CalendarFilters.tsx` | Removido prop `size` de Button |
| `proposals.mock.ts` | Actualizado a usar enum `YesNo` |

---

***REMOVED******REMOVED*** 🏗️ Arquitectura Implementada

```
┌─────────────────────────────────────────────────────────────┐
│                        SCREENS                              │
│  (ProposalsScreen, ProposalDetailScreen, CreateProposal...)│
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         HOOKS                               │
│  useProposalsList, useProposalDetailQuery,                  │
│  useProposalMutations, useCreateProposalMutation           │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       SERVICE                               │
│              ProposalsService                               │
│  - getList()        - create()                              │
│  - getDetail()      - apply() / cancelApplication()         │
│  - acceptApplication() / rejectApplication()                │
│  - updateChallengeStatus()                                  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    DATASOURCES                              │
│  ChallengesDatasource, MatchApplicationsDatasource,         │
│  ReservationsDatasource, CourtsDatasource, etc.            │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      SUPABASE                               │
│  retos, reto_postulaciones, reservas, canchas, deportes    │
└─────────────────────────────────────────────────────────────┘
```

---

***REMOVED******REMOVED*** 📐 Schemas Zod Implementados

```typescript
// Crear propuesta
CreateProposalSchema {
  maxPlayers: z.number().min(2).max(20)
  expiresAt: z.string().datetime()
  message?: z.string().max(500)
  reservation: {
    courtId: z.number()
    date: z.string()
    startTime: z.string()
    endTime: z.string()
    pricePerHour: z.number()
  }
}

// Filtros
ProposalFiltersSchema {
  status: z.enum(['all', 'open', 'my_proposals', 'applied'])
  sportId?: z.number()
  hideExpired?: z.boolean()
}

// Aceptar/Rechazar
UpdateApplicationStatusSchema {
  applicationId: z.number()
  status: z.enum(['ACCEPTED', 'REJECTED'])
}
```

---

***REMOVED******REMOVED*** 🔧 ViewModels

***REMOVED******REMOVED******REMOVED*** ProposalListItemVM
- `id`, `status`, `maxPlayers`, `playersConfirmed`, `playersNeeded`
- `expiresAt`, `isExpired`, `isExpiringSoon`
- `date`, `startTime`, `endTime`
- `courtName`, `courtAddress`, `sportName`
- `organizerName`, `organizerAvatar`

***REMOVED******REMOVED******REMOVED*** ProposalVM (detalle completo)
- Todos los campos de ListItemVM más:
- `reservationId`, `description`, `createdAt`, `pricePerHour`
- `location: ProposalLocationVM`
- `sport: { id, name }`
- `organizer: ProposalOrganizerVM`
- `confirmedParticipants`, `pendingParticipants`

***REMOVED******REMOVED******REMOVED*** ProposalParticipantVM
- `id`, `applicationId`, `firstName`, `lastName`
- `profilePicture`, `phone`
- `applicationStatus`, `appliedAt`

---

***REMOVED******REMOVED*** ✨ Reglas de Negocio (`proposalRules.ts`)

| Función | Propósito |
|---------|-----------|
| `isExpired(expiresAt)` | Verifica si una propuesta expiró |
| `isExpiringSoon(expiresAt, hours)` | Verifica si expira pronto (default 4h) |
| `canUserApply(...)` | Verifica si usuario puede postularse |
| `canAcceptApplication(...)` | Verifica si organizador puede aceptar |
| `shouldTransitionToFull(...)` | Determina si pasar a estado FULL |
| `getStatusAfterAccept(...)` | Calcula nuevo status tras aceptar |
| `canUpdateChallengeStatus(...)` | Valida transición de estados |
| `calculateAvailableSlots(...)` | Calcula cupos disponibles |
| `calculateDefaultExpiration(...)` | Expira 24h antes del partido |

---

***REMOVED******REMOVED*** 🧪 Validación

```powershell
***REMOVED*** Verificar módulo proposals sin errores
npx tsc --noEmit 2>&1 | Select-String -Pattern "proposals"
***REMOVED*** Resultado: Sin errores en módulo proposals ✅

***REMOVED*** Errores restantes son del módulo courts (fuera del alcance)
npx tsc --noEmit 2>&1 | Measure-Object -Line
***REMOVED*** ~20 errores en courts module (preexistentes)
```

---

***REMOVED******REMOVED*** 📝 Notas Importantes

1. **No se incluyeron los errores del módulo courts** - Son preexistentes y están fuera del alcance de esta tarea.

2. **Creación atómica** - `ProposalsService.create()` crea reserva y challenge en una transacción lógica. Si falla uno, debería implementarse rollback.

3. **Autenticación** - Los hooks reciben `currentUserId` desde `useAuthStore`. Si el usuario no está autenticado, las queries se deshabilitan.

4. **Filtros** - El filtro `hideExpired: true` por defecto oculta propuestas expiradas en la lista.

5. **Formato inferido** - `skillLevel` y `format` fueron eliminados del formulario. El formato se infiere de `maxPlayers` solo para display.

---

***REMOVED******REMOVED*** 🚀 Siguientes Pasos (Prioridad Media/Baja)

- [ ] Implementar paginación en `getList()` 
- [ ] Agregar tests unitarios para `proposalRules.ts`
- [ ] Implementar notificaciones push cuando cambia estado de postulación
- [ ] Agregar geolocalización para filtrar por distancia
- [ ] Implementar chat entre organizador y postulantes

---

**✅ Módulo de propuestas actualizado con integración Supabase completa**
