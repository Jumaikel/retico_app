***REMOVED*** Sistema de Calificación de Jugadores por Reserva

***REMOVED******REMOVED*** Descripción

Esta funcionalidad permite a los administradores de canchas calificar a los jugadores que realizan reservas en su cancha. Las calificaciones ayudan a construir un historial de reputación para cada jugador en la plataforma.

***REMOVED******REMOVED*** Características

***REMOVED******REMOVED******REMOVED*** Para Administradores

- **Calificar Jugadores**: Los administradores pueden calificar a los jugadores después de una reserva
- **Sistema de 5 Estrellas**: Calificación intuitiva de 1 a 5 estrellas con etiquetas descriptivas:
  - ⭐ (1 estrella): Muy malo
  - ⭐⭐ (2 estrellas): Malo
  - ⭐⭐⭐ (3 estrellas): Regular
  - ⭐⭐⭐⭐ (4 estrellas): Bueno
  - ⭐⭐⭐⭐⭐ (5 estrellas): Excelente
- **Modal Intuitivo**: Interfaz limpia y fácil de usar para calificar
- **Historial de Calificaciones**: Se mantiene un registro de todas las calificaciones

***REMOVED******REMOVED******REMOVED*** Visualización de Calificaciones

- **Promedio de Calificaciones**: Se muestra el promedio de todas las calificaciones del jugador
- **Visible en Detalle de Reserva**: La calificación promedio aparece junto a la información del jugador

***REMOVED******REMOVED*** Componentes Creados

***REMOVED******REMOVED******REMOVED*** 1. `usePlayerRatingByReservation` Hook
**Ubicación**: `src/features/reservations/hooks/usePlayerRatingByReservation.ts`

Hook personalizado que gestiona:
- Carga del promedio de calificaciones del jugador
- Creación de nuevas calificaciones
- Manejo de estados de carga y errores

**Uso**:
```typescript
const { rating, isLoading, error, createRating } = usePlayerRatingByReservation({
  userId: player.id,
  reservationId: reservation.id,
});

// Crear una calificación
const success = await createRating(5);
```

***REMOVED******REMOVED******REMOVED*** 2. `RatePlayerModal` Componente
**Ubicación**: `src/features/reservations/components/ReservationDetailComponents.tsx`

Componente modal que muestra:
- Nombre del jugador a calificar
- 5 estrellas interactivas
- Descripción de la calificación seleccionada
- Botones de acción (Cancelar / Calificar)

**Props**:
```typescript
interface RatePlayerModalProps {
  visible: boolean;
  playerName: string;
  onClose: () => void;
  onRate: (rating: number) => void;
  loading?: boolean;
}
```

***REMOVED******REMOVED*** Integración en ReservationDetailScreen

***REMOVED******REMOVED******REMOVED*** Flujo de Calificación

1. **Acceso**: Solo los administradores (roleId 2 o 3) ven el botón "Calificar Jugador"
2. **Apertura del Modal**: El administrador hace clic en el botón
3. **Selección de Estrellas**: Toca las estrellas para seleccionar la calificación
4. **Confirmación**: Presiona "Calificar" para guardar
5. **Actualización**: La calificación se guarda y el promedio se recalcula automáticamente

***REMOVED******REMOVED******REMOVED*** Código de Integración

```typescript
// En ReservationDetailScreen.tsx

// Hook para gestionar calificaciones
const { createRating } = usePlayerRatingByReservation({
  userId: data?.booker.id,
  reservationId: data?.reservation.id,
});

// Handler para calificar
const handleRatePlayer = async (rating: number) => {
  try {
    setActionLoading(true);
    const success = await createRating(rating);
    
    if (success) {
      setShowRatingModal(false);
      await refresh();
      Alert.alert("Éxito", "Calificación enviada correctamente");
    }
  } catch (err) {
    Alert.alert("Error", "No se pudo calificar al jugador");
  } finally {
    setActionLoading(false);
  }
};

// Botón para abrir modal (solo admins)
{userRole === "admin" && (
  <Button onPress={() => setShowRatingModal(true)}>
    Calificar Jugador
  </Button>
)}

// Modal de calificación
<Modal visible={showRatingModal}>
  <RatePlayerModal
    playerName={player.name}
    onClose={() => setShowRatingModal(false)}
    onRate={handleRatePlayer}
    loading={actionLoading}
  />
</Modal>
```

***REMOVED******REMOVED*** Base de Datos

***REMOVED******REMOVED******REMOVED*** Tabla: `calificaciones_jugador`

```sql
CREATE TABLE calificaciones_jugador (
  clj_id bigint PRIMARY KEY,
  clj_puntuacion integer NOT NULL, -- 1-5
  clj_fecha timestamp,
  clj_usuario bigint NOT NULL -- FK a usuarios(usr_id)
);
```

***REMOVED******REMOVED******REMOVED*** Índices
- `idx_calificaciones_jugador_usuario`: Para búsquedas rápidas por usuario
- `idx_calificaciones_jugador_usuario_fecha`: Para ordenar por fecha

***REMOVED******REMOVED*** Cálculo del Promedio

El promedio se calcula en el hook `usePlayerRatingByReservation`:

```typescript
if (ratings.length > 0) {
  const average = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;
  setRating(average);
}
```

***REMOVED******REMOVED*** Mejoras Futuras Sugeridas

1. **Comentarios Opcionales**: Permitir que el admin agregue un comentario junto con la calificación
2. **Filtros de Calificación**: Filtrar calificaciones por rango de fechas
3. **Prevención de Duplicados**: Evitar que se califique múltiples veces la misma reserva
4. **Notificaciones**: Notificar al jugador cuando recibe una calificación
5. **Calificación Bidireccional**: Permitir que los jugadores también califiquen a los administradores/canchas
6. **Estadísticas**: Dashboard con estadísticas de calificaciones

***REMOVED******REMOVED*** Notas de Implementación

- Las calificaciones solo pueden ser creadas por administradores
- No hay restricción de cuántas veces se puede calificar a un mismo usuario
- Todas las calificaciones se almacenan con una marca de tiempo
- El cálculo del promedio se hace en tiempo real al cargar los datos
- La interfaz es responsive y sigue los estándares del design system

***REMOVED******REMOVED*** Testing

Para probar la funcionalidad:

1. Iniciar sesión como administrador (roleId 2 o 3)
2. Navegar a una reserva existente
3. Buscar el botón "Calificar Jugador" debajo de los botones de acción
4. Seleccionar las estrellas deseadas
5. Confirmar la calificación
6. Verificar que aparece el mensaje de éxito
7. Recargar la pantalla y verificar que el promedio se actualiza

***REMOVED******REMOVED*** Soporte

Para preguntas o problemas con esta funcionalidad, contactar al equipo de desarrollo.
