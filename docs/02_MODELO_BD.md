***REMOVED*** 02 - Modelo de Base de Datos ReTico

**Sistema de Reservas de Canchas Deportivas**  
**Última actualización:** 20 de enero de 2026

---

***REMOVED******REMOVED*** 📊 Convención de Nomenclatura

***REMOVED******REMOVED******REMOVED*** Patrón de Nombres

Todas las tablas y columnas siguen un patrón consistente:
- **Tablas**: nombre en español, snake_case, singular
- **Columnas**: `prefijo_nombre_columna` donde prefijo es un código de 3 letras
- **Claves primarias**: `id_prefijo` (ej: `usr_id`, `cnc_id`)
- **Timestamps**: `fecha_accion_prefijo` (ej: `usr_fecha_registro`)

***REMOVED******REMOVED******REMOVED*** Sufijos de Tablas

| Sufijo | Tabla | Descripción |
|--------|-------|-------------|
| USR | usuarios | Usuarios del sistema |
| OAP | oauth_proveedores | Proveedores OAuth (Google, Facebook) |
| OAC | oauth_cuentas | Cuentas OAuth vinculadas |
| TPU | tipos_usuario | Tipos de usuario (roles) |
| DPR | deportes | Catálogo de deportes |
| CNC | canchas | Canchas deportivas |
| HRC | horarios_cancha | Horarios disponibles de canchas |
| IMG | imagenes_cancha | Imágenes de canchas |
| RSV | reservas | Reservas de canchas |
| EQP | equipos | Equipos de jugadores |
| EQJ | equipo_jugador | Jugadores por equipo (N:N) |
| RXE | reserva_equipo | Equipos en reservas (N:N) |
| CLC | calificaciones_cancha | Calificaciones de canchas |
| CLE | calificaciones_equipo | Calificaciones de equipos |
| COM | comentarios_cancha | Comentarios en canchas |
| RTP | reto_postulaciones | Postulaciones a retos |
| RPM | reto_postulacion_mensajes | Mensajes de postulaciones |
| PLN | planes | Planes de suscripción |
| PLL | plan_limites | Límites por plan |
| SCP | suscripciones | Suscripciones activas |
| PGO | pagos | Pagos de suscripciones |

---

***REMOVED******REMOVED*** 🔑 Tipos Enumerados

***REMOVED******REMOVED******REMOVED*** Roles de Usuario (usr_rol)
```sql
JUGADOR
ADMINISTRADOR_CANCHA
ADMINISTRADOR_SISTEMA
```

***REMOVED******REMOVED******REMOVED*** Proveedores OAuth (usr_auth_provider)
```sql
LOCAL
GOOGLE
FACEBOOK
APPLE
```

***REMOVED******REMOVED******REMOVED*** Estados de Reserva (rsv_estado)
```sql
PENDIENTE      -- Esperando aceptación del admin
ACEPTADA       -- Confirmada por admin
RECHAZADA      -- Rechazada por admin
CANCELADA      -- Cancelada por usuario
PAGADA         -- Pago confirmado
```

***REMOVED******REMOVED******REMOVED*** Estados de Cancha (cnc_estado)
```sql
ACTIVA                  -- Operando normalmente
SUSPENDIDA_POR_PLAN     -- Suspendida por falta de pago
INACTIVA                -- Desactivada por el admin
```

***REMOVED******REMOVED******REMOVED*** Estados de Suscripción (scp_estado)
```sql
ACTIVA              -- Vigente y pagada
PENDIENTE_PAGO      -- Esperando confirmación de pago
EN_GRACIA           -- Período de gracia post-vencimiento
SUSPENDIDA          -- Suspendida temporalmente
CANCELADA           -- Cancelada por usuario
EXPIRADA            -- Venció sin renovación
RECHAZADA           -- Pago rechazado
PRUEBA              -- Período de prueba
```

***REMOVED******REMOVED******REMOVED*** Estados de Pago (pgo_estado)
```sql
PENDIENTE       -- Esperando procesamiento
APROBADO        -- Pago exitoso
RECHAZADO       -- Pago fallido
CANCELADO       -- Cancelado por usuario
REEMBOLSADO     -- Dinero devuelto
EN_PROCESO      -- Procesando
EXPIRADO        -- Tiempo de pago expirado
```

***REMOVED******REMOVED******REMOVED*** Estados de Postulación (rtp_estado)
```sql
PENDIENTE      -- Esperando respuesta
ACEPTADA       -- Aceptada por creador del reto
RECHAZADA      -- Rechazada
CANCELADA      -- Cancelada por postulante
```

***REMOVED******REMOVED******REMOVED*** Estados de Invitación a Equipo (eqj_estado)
```sql
EN_SOLICITUD   -- Esperando respuesta
ACEPTADA       -- Miembro activo
RECHAZADA      -- Rechazó la invitación
```

***REMOVED******REMOVED******REMOVED*** Tipo de Plan (pln_tipo)
```sql
MENSUAL
ANUAL
```

***REMOVED******REMOVED******REMOVED*** Valores SI/NO
```sql
SI
NO
```

---

***REMOVED******REMOVED*** 📋 Tablas Principales

***REMOVED******REMOVED******REMOVED*** 1. usuarios (USR)

Tabla central de usuarios del sistema.

| Campo | Tipo | Nullable | Default | Descripción |
|-------|------|----------|---------|-------------|
| `usr_id` | bigint | NO | AUTO | PK |
| `usr_nombre` | varchar(50) | NO | - | Nombre |
| `usr_apellido` | varchar(50) | SÍ | NULL | Apellido |
| `usr_email` | varchar(150) | NO | - | Email único |
| `usr_clave` | text | SÍ | NULL | Hash de contraseña |
| `usr_auth_provider` | varchar(30) | NO | 'LOCAL' | Proveedor de auth |
| `usr_email_verificado` | varchar(2) | NO | 'NO' | SI/NO |
| `usr_celular` | varchar(20) | SÍ | NULL | Teléfono |
| `usr_codigo_pais` | varchar(5) | SÍ | NULL | +506, +1, etc |
| `usr_foto_perfil` | text | SÍ | NULL | URL foto |
| `usr_fecha_registro` | timestamp | NO | now() | Fecha registro |
| `usr_activo` | varchar(2) | NO | 'SI' | SI/NO |
| `usr_rol` | bigint | NO | - | FK → tipos_usuario |

**Constraints:**
- `UNIQUE (usr_email)`
- `CHECK (usr_email_verificado IN ('SI', 'NO'))`
- `CHECK (usr_activo IN ('SI', 'NO'))`

---

***REMOVED******REMOVED******REMOVED*** 2. canchas (CNC)

Canchas deportivas publicadas por administradores.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `cnc_id` | bigint | NO | PK |
| `cnc_nombre` | varchar(150) | NO | Nombre de la cancha |
| `cnc_descripcion` | text | SÍ | Descripción |
| `cnc_direccion` | text | NO | Dirección física |
| `cnc_latitud` | numeric(10,7) | NO | Coordenada GPS |
| `cnc_longitud` | numeric(10,7) | NO | Coordenada GPS |
| `cnc_precio_hora` | numeric(10,2) | NO | Precio por hora |
| `cnc_activa` | varchar(2) | NO | SI/NO |
| `cnc_reputacion` | numeric(3,2) | NO | 0.00 - 5.00 |
| `cnc_codigo_pais` | varchar(5) | NO | Código país |
| `cnc_celular` | varchar(20) | NO | Teléfono contacto |
| `cnc_estado` | varchar(25) | NO | ACTIVA, SUSPENDIDA, INACTIVA |
| `cnc_visible_mapa` | varchar(2) | NO | SI/NO |
| `cnc_bloquear_reservas` | varchar(2) | NO | SI/NO |
| `cnc_deporte` | integer | NO | FK → deportes |
| `cnc_administrador` | bigint | SÍ | FK → usuarios |

**Constraints:**
- `CHECK (cnc_activa IN ('SI','NO'))`
- `CHECK (cnc_estado IN ('ACTIVA','SUSPENDIDA_POR_PLAN','INACTIVA'))`
- `CHECK (cnc_visible_mapa IN ('SI','NO'))`
- `CHECK (cnc_bloquear_reservas IN ('SI','NO'))`

---

***REMOVED******REMOVED******REMOVED*** 3. horarios_cancha (HRC)

Horarios disponibles por día de la semana para cada cancha.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `hrc_id` | bigint | NO | PK |
| `hrc_dia_semana` | integer | NO | 1=Lunes, 7=Domingo |
| `hrc_hora_inicio` | time | NO | Hora apertura |
| `hrc_hora_fin` | time | NO | Hora cierre |
| `hrc_activo` | varchar(2) | NO | SI/NO |
| `hrc_cancha` | bigint | NO | FK → canchas |

**Constraints:**
- `CHECK (hrc_dia_semana BETWEEN 1 AND 7)`
- `CHECK (hrc_hora_inicio < hrc_hora_fin)`
- `CHECK (hrc_activo IN ('SI','NO'))`

**Ejemplo:**
```sql
-- Cancha abierta Lunes a Viernes 08:00-22:00
INSERT INTO horarios_cancha VALUES
  (1, '08:00', '22:00', 'SI', 123), -- Lunes
  (2, '08:00', '22:00', 'SI', 123), -- Martes
  ...
  (5, '08:00', '22:00', 'SI', 123); -- Viernes
```

---

***REMOVED******REMOVED******REMOVED*** 4. imagenes_cancha (IMG)

Imágenes de las canchas (logos, covers, galería).

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `img_id` | bigint | NO | PK |
| `img_url` | text | NO | URL pública de Supabase Storage |
| `img_nombre` | varchar(100) | SÍ | Nombre original |
| `img_cancha` | bigint | NO | FK → canchas |

**Límites sugeridos:**
- 1 logo principal
- 1 cover (portada)
- Hasta 6 imágenes de galería

---

***REMOVED******REMOVED******REMOVED*** 5. reservas (RSV)

Reservas de canchas por usuarios/equipos.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `rsv_id` | bigint | NO | PK |
| `rsv_fecha` | date | NO | Fecha de la reserva |
| `rsv_hora_inicio` | time | NO | Hora inicio |
| `rsv_hora_fin` | time | NO | Hora fin |
| `rsv_estado` | varchar(20) | NO | Estado (ver enum) |
| `rsv_fecha_creacion` | timestamp | NO | Timestamp creación |
| `rsv_precio_hora` | numeric(10,2) | NO | Precio al momento |
| `rsv_pago` | numeric(10,2) | SÍ | Monto pagado |
| `rsv_necesita_rival` | varchar(2) | NO | SI/NO (para retos) |
| `rsv_reservador` | bigint | NO | FK → usuarios |
| `rsv_cancha` | bigint | NO | FK → canchas |

**Constraints:**
- `CHECK (rsv_estado IN ('PENDIENTE','ACEPTADA','RECHAZADA','CANCELADA','PAGADA'))`
- `CHECK (rsv_hora_inicio < rsv_hora_fin)`
- `CHECK (rsv_necesita_rival IN ('SI','NO'))`

---

***REMOVED******REMOVED******REMOVED*** 6. equipos (EQP)

Equipos creados por usuarios para jugar en grupo.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `eqp_id` | bigint | NO | PK |
| `eqp_nombre` | varchar(150) | NO | Nombre del equipo |
| `eqp_activo` | varchar(2) | NO | SI/NO |
| `eqp_fecha_creacion` | timestamp | NO | Timestamp |
| `eqp_reputacion` | numeric(3,2) | NO | 0.00 - 5.00 |
| `eqp_creador` | bigint | NO | FK → usuarios |

---

***REMOVED******REMOVED******REMOVED*** 7. equipo_jugador (EQJ)

Relación N:N entre equipos y jugadores.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `eqj_jugador` | bigint | NO | FK → usuarios (PK compuesta) |
| `eqj_equipo` | bigint | NO | FK → equipos (PK compuesta) |
| `eqj_fecha_ingreso` | timestamp | NO | Timestamp |
| `eqj_estado` | varchar(20) | NO | EN_SOLICITUD, ACEPTADA, RECHAZADA |

**PK:** `(eqj_jugador, eqj_equipo)`

---

***REMOVED******REMOVED******REMOVED*** 8. reto_postulaciones (RTP)

Postulaciones de usuarios/equipos a reservas que "necesitan rival".

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `rtp_id` | bigint | NO | PK |
| `rtp_estado` | varchar(20) | NO | PENDIENTE, ACEPTADA, RECHAZADA, CANCELADA |
| `rtp_fecha` | timestamp | NO | Timestamp |
| `rtp_reserva` | bigint | NO | FK → reservas |
| `rtp_usuario` | bigint | NO | FK → usuarios |

**Constraints:**
- `UNIQUE (rtp_reserva, rtp_usuario)` - Un usuario solo puede postular 1 vez

---

***REMOVED******REMOVED******REMOVED*** 9. reto_postulacion_mensajes (RPM)

Chat entre creador de reto y postulante.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `rpm_id` | bigint | NO | PK |
| `rpm_mensaje` | text | NO | Contenido |
| `rpm_fecha` | timestamp | NO | Timestamp |
| `rpm_leido` | varchar(2) | NO | SI/NO |
| `rpm_postulacion` | bigint | NO | FK → reto_postulaciones |
| `rpm_usuario` | bigint | NO | FK → usuarios (autor) |

---

***REMOVED******REMOVED******REMOVED*** 10. planes (PLN)

Planes de suscripción para administradores de canchas.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `pln_id` | integer | NO | PK |
| `pln_nombre` | varchar(50) | NO | Nombre del plan |
| `pln_descripcion` | text | SÍ | Descripción |
| `pln_precio` | numeric(10,2) | NO | Precio |
| `pln_tipo` | varchar(15) | NO | MENSUAL/ANUAL |
| `pln_tipo_usuario` | bigint | NO | FK → tipos_usuario |

---

***REMOVED******REMOVED******REMOVED*** 11. plan_limites (PLL)

Límites y características de cada plan.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `pll_max_equipos` | integer | NO | Máx equipos (jugador) |
| `pll_muestra_publicidad` | varchar(2) | NO | SI/NO |
| `pll_max_canchas` | integer | SÍ | Máx canchas (admin) |
| `pll_plan` | integer | NO | FK → planes (PK) |

**PK:** `pll_plan` (relación 1:1 con planes)

---

***REMOVED******REMOVED******REMOVED*** 12. suscripciones (SCP)

Suscripciones activas de usuarios.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `scp_id` | bigint | NO | PK |
| `scp_fecha_inicio` | date | NO | Inicio vigencia |
| `scp_fecha_fin` | date | SÍ | Fin vigencia |
| `scp_estado` | varchar(20) | NO | Ver enum estados |
| `scp_plan` | integer | NO | FK → planes |
| `scp_usuario` | bigint | NO | FK → usuarios |

---

***REMOVED******REMOVED******REMOVED*** 13. pagos (PGO)

Historial de pagos de suscripciones.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `pgo_id` | bigint | NO | PK |
| `pgo_monto` | numeric(10,2) | NO | Monto pagado |
| `pgo_metodo` | varchar(50) | SÍ | Tarjeta, Sinpe, etc |
| `pgo_referencia_externa` | varchar(150) | SÍ | ID de Stripe/PayPal |
| `pgo_estado` | varchar(20) | NO | Ver enum estados |
| `pgo_fecha` | timestamp | NO | Timestamp |
| `pgo_suscripcion` | bigint | NO | FK → suscripciones |

---

***REMOVED******REMOVED*** 🔗 Diagrama de Relaciones

```
tipos_usuario (TPU)
    ├── usuarios (USR) [usr_rol]
    └── planes (PLN) [pln_tipo_usuario]

oauth_proveedores (OAP)
    └── oauth_cuentas (OAC) [oac_oauth_proveedor]

usuarios (USR)
    ├── oauth_cuentas (OAC) [oac_usuario] (1:1)
    ├── canchas (CNC) [cnc_administrador]
    ├── equipos (EQP) [eqp_creador]
    ├── equipo_jugador (EQJ) [eqj_jugador] (N:N)
    ├── reservas (RSV) [rsv_reservador]
    ├── comentarios_cancha (COM) [com_usuario]
    ├── reto_postulaciones (RTP) [rtp_usuario]
    ├── reto_postulacion_mensajes (RPM) [rpm_usuario]
    └── suscripciones (SCP) [scp_usuario]

deportes (DPR)
    └── canchas (CNC) [cnc_deporte]

canchas (CNC)
    ├── horarios_cancha (HRC) [hrc_cancha]
    ├── imagenes_cancha (IMG) [img_cancha]
    ├── reservas (RSV) [rsv_cancha]
    ├── calificaciones_cancha (CLC) [clc_cancha]
    └── comentarios_cancha (COM) [com_cancha]

equipos (EQP)
    ├── equipo_jugador (EQJ) [eqj_equipo] (N:N)
    ├── reserva_equipo (RXE) [rxe_equipo] (N:N)
    └── calificaciones_equipo (CLE) [cle_equipo]

reservas (RSV)
    ├── reserva_equipo (RXE) [rxe_reserva] (N:N)
    └── reto_postulaciones (RTP) [rtp_reserva]

reto_postulaciones (RTP)
    └── reto_postulacion_mensajes (RPM) [rpm_postulacion]

planes (PLN)
    ├── plan_limites (PLL) [pll_plan] (1:1)
    └── suscripciones (SCP) [scp_plan]

suscripciones (SCP)
    └── pagos (PGO) [pgo_suscripcion]
```

---

***REMOVED******REMOVED*** 🎯 Casos de Uso Principales

***REMOVED******REMOVED******REMOVED*** 1. Crear Cancha
```sql
INSERT INTO canchas (
  cnc_nombre, cnc_direccion, cnc_latitud, cnc_longitud,
  cnc_precio_hora, cnc_deporte, cnc_administrador
) VALUES (...);

-- Agregar horarios
INSERT INTO horarios_cancha (hrc_dia_semana, hrc_hora_inicio, hrc_hora_fin, hrc_cancha)
VALUES (1, '08:00', '22:00', cancha_id);

-- Agregar imágenes
INSERT INTO imagenes_cancha (img_url, img_cancha)
VALUES ('https://...', cancha_id);
```

***REMOVED******REMOVED******REMOVED*** 2. Crear Reserva
```sql
INSERT INTO reservas (
  rsv_fecha, rsv_hora_inicio, rsv_hora_fin,
  rsv_precio_hora, rsv_necesita_rival,
  rsv_reservador, rsv_cancha
) VALUES (...);
```

***REMOVED******REMOVED******REMOVED*** 3. Postular a Reto
```sql
-- Usuario A crea reserva con necesita_rival = 'SI'
INSERT INTO reservas (..., rsv_necesita_rival = 'SI');

-- Usuario B postula
INSERT INTO reto_postulaciones (rtp_reserva, rtp_usuario)
VALUES (reserva_id, usuario_b_id);

-- Chat entre ambos
INSERT INTO reto_postulacion_mensajes (rpm_mensaje, rpm_postulacion, rpm_usuario)
VALUES ('¿A qué hora llegamos?', postulacion_id, usuario_b_id);
```

---

***REMOVED******REMOVED*** 📝 TypeScript Types

Todos los tipos están definidos en `src/types/entities/`:

```typescript
import {
  User,
  Court,
  Reservation,
  Team,
  Plan,
  Subscription,
  Payment,
  CourtRating,
  TeamRating,
  Comment,
  ChallengeProposal,
  Sport
} from '@/types';
```

---

**Siguiente:** [03 - Sistema de Autenticación](./03_AUTENTICACION.md)
