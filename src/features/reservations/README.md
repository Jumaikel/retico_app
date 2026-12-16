# Reservations Feature

Módulo de gestión de reservas/bookings para administradores en ReTico App.

## Estructura

```
reservations/
├── components/
│   └── BookingsComponents.tsx        # Todos los componentes de bookings
├── constants/
│   └── bookings.ts                   # Configuración de estados y deportes
├── hooks/
│   └── useBookingsFilters.ts         # Hook para filtrado de reservas
├── screens/
│   └── AdminBookingsScreen.tsx       # Pantalla principal admin
├── types/
│   └── index.ts                      # Tipos TypeScript
└── index.ts                          # API pública
```

## Componentes

### Componentes Principales

- **AdminBookingsHeader**: Header con botón de filtros
- **BookingsStatsRow**: Fila de estadísticas (pendientes, aceptadas, completadas)
- **BookingsFiltersPanel**: Panel de filtros con chips interactivos
- **BookingCard**: Tarjeta individual de reserva con acciones
- **BookingsList**: Lista de tarjetas de reservas
- **EmptyBookingsState**: Estado vacío con mensaje contextual

### Componentes Auxiliares

- **StatCard**: Mini card de estadística con color
- **FilterSelect**: Selector de filtros tipo chip
- **DetailRow**: Fila de detalle con icono y texto

## Uso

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

## Estilos

Todos los componentes utilizan el sistema de diseño de ReTico:

- **colors**: Paleta brand, semantic y sport colors
- **spacing**: Sistema consistente de 4px
- **typography**: Variantes predefinidas
- **shadows**: Elevación de cards

## Tipos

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

## Hook useBookingsFilters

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

## Features

✅ Filtrado por estado (pending, accepted, completed, etc.)  
✅ Filtrado por deporte (Fútbol, Baloncesto, Tenis)  
✅ Estadísticas en tiempo real  
✅ Acciones rápidas (aceptar/rechazar) para reservas pendientes  
✅ Indicador de "busca rival"  
✅ Formato de fecha localizado (es-CR)  
✅ Estado vacío contextual  
✅ Badge de sport con colores del theme

## Integración

- **Ruta**: `app/(app)/(admin-tabs)/reservations.tsx`
- **Tab**: Admin tabs (2º tab)
- **Navegación**: Expo Router
- **Mock Data**: Datos de ejemplo incluidos

## Futuras Mejoras

- [ ] Conectar con backend/Supabase
- [ ] Implementar navegación a detalle de reserva
- [ ] Añadir paginación o scroll infinito
- [ ] Filtros adicionales (fecha, precio, usuario)
- [ ] Exportar reporte de reservas
- [ ] Notificaciones push para nuevas reservas
- [ ] Búsqueda por texto
- [ ] Vista calendario
