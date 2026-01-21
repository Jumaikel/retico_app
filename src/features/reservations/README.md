***REMOVED*** Reservations Feature

Módulo de gestión de reservas/bookings para administradores en ReTico App.

***REMOVED******REMOVED*** Estructura

```
reservations/
├── components/
│   └── BookingsComponents.tsx        ***REMOVED*** Todos los componentes de bookings
├── constants/
│   └── bookings.ts                   ***REMOVED*** Configuración de estados y deportes
├── hooks/
│   └── useBookingsFilters.ts         ***REMOVED*** Hook para filtrado de reservas
├── screens/
│   └── AdminBookingsScreen.tsx       ***REMOVED*** Pantalla principal admin
├── types/
│   └── index.ts                      ***REMOVED*** Tipos TypeScript
└── index.ts                          ***REMOVED*** API pública
```

***REMOVED******REMOVED*** Componentes

***REMOVED******REMOVED******REMOVED*** Componentes Principales

- **AdminBookingsHeader**: Header con botón de filtros
- **BookingsStatsRow**: Fila de estadísticas (pendientes, aceptadas, completadas)
- **BookingsFiltersPanel**: Panel de filtros con chips interactivos
- **BookingCard**: Tarjeta individual de reserva con acciones
- **BookingsList**: Lista de tarjetas de reservas
- **EmptyBookingsState**: Estado vacío con mensaje contextual

***REMOVED******REMOVED******REMOVED*** Componentes Auxiliares

- **StatCard**: Mini card de estadística con color
- **FilterSelect**: Selector de filtros tipo chip
- **DetailRow**: Fila de detalle con icono y texto

***REMOVED******REMOVED*** Uso

```tsx
import AdminBookingsScreen from "@/features/reservations/screens/AdminBookingsScreen";

export default function ReservationsRoute() {
  const bookings = []; // Datos del backend

  return (
    <AdminBookingsScreen
      bookings={bookings}
      onOpenBooking={(booking) => {}}
      onAccept={(id) => {}}
      onReject={(id) => {}}
    />
  );
}
```

***REMOVED******REMOVED*** Estilos

Todos los componentes utilizan el sistema de diseño de ReTico:

- **colors**: Paleta brand, semantic y sport colors
- **spacing**: Sistema consistente de 4px
- **typography**: Variantes predefinidas
- **shadows**: Elevación de cards

***REMOVED******REMOVED*** Tipos

```typescript
type Booking = {
  id: string;
  courtName: string;
  sport: "Fútbol" | "Baloncesto" | "Tenis";
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
  date: string;
  time: string;
  price: number;
  needsRival?: boolean;
  userName?: string;
  // ... más campos
};
```

***REMOVED******REMOVED*** Hook useBookingsFilters

Maneja el estado y lógica de filtrado:

```typescript
const {
  filterStatus,
  setFilterStatus,
  filterSport,
  setFilterSport,
  hasActiveFilters,
  filteredBookings,
  pendingCount,
  acceptedCount,
  completedCount,
  clearFilters,
} = useBookingsFilters(bookings);
```

***REMOVED******REMOVED*** Features

✅ Filtrado por estado (pending, accepted, completed, etc.)  
✅ Filtrado por deporte (Fútbol, Baloncesto, Tenis)  
✅ Estadísticas en tiempo real  
✅ Acciones rápidas (aceptar/rechazar) para reservas pendientes  
✅ Indicador de "busca rival"  
✅ Formato de fecha localizado (es-CR)  
✅ Estado vacío contextual  
✅ Badge de sport con colores del theme

***REMOVED******REMOVED*** Integración

- **Ruta**: `app/(app)/(admin-tabs)/reservations.tsx`
- **Tab**: Admin tabs (2º tab)
- **Navegación**: Expo Router
- **Mock Data**: Datos de ejemplo incluidos

***REMOVED******REMOVED*** Futuras Mejoras

- [ ] Conectar con backend/Supabase
- [ ] Implementar navegación a detalle de reserva
- [ ] Añadir paginación o scroll infinito
- [ ] Filtros adicionales (fecha, precio, usuario)
- [ ] Exportar reporte de reservas
- [ ] Notificaciones push para nuevas reservas
- [ ] Búsqueda por texto
- [ ] Vista calendario
