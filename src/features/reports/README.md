# Módulo de Reportes

Este módulo proporciona funcionalidad completa de reportes para administradores de canchas deportivas.

## Estructura

```
src/features/reports/
├── components/
│   └── ReportsComponents.tsx    # Componentes UI para reportes
├── hooks/
│   └── useReports.ts            # Hook principal para obtener datos
├── screens/
│   └── AdminReportsScreen.tsx   # Pantalla de reportes
├── services/
│   └── reports.service.ts       # Lógica de cálculo de métricas
├── types/
│   └── index.ts                 # Tipos TypeScript
└── index.ts                     # Exportaciones públicas
```

## Características

### KPIs Principales

1. **Ingresos**: Muestra los ingresos totales del período seleccionado
   - Compara con el período anterior
   - Muestra el delta porcentual

2. **Reservas**: Número total de reservas aceptadas o pagadas
   - Compara con el período anterior
   - Muestra el delta porcentual

3. **Ocupación**: Porcentaje de ocupación basado en horas disponibles
   - Considera el número de canchas del administrador
   - Asume 12 horas operativas por día
   - Compara con el período anterior

### Métricas Adicionales

- **Ocupación Semanal**: Gráfico de barras mostrando la ocupación por día de la semana
- **Horarios Top**: Los 5 horarios más populares con cantidad de reservas e ingresos
- **Canchas Top**: Las 3 canchas más populares con su deporte, reservas e ingresos

## Uso

### En una pantalla

```tsx
import { useReports } from '@/features/reports';

function MyReportsScreen() {
  const [range, setRange] = useState<ReportRange>('month');
  const { data, isLoading, error, refetch } = useReports(range);

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState />;
  if (!data) return null;

  return (
    <View>
      {/* Renderizar KPIs, gráficos, etc. */}
    </View>
  );
}
```

### Rangos disponibles

- `week`: Últimos 7 días
- `month`: Últimos 30 días
- `year`: Últimos 365 días

## Arquitectura de Datos

### Repositorio (`ReportsRepository`)

Define la interfaz para obtener datos agregados:

```typescript
interface ReportsRepository {
  getReportData(
    adminId: number,
    startDate: string,
    endDate: string
  ): Promise<ReportAggregateData>;
}
```

### Datasource (`ReportsDatasource`)

Maneja las consultas a Supabase:

1. Obtiene todas las canchas del administrador
2. Obtiene reservas de esas canchas en el rango de fechas
3. Obtiene información de los deportes asociados

### Servicio (`reports.service.ts`)

Contiene toda la lógica de cálculo:

- `getDateRange()`: Calcula el rango de fechas según el tipo de reporte
- `getPreviousDateRange()`: Calcula el período anterior para comparación
- `calculateKpis()`: Calcula los 3 KPIs principales
- `calculateWeeklyOccupancy()`: Calcula ocupación por día de la semana
- `calculateTopTimeSlots()`: Identifica los horarios más populares
- `calculateTopCourts()`: Identifica las canchas más populares
- `generateReport()`: Combina todas las métricas en un reporte completo

## Filtros de Estado

Solo se consideran reservas con los siguientes estados:
- `ACCEPTED` (Aceptada)
- `PAID` (Pagada)

Las reservas pendientes, rechazadas o canceladas no se incluyen en los cálculos.

## Cálculos

### Ingresos
```
Ingreso por reserva = pricePerHour * horas_duración
Ingreso total = Σ(ingresos de todas las reservas válidas)
```

### Ocupación
```
Horas disponibles = días_en_período * 12 horas/día * número_de_canchas
Horas reservadas = Σ(duración de todas las reservas válidas)
Ocupación = (horas_reservadas / horas_disponibles) * 100
```

### Delta Porcentual
```
Delta = ((valor_actual - valor_anterior) / valor_anterior) * 100
```

## Consideraciones

1. **Zona Horaria**: Las fechas se manejan como strings en formato YYYY-MM-DD
2. **Horas**: Los tiempos se almacenan en formato HH:mm:ss
3. **Moneda**: Los valores monetarios se muestran en colones (₡) usando formato es-CR
4. **Precisión**: Los porcentajes se redondean a 1 decimal
5. **Límites**: 
   - Top horarios: máximo 5
   - Top canchas: máximo 3
   - Ocupación: limitada al 100% (no puede exceder)

## Pendientes y Mejoras Futuras

- [ ] Exportar reportes como PDF/Excel
- [ ] Filtros adicionales por cancha o deporte
- [ ] Gráficos interactivos con animaciones
- [ ] Comparación con períodos personalizados
- [ ] Proyecciones y tendencias
- [ ] Alertas automáticas de KPIs
