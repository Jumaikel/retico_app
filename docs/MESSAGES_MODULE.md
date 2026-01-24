***REMOVED*** Módulo: Messages (PLAYER) — Auditoría técnica y plan de mejora ✅

Última revisión: 2026-01-23

***REMOVED******REMOVED*** Resumen ejecutivo ✨

- Estado actual: El módulo de mensajes fue migrado de mocks a datos reales. Tiene Realtime, validación de profanidad, envío y lectura de mensajes, y hooks/screen/components actualizados.
- Objetivo: dejar el módulo 100% funcional y alineado con la lógica de negocio (participantes: postulante, reservador/organizador y cualquier usuario que haya enviado mensajes), robusto, sin dependencias frágiles con nombres de constraints y con buena calidad de código.

---

***REMOVED******REMOVED*** Qué hace el módulo (visión general) 📚

- _Unidad de conversación_: una `postulación` (`reto_postulaciones`) por reto = 1 chat.
- Mensajes almacenados en `reto_postulacion_mensajes` con campos: `rpm_id`, `rpm_mensaje`, `rpm_fecha`, `rpm_leido`, `rpm_postulacion`, `rpm_usuario`.
- Participantes esperados por negocio:
  - Autor de la postulación (`rtp_usuario`).
  - Reservador de la reserva asociada al reto (si existe) — `reservas.rsv_reservador`.
  - Cualquier usuario que haya enviado mensajes (`rpm_usuario`) en esa postulación.
- Funcionalidades implementadas:
  - Listado de chats para un usuario (con unread count y último mensaje).
  - Chat individual con paginación básica, envío, Realtime y marcado de leídos.
  - Profanity filter bloqueando envíos con lenguaje prohibido.

---

***REMOVED******REMOVED*** Hallazgos principales (qué está mal / pendiente) ⚠️

1. **Dependencia a nombres de FK en selects anidados** (riesgo):
   - Código antiguo usaba `usuarios!reto_postulaciones_rtp_usuario_fkey(...)` y `retos!reto_postulaciones_rtp_reto_fkey(...)`. Es frágil porque el nombre de la constraint en la BD puede diferir. Ya se corrigió: ahora el servicio evita esos selects y hace consultas explícitas.
2. **Detección de participantes incompleta (arreglado parcialmente)**:
   - Antes solo contemplaba `rtp_usuario` y `rsv_reservador`. No permitía que un remitente distinto (que haya enviado mensajes) vea/participe en el chat. Ya se corrigió: `getChatsForUser` y `canAccessChat` ahora incluyen `rpm_usuario`.
3. **Placeholder "Organizador" y falta de datos del reservador**:
   - Se reemplazó por una consulta para traer `reservas` y `usuarios` en lote para mostrar nombre/avatar reales; aún queda mejorar cómo se elige el `otherUserId` en casos con múltiples participantes.
4. **Posible N+1 / eficiencia**:
   - Implementación actual hace varias consultas en lote (postulaciones → reservas por reto → últimos mensajes → usuarios por ids). Es correcto y evita selects anidados, pero puede mejorarse con queries más selectivas para reducir volumen de datos (p. ej. filtrar postulaciones donde el usuario participa con una única query SQL usando `IN` y subconsultas).
5. **Falta de tests automatizados**:
   - No hay tests unitarios/integración que cubran: acceso a chat, envío bloqueado por profanidad, participants discovery, mark-as-read, realtime behavior.
6. **Código duplicado / helpers faltantes**:
   - Varias funciones replican lógica para obtener reservas/usuarios/lastMessage. Extraer helpers en `services/helpers.ts` o `datasources/*` mejorará mantenibilidad.
7. **Hardcoded / magic strings**:
   - Colores y algunos textos (ej. `ChatHeader` subtitle color `***REMOVED***16a34a`) están hardcodeados; usar `colors.semantic.success.main` y el sistema de i18n (si existe) sería mejor.
8. **Profanity filter**:
   - Funciona localmente pero la lista `FORBIDDEN_WORDS` es básica y debe mantenerse en un lugar común con tests. El censor/reemplazo puede no detectar mensajes con sustituciones creativas (puede mejorarse con regex más robustas).
9. **Paginación**:
   - Mensajes usan un `pageSize + 1` y `cursor` por fecha, pero `loadMore` actualmente hace `refetch()` (no implementa cursor-based load more en hook). Necesitamos implementación de cursor/offset real para soporte de conversación larga.
10. **Manejo de errores y mensajes al usuario**:
    - El servicio lanza errores del cliente DB directamente en algunos casos. Mejor capturar y devolver errores estructurados (tipo `ServiceError`) con códigos interpretable por UI.
11. **Saneamiento y tipado**:
    - Falta tipado estricto en algunas responses del DB (`any` se usa en varios lugares). Se recomienda tipar filas SQL en `types` / `datasources`.
12. **Cobertura y Realtime**:
    - Realtime invalidaciones funcionan, pero habría que validar que `removeChannel` / `channel` lifecycle es correcto en todos los entornos (móvil, background). También validar comportamiento cuando se reciben mensajes del mismo usuario (no marcar como leído) — comportamiento actual marca si `rpm_usuario !== userId` (OK).

---

***REMOVED******REMOVED*** Lista de mejoras y refactorizaciones (priorizadas) 🛠️

Prioridad alta (hacer cuanto antes)

1. (A) Añadir tests end‑to‑end y unitarios para:
   - `MessagesService.getChatsForUser` (casos: postulante, reservador, remitente distinto).
   - `canAccessChat` (incluye remitente con mensajes).
   - `sendMessage` (bloqueo por profanity + envío correcto + error handling).
   - `markChatAsRead` y conteo de unread.
2. (A) Extraer helpers/reuse para:
   - Obtener `reservas` por reto (helper con caché interno por llamada).
   - Obtener últimos mensajes por postulaciones (single method).
3. (A) Implementar cursor-based pagination real para `getChatMessages` y el hook `useChat.loadMore`.
4. (A) Estandarizar manejo de errores y tipos retornados por servicios (crear `ServiceResult<T>` o lanzar errores tipados).

Prioridad media 5. (B) Crear `MessagesDatasource` que encapsule consultas complejas y las pruebe (reduce duplicación y centraliza SQL). 6. (B) Mejorar `profanityFilter` (tests, extensible list, posibilidad de modo `censor` vs `block`). 7. (B) Reemplazar hardcodes (colores, strings) por tokens del theme/i18n. 8. (B) Auditar y mejorar suscripciones Realtime: canalización, filtros, reconexión.

Prioridad baja 9. (C) Añadir analytics events para envío/recepción de mensajes y errores bloqueados por profanidad. 10. (C) Considerar paginación inversa (lazy load al inicio del chat) para conversaciones muy largas.

---

***REMOVED******REMOVED*** Código exacto a cambiar / sugerencias concretas 🔧

- Extraer funciones en `src/features/messages/services/helpers.ts`:
  - `fetchReservasForRetoIds(retoIds: number[])`
  - `fetchLastMessagesForApplications(applicationIds: number[])`
  - `fetchUsersByIds(ids: number[])`
  - `fetchApplicationIdsWhereUserHasMessages(userId: number, applicationIds: number[])`
- Cambiar `getChatsForUser` para **consultar DB reduciendo el set** antes de traer datos completos. Ejemplo: obtener `applicationIds` donde `rtp_usuario = userId OR exists (select 1 from messages where rpm_postulacion = rtp_id and rpm_usuario = userId) OR exists (select 1 from reservas where rsv_reto = rtp_reto and rsv_reservador = userId)` y luego traer datos necesarios en lote.
- Implementar paginación por cursor en `getChatMessages` (usar `rpm_fecha` como cursor y `.gt` / `.lt` según dirección).

---

***REMOVED******REMOVED*** Testing & QA ✅

- Crear tests unitarios con Jest/React Testing Library para hooks y utils.
- Crear integration tests (mock DB responses) o tests e2e (detox/playwright) para:
  - Envío de mensaje bloqueado por profanidad.
  - Usuario C que solo mandó mensajes puede ver el chat y enviar mensajes.
  - Reservador aparece como "organizador" con nombre real y avatar.
  - Realtime: al insertar mensaje, la UI actualiza listas y marca como leído cuando corresponde.

---

***REMOVED******REMOVED*** Documentación usuario vs desarrollador 📄

- Archivo de documentación descriptiva: `docs/MESSAGES_MODULE.md` (este mismo). Debe incluir: propósito, dependencias, endpoints/tables usadas, comportamiento esperado y casos de prueba manuales.
- Añadir ejemplos de queries útiles para debug en `docs/REPRODUCE_MESSAGES.md` (opcional): cómo insertar mensajes de prueba, cómo verificar counts, etc.

---

***REMOVED******REMOVED*** Checklist de aceptación (cuando se cierre la tarea) ✅

- [ ] Tests unitarios para `MessagesService` cubiertos y pasados
- [ ] Tests para `useChats` y `useChat` que simulan Realtime
- [ ] Paginación implementada y `loadMore` funcional
- [ ] No hay selects anidados dependientes de nombre de constraint
- [ ] Usuarios que mandaron mensajes pueden ver chat y enviar mensajes (caso C)
- [ ] UI muestra nombre/avatar reales (no placeholders)
- [ ] Linter y prettier sin errores en `messages` y tests añadidos
- [ ] Documentación en `/docs` actualizada (este archivo) y pasos para reproducir

---

***REMOVED******REMOVED*** Plan de trabajo propuesto (estimación rápida)

- Fase 1 (1–2 días): añadir tests básicos (unit + integration), extraer helpers, mejorar error handling.
- Fase 2 (1–2 días): implementar paginación cursor-based, ampliar tests e2e y validar Realtime.
- Fase 3 (1 día): limpieza final (refactors, eliminar duplicación, sustituir hardcodes), Docs y PR.

---

Si quieres, procedo con la Fase 1 ahora: creo helpers y tests unitarios para `getChatsForUser`, `canAccessChat` y `sendMessage` (incluye casos A/B/C que discutimos). ¿Lo inicio ahora? 🔧
