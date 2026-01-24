***REMOVED*** Módulo: Retos y Propuestas (Challenges & Proposals)

***REMOVED******REMOVED*** 📌 Resumen general

El módulo de **Retos y Propuestas** implementa las funcionalidades principales para crear propuestas (partidos/retos), listar y filtrar propuestas, ver detalles de una propuesta, gestionar postulaciones (aplicar, aceptar, rechazar, cancelar), y notificar a los usuarios cuando cambian los estados de las postulaciones.

Cubre tanto la parte de UI (pantallas y componentes) como la lógica de negocio (hooks, servicios, datasource) y la integración con Supabase (storage y BD). A continuación se documenta estructura, comportamiento, piezas clave y una lista minuciosa de lo que falta o debería mejorarse.

---

***REMOVED******REMOVED*** 🗂 Estructura principal (archivos relevantes)

- Rutas / pantallas (app):
  - `app/(app)/(player-tabs)/proposals/`
    - `new.tsx` (ruta para crear propuesta) -> ahora envuelve la pantalla con `Header` y usa el hook de creación
    - `[id].tsx`, `[id]/participants.tsx` (detalle y participantes)
  - Componentes relacionados en `src/features/proposals/components`
- Hooks:
  - `src/features/proposals/hooks/useCreateProposalMutation.ts` — Maneja formulario, validación y mutación para crear propuesta
  - `src/features/proposals/hooks/useProposalsList.ts` — Listado con filtrado, geo-filter y paginación (useInfiniteQuery)
  - `src/features/proposals/hooks/useProposalDetailQuery.ts` — Query para detalle
  - `src/features/proposals/hooks/useProposalParticipantsQuery.ts` — Lista de postulantes
  - `src/features/proposals/hooks/useProposalMutations.ts` — Acciones: aplicar, aceptar, rechazar, cancelar
  - `src/features/proposals/hooks/useLocation.ts` — Helper para ubicación y permisos (usado por filtros geo)
- Services:
  - `src/features/proposals/services/proposals.service.ts` — Lógica de negocio del servidor (aplicar, aceptar, cancelar, crear, etc.)
  - `src/features/proposals/services/notifications.service.ts` — Creación de notificaciones (application accepted/rejected/cancelled/new)
- VMs / mappers:
  - `src/features/proposals/utils/proposalMappers.ts` — Mapeo entre entidades y view models
- Tipos y entidades importantes:
  - `@/types/entities/challenge.entity` (Challenge / Proposal), `match_application.entity` (postulaciones), `court.entity`, `sport.entity`, `user.entity`

---

***REMOVED******REMOVED*** 🔎 Flujos clave (detalle)

***REMOVED******REMOVED******REMOVED*** 1) Crear propuesta

- Pantalla: `CreateProposalScreen`
- Hook: `useCreateProposalMutation` valida formulario (deporte, fecha/hora, cancha, maxPlayers, price), crea la propuesta via `ProposalsService.create` (o mutación en backend), muestra modal de éxito y vuelve atrás.
- Observaciones de UX: Inputs de fecha/hora actualmente son `TextInput` con formato string (`YYYY-MM-DD`, `HH:mm`). No hay pickers nativos en la UI.

***REMOVED******REMOVED******REMOVED*** 2) Listado & filtrado

- Hook: `useProposalsList` usa `useInfiniteQuery` para paginación infinita.
- Filtros: estado (open/my_proposals/applied/all), deporte, distancia (geo-filter con `useLocation`), orden, tamaño de página.
- Geo-filter: si el usuario permite ubicación, se calcula `geoFilter = { userLocation, radiusKm }` y se pasa al servicio que filtra por distancia.

***REMOVED******REMOVED******REMOVED*** 3) Ver detalle de una propuesta

- Componente de detalle muestra información completa, lista de postulantes (si eres organizador) y botones para aplicar (si eres jugador).
- Hook para detalle: `useProposalDetailQuery`.

***REMOVED******REMOVED******REMOVED*** 4) Postulaciones (aplicar / aceptar / rechazar / cancelar)

- Mutaciones: `useApplyToChallenge`, `useProposalMutations` realizan llamadas a `ProposalsService`.
- Notificaciones: `notifications.service` crea notificaciones cuando cambia el estado de una postulación.
- Lógica en backend: `ProposalsService` tiene la secuencia para reservar cancha / crear match application / notificar.

***REMOVED******REMOVED******REMOVED*** 5) Notificaciones

- Tipos: APPLICATION_ACCEPTED, APPLICATION_REJECTED, APPLICATION_CANCELLED, NEW_APPLICATION
- `notifyApplicationStatusChanged` compone y almace­na notificaciones (contenido personalizado con nombres y cancha)

---

***REMOVED******REMOVED*** ✅ Implementaciones destacadas

- Uso correcto de `react-query` (`useInfiniteQuery`) para listados paginados y `useMutation` para operaciones.
- Separación clara entre `hooks` (UI logic) y `services` (business logic).
- `useLocation` abstrae permisos y refresco de ubicación para filtros geo.
- Notificaciones con mensajes localizados (castellano) y contexto (organizer/applicant/court name).
- Buen manejo de errores y logs en storage (se añadió validación de sesión y mensajes claros para RLS en `uploadAvatar`).

---

***REMOVED******REMOVED*** ⚠️ Lo que falta / deuda técnica (detallado y prioritario)

A continuación una lista minuciosa y priorizada de lo que **falta** o debería mejorarse. Incluyo impacto, por qué es importante y sugerencia de solución.

1. **Pickers de Fecha/Hora en `CreateProposalScreen` (Alta prioridad, UX)**
   - Problema: actualmente se usan `TextInput` con formato manual (`YYYY-MM-DD`, `HH:mm`). Esto provoca errores de formato y mala experiencia.
   - Impacto: entradas inválidas, mayor tasa de errores en creación.
   - Acción recomendada: usar `DateTimePicker` nativo (o componente cross-platform) con validación y parsing centralizado.

2. **Validación de `expiresAt` y timezone handling (Alta)**
   - Problema: `expiresAt` es texto opcional; no hay validación robusta ni consideración de zona horaria.
   - Impacto: expiración mal calculada, usuarios confusos.
   - Acción: normalizar fechas a UTC en backend, agregar validación en client y tests.

3. **Tests unitarios y e2e (Alta prioridad)**
   - Falta cobertura: hooks (`useProposalsList`, `useCreateProposalMutation`), services (`notifications`, `proposals.service`) y componentes UI.
   - Acción: agregar tests unitarios para hooks/services con mocks (`msw` para API) y E2E (Detox/Playwright) para flujo de creación/aplicación.

4. **Server-side validation & edge cases (Alta/Medio)**
   - Problemas detectados: validaciones del servidor para número máximo de jugadores vs capacidad de la cancha, conflictos de horario y verificación de disponibilidad.
   - Acción: agregar validaciones en endpoints y devolver errores con códigos claros para cliente.

5. **Manejo de concurrencia en postulaciones (Medio/Alto)**
   - Escenario: múltiples usuarios aplican al mismo tiempo y la plaza se llena. Necesidad de transacciones/locking y manejo de errores por falta de espacio.
   - Acción: implementar lógica transaccional en backend y mensajes de UI claros.

6. **Optimistic updates y cache invalidation (Medio)**
   - Mejorar UX al aplicar/aceptar mediante `react-query` optimistic updates y asegurar revalidación de listados/detalle.

7. **Mejor manejo de errores en notificaciones (Medio)**
   - Algunas llamadas a `notifications.service` asumían parámetros que se cambiaron (ej. `challengeId`). Se han eliminado usos obsoletos, pero necesita cobertura de errores y logs estructurados.

8. **Permisos y RLS (Dependencias infra)**
   - Recomendado: documentar y aplicar políticas RLS para objetos relacionados (posts, match_applications) y storage (avatares) para evitar `row-level security` errors.

9. **Validaciones y mensajes en UI (Bajo/Medio)**
   - Mostrar errores de validación del backend en la UI de forma legible.
   - Normalizar helpers (ej: `helperText`) y accesibilidad (labels, roles).

10. **Documentación Técnica y Contratos (Medio)**
    - Falta un documento que liste endpoints, contratos y shape de datos (request/response) para `Proposals API`.
    - Acción: crear `docs/PROPOSALS_API.md` con ejemplos de request/response, códigos de error y casos de uso.

11. **Soporte offline / reintentos (Bajo/Medio)**
    - Para mejorar robustez, implementar reintentos controlados para operaciones críticas y manejo offline limitado.

12. **Internacionalización (i18n) (Bajo)**
    - Mensajes ya en español pero no centralizados en un sistema i18n; recomendable para futuro soporte multi-idioma.

13. **Seguridad y Rate Limiting (Bajo/Medio)**
    - Evitar spam de notificaciones y abusos mediante throttling/rate-limits en endpoints.

---

***REMOVED******REMOVED*** 🛠 Tareas recomendadas (priorizadas, con propuesta de granularidad)

1. (High) Reemplazar inputs de fecha/hora por pickers nativos en `CreateProposalScreen` (UI + tests)
2. (High) Agregar validación de fechas y manejo de timezone (client + server)
3. (High) Añadir tests unitarios para `useCreateProposalMutation`, `useProposalsList` y `notifications.service`
4. (High) Revisar y endurecer validaciones en `ProposalsService` (capacity, conflicts)
5. (Medium) Implementar optimistic updates y pruebas para aplicar/aceptar
6. (Medium) Documentar API y contratos en `docs/PROPOSALS_API.md`
7. (Medium) Revisar RLS y permisos relacionados con proposals/match_applications/avatars
8. (Low) Agregar e2e para flujo completo (crear → aplicar → aceptar)

---

***REMOVED******REMOVED*** 🧭 Referencias en el código (para empezar a trabajar)

- Pantallas: `app/(app)/(player-tabs)/proposals/*`
- Hooks: `src/features/proposals/hooks/*`
- Services: `src/features/proposals/services/*`
- Utils / mappers: `src/features/proposals/utils/*`

---

***REMOVED******REMOVED*** ✔️ Estado actual rápido

| Área                    | Estado       | Comentario                                            |
| ----------------------- | ------------ | ----------------------------------------------------- |
| Crear propuesta         | Implementado | Falta pickers y validación robusta                    |
| Listado / filtros       | Implementado | OK, revisar edge cases geo                            |
| Detalle / participantes | Implementado | OK                                                    |
| Postulaciones           | Implementado | Revisar concurrencia y optimistic updates             |
| Notificaciones          | Implementado | Falta tests y manejo de fallos                        |
| Documentación           | Parcial      | Este documento, falta `PROPOSALS_API.md` y tests docs |

---

***REMOVED******REMOVED*** 📌 Conclusión

El módulo está bien avanzado y cubre los flujos esenciales. Las prioridades inmediatas son: mejorar UX de fecha/hora, añadir validaciones/timezones, y ampliar la cobertura de tests (unitarios y e2e). También es importante completar la documentación de API y revisar permisos/RLS del backend para evitar errores operacionales.

---

Si quieres, puedo:

- Crear `docs/PROPOSALS_API.md` con los contratos y ejemplos de request/response. ✅
- Abrir PRs con cambios prioritarios (p.ej. DatePicker + tests). ✅

Dime qué prefieres que haga como siguiente paso. ✨
