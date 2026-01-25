***REMOVED*** Implementación de Creación de Reservas y Retos

***REMOVED******REMOVED*** Resumen

Se ha implementado la funcionalidad completa para crear reservas y retos desde la pantalla de detalle de la cancha (`CourtDetailScreen`).

***REMOVED******REMOVED*** Archivos Creados

***REMOVED******REMOVED******REMOVED*** 1. `src/features/courts/hooks/useCreateReservation.ts`

Hook personalizado que maneja la lógica de creación de reservas y retos opcionalmente.

**Características:**
- Crea reservas en la base de datos
- Maneja la creación de retos cuando el usuario marca "Necesito rival"
- Calcula automáticamente la hora de fin (1 hora después del inicio)
- Formatea correctamente las horas al formato de la BD (HH:MM:SS)
- Maneja estados de carga y errores
- Vincula el reto con la reserva mediante `challengeId`

**Parámetros de entrada:**
```typescript
interface CreateReservationParams {
  courtId: number;
  bookerId: number;
  date: string; // ISO format YYYY-MM-DD
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format (se calcula automáticamente)
  pricePerHour: number;
  comment?: string;
  needsRival: boolean;
  challengeData?: {
    maxPlayers: number;
    message: string;
    confirmedPlayers: number;
  };
}
```

**Retorno:**
```typescript
interface CreateReservationResult {
  reservation: Reservation;
  challenge?: Challenge;
}
```

***REMOVED******REMOVED*** Archivos Modificados

***REMOVED******REMOVED******REMOVED*** 1. `src/features/courts/screens/CourtDetailScreen.tsx`

**Cambios:**
- Importado el hook `useCreateReservation`
- Actualizada la función `handleReserve` para ser asíncrona
- Implementada la lógica de creación de reservas
- Añadidas validaciones antes de crear la reserva:
  - Verificar que el usuario esté logueado
  - Verificar que haya seleccionado un horario
  - Verificar que haya completado el mensaje del reto (si aplica)
- Actualizado el botón de reserva para mostrar estado de carga
- Mejorados los mensajes de confirmación con más detalle
- Añadida opción para navegar a "Mis reservas" después de crear

***REMOVED******REMOVED******REMOVED*** 2. `src/features/courts/components/CourtsDetailComponents.tsx`

**Cambios en `BottomReserveBar`:**
- Añadido prop `loading?: boolean`
- Importado `ActivityIndicator` de React Native
- Mostrar spinner cuando está creando la reserva
- Deshabilitar el botón cuando está en estado de carga

***REMOVED******REMOVED******REMOVED*** 3. `src/features/courts/index.ts`

**Cambios:**
- Exportado el nuevo hook `useCreateReservation`

***REMOVED******REMOVED*** Flujo de Creación

***REMOVED******REMOVED******REMOVED*** Reserva Simple (sin reto)

1. Usuario selecciona fecha
2. Usuario selecciona horario disponible
3. Usuario puede agregar un comentario (opcional)
4. Usuario presiona "Reservar"
5. Se crea la reserva con estado `PENDIENTE`
6. Se muestra mensaje de confirmación

***REMOVED******REMOVED******REMOVED*** Reserva con Reto

1. Usuario selecciona fecha
2. Usuario selecciona horario disponible
3. Usuario puede agregar un comentario (opcional)
4. Usuario marca "Necesito rival"
5. Usuario configura el reto:
   - Número máximo de jugadores
   - Mensaje del reto
   - Jugadores confirmados inicialmente
6. Usuario presiona "Reservar"
7. Se crea el reto con estado `OPEN`
8. Se crea la reserva vinculada al reto
9. Se muestra mensaje de confirmación con detalles del reto

***REMOVED******REMOVED*** Estados de la Reserva

- **PENDIENTE**: Reserva creada, esperando confirmación del administrador
- **ACEPTADA**: Administrador confirmó la reserva
- **RECHAZADA**: Administrador rechazó la reserva
- **CANCELADA**: Usuario o administrador canceló la reserva
- **PAGADA**: Reserva pagada y completada

***REMOVED******REMOVED*** Estados del Reto

- **OPEN**: Reto abierto, esperando jugadores
- **FULL**: Reto completo (todos los jugadores confirmados)
- **CONFIRMED**: Reto confirmado y listo para jugar
- **CANCELLED**: Reto cancelado

***REMOVED******REMOVED*** Validaciones Implementadas

1. **Usuario logueado**: Se verifica que el usuario esté autenticado
2. **Horario seleccionado**: Se verifica que haya seleccionado un slot de tiempo
3. **Mensaje de reto**: Si marca "Necesito rival", debe agregar un mensaje
4. **Información de cancha**: Se verifica que exista la información de la cancha

***REMOVED******REMOVED*** Mejoras Futuras

- [ ] Validar disponibilidad del horario antes de crear (evitar doble reserva)
- [ ] Implementar pago directo desde la app
- [ ] Permitir editar reservas antes de ser aceptadas
- [ ] Notificaciones push cuando se acepta/rechaza la reserva
- [ ] Implementar sistema de invitaciones para retos
- [ ] Permitir unirse a retos existentes
- [ ] Mostrar retos disponibles en la cancha
- [ ] Integrar con calendario del dispositivo

***REMOVED******REMOVED*** Notas Técnicas

- Las reservas se crean con duración de 1 hora por defecto
- Los retos expiran después de 24 horas
- El formato de hora se convierte automáticamente al formato de BD (HH:MM:SS)
- Las fechas usan formato ISO (YYYY-MM-DD)
- Se usa el repositorio pattern para acceso a datos
- Los errores se muestran mediante `Alert` nativo
