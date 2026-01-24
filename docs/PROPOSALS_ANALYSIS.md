***REMOVED*** Análisis del Módulo de Propuestas - Tareas Pendientes

**Fecha:** Enero 2025  
**Base de datos:** ReTico_v4_supabase_v1.sql

---

***REMOVED******REMOVED*** 📋 Resumen Ejecutivo

Este documento analiza el módulo de **Propuestas (Proposals)** comparándolo con la estructura de base de datos para identificar:

1. **Funcionalidades implementadas** (con datos mock)
2. **Funcionalidades pendientes** por pantalla
3. **Funcionalidades que sobran** (sin respaldo en BD)
4. **Funcionalidades faltantes** (en BD pero no en el módulo)

---

***REMOVED******REMOVED*** 🗄️ Estructura de Base de Datos Relevante

***REMOVED******REMOVED******REMOVED*** Tablas relacionadas con Propuestas/Retos:

```sql
-- Tabla principal de retos
retos (
  rto_id,
  rto_estado,                    -- 'OPEN','FULL','CONFIRMED','CANCELLED'
  rto_max_jugadores,
  rto_jugadores_confirmados,
  rto_expira_en,
  rto_creado_en,
  rto_mensaje
)

-- Postulaciones a retos
reto_postulaciones (
  rtp_id,
  rtp_estado,                    -- 'PENDIENTE','ACEPTADA','RECHAZADA','CANCELADA'
  rtp_fecha,
  rtp_usuario,
  rtp_reto
)

-- Mensajes en postulaciones (chat)
reto_postulacion_mensajes (
  rpm_id,
  rpm_mensaje,
  rpm_fecha,
  rpm_leido,                     -- 'SI','NO'
  rpm_postulacion,
  rpm_usuario
)

-- Reservas vinculadas a retos
reservas (
  rsv_id,
  rsv_fecha,
  rsv_hora_inicio,
  rsv_hora_fin,
  rsv_estado,
  rsv_necesita_rival,            -- 'SI','NO'
  rsv_reto,                      -- FK a retos
  rsv_cancha,
  rsv_reservador
)
```

**Relación:** `reservas.rsv_reto → retos.rto_id` (1:1)

---

***REMOVED******REMOVED*** ✅ Funcionalidades Implementadas (Estado Actual)

***REMOVED******REMOVED******REMOVED*** 1. ProposalsScreen (Lista)

**Implementado:**

- ✅ Lista de propuestas con filtros de estado (all, open, my_proposals, applied)
- ✅ Filtro por deporte
- ✅ Tarjetas con información básica (fecha, hora, ubicación, organizador)
- ✅ Estado de la propuesta (open, closed, confirmed, cancelled)
- ✅ Navegación a detalle
- ✅ Botón FAB para crear propuesta

**Usa datos mock:** Sí (`mockProposals`)

***REMOVED******REMOVED******REMOVED*** 2. ProposalDetailScreen (Detalle)

**Implementado:**

- ✅ Header con gradiente y detalles del partido
- ✅ Información del organizador
- ✅ Mapa de ubicación
- ✅ Lista de participantes confirmados
- ✅ Botón "Postularse" (si aplica)
- ✅ Navegación a gestión de participantes
- ✅ Modal de éxito al postularse

**Usa datos mock:** Sí (`mockProposals`)

***REMOVED******REMOVED******REMOVED*** 3. ProposalParticipantsScreen (Gestión)

**Implementado:**

- ✅ Lista de participantes confirmados
- ✅ Lista de participantes pendientes
- ✅ Aceptar/Rechazar postulaciones (organizador)
- ✅ Remover participante confirmado
- ✅ Estadísticas (confirmados/pendientes/necesarios)

**Usa datos mock:** Sí (`mockProposals`)

***REMOVED******REMOVED******REMOVED*** 4. CreateProposalScreen (Crear)

**Implementado:**

- ✅ Formulario de creación
- ✅ Selección de deporte
- ✅ Fecha y hora
- ✅ Selección de cancha
- ✅ Formato de partido (Singles, Dobles, etc.)
- ✅ Nivel de habilidad
- ✅ Número de jugadores necesarios
- ✅ Descripción opcional
- ✅ Validación de formulario
- ✅ Modal de éxito al crear

**Usa datos mock:** Sí (`mockCourts`, `mockSports`)

---

***REMOVED******REMOVED*** 🚨 Funcionalidades Pendientes por Pantalla

***REMOVED******REMOVED******REMOVED*** ProposalsScreen

| Funcionalidad                                | Estado             | Prioridad | Respaldo BD                  |
| -------------------------------------------- | ------------------ | --------- | ---------------------------- |
| Integración Supabase (queries reales)        | ⏳ Pendiente       | 🔴 Alta   | ✅ Sí (`retos` + `reservas`) |
| Paginación/Infinite scroll                   | ⏳ Pendiente       | 🟡 Media  | ✅ Sí                        |
| Filtro por fecha específica                  | ⏳ Pendiente       | 🟡 Media  | ✅ Sí                        |
| Pull-to-refresh funcional                    | ⚠️ Mock            | 🟢 Baja   | ✅ Sí                        |
| Manejo de retos expirados (`rto_expira_en`)  | ❌ No implementado | 🔴 Alta   | ✅ Sí                        |
| Indicador visual de retos próximos a expirar | ❌ No implementado | 🟡 Media  | ✅ Sí                        |

***REMOVED******REMOVED******REMOVED*** ProposalDetailScreen

| Funcionalidad                              | Estado                  | Prioridad | Respaldo BD                         |
| ------------------------------------------ | ----------------------- | --------- | ----------------------------------- |
| Integración Supabase (queries reales)      | ⏳ Pendiente            | 🔴 Alta   | ✅ Sí                               |
| Chat con organizador                       | ❌ No implementado      | 🔴 Alta   | ✅ Sí (`reto_postulacion_mensajes`) |
| Cancelar postulación                       | ⚠️ Implementado parcial | 🟡 Media  | ✅ Sí                               |
| Actualización en tiempo real (estado reto) | ❌ No implementado      | 🟡 Media  | ✅ Sí (Supabase Realtime)           |
| Ver historial de cambios de estado         | ❌ No implementado      | 🟢 Baja   | ❌ No (falta tabla)                 |
| Compartir propuesta                        | ❌ No implementado      | 🟢 Baja   | N/A                                 |
| Reportar propuesta                         | ❌ No implementado      | 🟡 Media  | ❌ No (falta tabla)                 |

***REMOVED******REMOVED******REMOVED*** ProposalParticipantsScreen

| Funcionalidad                                         | Estado                   | Prioridad | Respaldo BD                         |
| ----------------------------------------------------- | ------------------------ | --------- | ----------------------------------- |
| Integración Supabase (queries reales)                 | ⏳ Pendiente             | 🔴 Alta   | ✅ Sí                               |
| Chat individual con participante                      | ❌ No implementado       | 🔴 Alta   | ✅ Sí (`reto_postulacion_mensajes`) |
| Ver perfil completo del participante                  | ❌ No implementado       | 🟡 Media  | ✅ Sí (`usuarios`)                  |
| Notificaciones al aceptar/rechazar                    | ❌ No implementado       | 🔴 Alta   | ✅ Sí (`notificaciones`)            |
| Historial de decisiones (quién aceptó/rechazó cuándo) | ❌ No implementado       | 🟢 Baja   | ❌ No (falta columna timestamp)     |
| Límite de cupos (validar `rto_max_jugadores`)         | ⚠️ UI muestra, no valida | 🔴 Alta   | ✅ Sí                               |

***REMOVED******REMOVED******REMOVED*** CreateProposalScreen

| Funcionalidad                          | Estado             | Prioridad | Respaldo BD                           |
| -------------------------------------- | ------------------ | --------- | ------------------------------------- |
| Integración Supabase (insert real)     | ⏳ Pendiente       | 🔴 Alta   | ✅ Sí (`retos` + `reservas`)          |
| Validación de disponibilidad de cancha | ❌ No implementado | 🔴 Alta   | ✅ Sí (`reservas` existentes)         |
| Cálculo automático de precio total     | ❌ No implementado | 🟡 Media  | ✅ Sí (`canchas.cnc_precio_hora`)     |
| Selección desde reservas existentes    | ❌ No implementado | 🟡 Media  | ✅ Sí (`reservas.rsv_necesita_rival`) |
| Fecha de expiración del reto           | ❌ No implementado | 🔴 Alta   | ✅ Sí (`rto_expira_en`)               |
| Configurar límite de jugadores         | ⚠️ Implementado UI | 🔴 Alta   | ✅ Sí (`rto_max_jugadores`)           |
| Guardar como borrador                  | ❌ No implementado | 🟢 Baja   | ❌ No (falta tabla)                   |

---

***REMOVED******REMOVED*** ❌ Funcionalidades QUE SOBRAN (Sin respaldo en BD)

***REMOVED******REMOVED******REMOVED*** 1. **Nivel de Habilidad (SkillLevel)**

```typescript
skillLevel: SkillLevel; // "beginner" | "intermediate" | "advanced" | "expert"
```

**Problema:** No existe columna `nivel_habilidad` o similar en ninguna tabla.

**Decisión:**

- 🗑️ **ELIMINAR** de la UI si no se planea agregar a BD
- 🔄 **AGREGAR** columna `rto_nivel_habilidad` si se quiere mantener
- 🎯 **ALTERNATIVA:** Mover a tabla `usuarios` como perfil del jugador

---

***REMOVED******REMOVED******REMOVED*** 2. **Formato de Partido (format)**

```typescript
format: string; // "Singles", "Dobles", "2v2", etc.
```

**Problema:** No existe columna `formato` en `retos` ni `reservas`.

**Decisión:**

- 🗑️ **ELIMINAR** si no es esencial
- 🔄 **AGREGAR** columna `rto_formato` si se quiere mantener
- 🎯 **ALTERNATIVA:** Inferir desde `rto_max_jugadores` (2=singles, 4=dobles, etc.)

---

***REMOVED******REMOVED******REMOVED*** 3. **Descripción de la Propuesta**

```typescript
description?: string;
```

**Problema:** Existe `rto_mensaje` en `retos`, pero **no está siendo usado** en CreateProposalScreen.

**Decisión:**

- ✅ **MANTENER** - Mapear `description` → `rto_mensaje`
- 🔄 **CORREGIR** formulario para incluir este campo

---

***REMOVED******REMOVED******REMOVED*** 4. **Rating y Partidos Jugados del Organizador**

```typescript
interface ProposalOrganizer {
  rating: number;
  matchesPlayed: number;
}
```

**Problema:** No existen columnas `rating` o `partidos_jugados` en tabla `usuarios`.

**Decisión:**

- 🗑️ **ELIMINAR** si no se planea agregar
- 🔄 **AGREGAR** tabla `estadisticas_jugador` con estas métricas
- 🎯 **ALTERNATIVA:** Calcular dinámicamente desde `calificaciones_jugador`

---

***REMOVED******REMOVED*** ➕ Funcionalidades FALTANTES (En BD pero no en el módulo)

***REMOVED******REMOVED******REMOVED*** 1. **Sistema de Mensajería (Chat)**

**Tabla:** `reto_postulacion_mensajes`

```sql
CREATE TABLE reto_postulacion_mensajes (
  rpm_id bigint PRIMARY KEY,
  rpm_mensaje text NOT NULL,
  rpm_fecha timestamp,
  rpm_leido varchar(2),           -- 'SI','NO'
  rpm_postulacion bigint,          -- FK a reto_postulaciones
  rpm_usuario bigint               -- FK a usuarios
)
```

**Implementación requerida:**

- [ ] Pantalla de chat entre organizador y postulante
- [ ] Indicador de mensajes no leídos
- [ ] Envío/recepción de mensajes
- [ ] Marcado de mensajes como leídos
- [ ] Notificaciones push de nuevos mensajes

**Prioridad:** 🔴 Alta (funcionalidad crítica de comunicación)

---

***REMOVED******REMOVED******REMOVED*** 2. **Gestión de Estados de Reto**

**Columna:** `retos.rto_estado`

Estados en BD:

- `OPEN` - Aceptando postulaciones
- `FULL` - Cupos llenos
- `CONFIRMED` - Partido confirmado
- `CANCELLED` - Cancelado

**Implementación actual:**

```typescript
type ProposalStatus = "open" | "closed" | "confirmed" | "cancelled";
```

**Problemas:**

- ❌ No hay transición automática `OPEN` → `FULL` al llenar cupos
- ❌ No hay UI para marcar como `CONFIRMED`
- ❌ No hay validación al cancelar (`CANCELLED`)

**Tareas:**

- [ ] Lógica automática: `OPEN` → `FULL` cuando `jugadores_confirmados >= max_jugadores`
- [ ] Botón "Confirmar partido" (organizador)
- [ ] Botón "Cancelar partido" (organizador)
- [ ] Validaciones de estado en todas las acciones

**Prioridad:** 🔴 Alta

---

***REMOVED******REMOVED******REMOVED*** 3. **Fecha de Expiración del Reto**

**Columna:** `retos.rto_expira_en` (timestamp)

**Implementación requerida:**

- [ ] Campo en CreateProposalScreen para configurar expiración
- [ ] Cálculo automático (ej: 48h antes del partido)
- [ ] Job/cronjob para marcar retos expirados como `CANCELLED`
- [ ] Indicador visual de tiempo restante
- [ ] Filtro para ocultar retos expirados

**Prioridad:** 🔴 Alta (evita propuestas obsoletas)

---

***REMOVED******REMOVED******REMOVED*** 4. **Vinculación con Reservas**

**Columna:** `reservas.rsv_reto` (FK a `retos`)

**Problema:** El módulo no muestra la relación 1:1 entre reserva y reto.

**Implementación requerida:**

- [ ] Crear reto al crear reserva con `necesita_rival = 'SI'`
- [ ] Mostrar detalles de reserva en ProposalDetailScreen
- [ ] Validar que solo reservas con `rsv_necesita_rival = 'SI'` tengan reto
- [ ] Al aceptar propuesta, validar estado de reserva (`rsv_estado`)

**Prioridad:** 🔴 Alta (integridad de datos)

---

***REMOVED******REMOVED******REMOVED*** 5. **Cancelación de Postulación**

**Columna:** `reto_postulaciones.rtp_estado = 'CANCELADA'`

**Implementación actual:** Hook `cancelApplication` existe pero no persiste.

**Tareas:**

- [ ] Endpoint/mutation de Supabase para actualizar estado
- [ ] UI en ProposalDetailScreen (si ya postulado)
- [ ] Notificación al organizador

**Prioridad:** 🟡 Media

---

***REMOVED******REMOVED******REMOVED*** 6. **Notificaciones**

**Tabla:** `notificaciones`

Eventos que deberían generar notificación:

- Nueva postulación a mi reto
- Postulación aceptada/rechazada
- Reto confirmado
- Reto cancelado
- Nuevo mensaje en chat
- Reto próximo a expirar

**Implementación requerida:**

- [ ] Service para crear notificaciones
- [ ] Hook `useNotifications` para consultar
- [ ] Badge de notificaciones no leídas
- [ ] Pantalla de lista de notificaciones
- [ ] Integración con push notifications (Expo)

**Prioridad:** 🔴 Alta (experiencia de usuario crítica)

---

***REMOVED******REMOVED*** 📊 Resumen de Tareas por Prioridad

***REMOVED******REMOVED******REMOVED*** 🔴 Alta Prioridad (Bloquean funcionalidad core)

1. **Integración Supabase** en todos los hooks (reemplazar mocks)
2. **Sistema de Chat** (`reto_postulacion_mensajes`)
3. **Gestión de estados de reto** (transiciones automáticas)
4. **Fecha de expiración** (`rto_expira_en`)
5. **Vinculación reserva-reto** (integridad)
6. **Notificaciones** (eventos críticos)
7. **Validación de cupos** al aceptar postulación

***REMOVED******REMOVED******REMOVED*** 🟡 Media Prioridad (Mejoran experiencia)

8. Cancelar postulación (persistencia)
9. Validación de disponibilidad de cancha
10. Cálculo de precio total
11. Filtro por fecha específica
12. Ver perfil completo de participante
13. Actualización en tiempo real (Supabase Realtime)

***REMOVED******REMOVED******REMOVED*** 🟢 Baja Prioridad (Nice to have)

14. Paginación
15. Compartir propuesta
16. Reportar propuesta
17. Guardar borrador
18. Historial de cambios de estado

---

***REMOVED******REMOVED*** 🗑️ Decisiones sobre Campos que Sobran

***REMOVED******REMOVED******REMOVED*** Opción A: Eliminar de UI

Si se decide **NO agregar** estas columnas a BD:

```diff
- skillLevel: SkillLevel;
- format: string;
- organizer.rating: number;
- organizer.matchesPlayed: number;
```

**Archivos a modificar:**

- `proposals.mock.ts` - Eliminar tipos
- `ProposalCard.tsx` - Remover visualización
- `CreateProposalScreen.tsx` - Eliminar campos de formulario
- `ProposalDetailHeader.tsx` - Ajustar UI

***REMOVED******REMOVED******REMOVED*** Opción B: Agregar a BD (Recomendado)

**Migrations SQL:**

```sql
-- Agregar a tabla retos
ALTER TABLE retos
  ADD COLUMN rto_formato varchar(20),
  ADD COLUMN rto_nivel_habilidad varchar(20);

-- Agregar tabla estadisticas_jugador
CREATE TABLE estadisticas_jugador (
  esj_id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  esj_usuario bigint NOT NULL REFERENCES usuarios(usr_id),
  esj_calificacion_promedio numeric(3,2) DEFAULT 0.00,
  esj_partidos_jugados integer DEFAULT 0,
  esj_partidos_ganados integer DEFAULT 0,
  esj_racha_actual integer DEFAULT 0,
  UNIQUE(esj_usuario)
);
```

---

***REMOVED******REMOVED*** 🎯 Plan de Acción Sugerido

***REMOVED******REMOVED******REMOVED*** Fase 1: Correcciones Críticas (Sprint 1-2)

1. ✅ Decidir sobre campos que sobran (Eliminar vs Agregar a BD)
2. 🔧 Implementar integración Supabase en todos los hooks
3. 🔧 Agregar gestión de `rto_expira_en`
4. 🔧 Implementar transiciones automáticas de estado
5. 🔧 Validar cupos al aceptar postulación

***REMOVED******REMOVED******REMOVED*** Fase 2: Funcionalidades Esenciales (Sprint 3-4)

6. 💬 Implementar sistema de chat (`reto_postulacion_mensajes`)
7. 🔔 Implementar notificaciones básicas
8. 🔗 Vincular correctamente reserva-reto

***REMOVED******REMOVED******REMOVED*** Fase 3: Mejoras de UX (Sprint 5-6)

9. 🎨 Validación de disponibilidad de cancha
10. 📊 Ver perfil completo de participante
11. ⏱️ Actualización en tiempo real
12. 💰 Cálculo de precio total

***REMOVED******REMOVED******REMOVED*** Fase 4: Extras (Backlog)

13. 📄 Paginación
14. 🔗 Compartir propuesta
15. 🚨 Reportar propuesta
16. 📝 Guardar borradores

---

***REMOVED******REMOVED*** 📝 Notas Finales

- El módulo tiene **buena arquitectura** (feature-first, componentes reutilizables)
- Los datos mock están **bien estructurados** y facilitan el desarrollo
- La transición a Supabase será **directa** porque los tipos están alineados
- **Falta crítica:** Sistema de chat y notificaciones son bloqueantes
- **Decisión urgente:** Definir si mantener/eliminar `skillLevel` y `format`

---

***REMOVED******REMOVED*** Changelog

**Enero 2025:**

- ✅ Análisis inicial del módulo vs BD
- ✅ Identificación de funcionalidades faltantes
- ✅ Priorización de tareas pendientes
