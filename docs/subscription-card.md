***REMOVED*** Tarjeta de Suscripción - Documentación

***REMOVED******REMOVED*** Descripción General

Se ha implementado una nueva tarjeta de suscripción en el perfil del administrador que muestra de manera visual y atractiva la información del plan activo del usuario, incluyendo características, límites y vigencia.

***REMOVED******REMOVED*** Componentes Creados

***REMOVED******REMOVED******REMOVED*** 1. `SubscriptionCard` Component

**Ubicación:** `src/features/profile/components/AdminProfileComponents.tsx`

Componente visual que muestra la información de la suscripción del usuario con un diseño similar a la imagen de referencia.

**Props:**

- `planName`: Nombre del plan (ej: "Premium", "Inicial", "Gratis")
- `price`: Precio del plan (para determinar si es premium)
- `statusLabel`: Estado de la suscripción (ej: "Activo")
- `features`: Array de características del plan
- `endDate`: Fecha de finalización (si es null, muestra "Indefinido")
- `onManagePlan`: Callback para administrar el plan

**Características visuales:**

- Gradiente naranja para planes premium (precio > 0)
- Gradiente gris para planes gratuitos
- Icono de corona para planes premium
- Lista de características con checkmarks
- Sección de validez con icono de calendario
- Botón para administrar plan

***REMOVED******REMOVED******REMOVED*** 2. `useActiveSubscription` Hook

**Ubicación:** `src/features/profile/hooks/useActiveSubscription.ts`

Hook personalizado que obtiene y gestiona la suscripción activa del usuario.

**Funcionalidad:**

- Obtiene la suscripción activa del usuario por userId
- Carga los datos del plan asociado
- Obtiene los límites del plan
- Maneja estados de carga y errores
- Proporciona función `refetch` para recargar datos

**Retorna:**

```typescript
{
  data: {
    subscription: Subscription,
    plan: Plan,
    limits: PlanLimit | null
  } | null,
  isLoading: boolean,
  error: string | null,
  refetch: () => Promise<void>
}
```

***REMOVED******REMOVED*** Integración en ProfileScreenAdmin

***REMOVED******REMOVED******REMOVED*** Importaciones añadidas:

```typescript
import { SubscriptionCard } from "../components/AdminProfileComponents";
import { useActiveSubscription } from "../hooks/useActiveSubscription";
import { YesNo } from "@/types/enums/UserRole";
import { LoadingState } from "@/components/ui/LoadingState";
```

***REMOVED******REMOVED******REMOVED*** Uso del hook:

```typescript
const {
  data: subscriptionData,
  isLoading: isLoadingSubscription,
  error: subscriptionError,
} = useActiveSubscription(user?.id);
```

***REMOVED******REMOVED******REMOVED*** Función helper `getPlanFeatures()`:

Genera dinámicamente las características del plan basándose en:

- Límite de canchas (ilimitadas o cantidad específica)
- Anuncios (mostrados u ocultos)
- Límite de equipos (ilimitados o cantidad específica)
- Características premium (soporte prioritario, reportes avanzados)

***REMOVED******REMOVED*** Planes Definidos

***REMOVED******REMOVED******REMOVED*** Para PLAYER (userTypeId: 1)

1. **Plan Gratis**
   - Precio: $0
   - Con anuncios
   - Características básicas

2. **Plan Sin Anuncios**
   - Precio: $5
   - Sin anuncios
   - Características mejoradas

***REMOVED******REMOVED******REMOVED*** Para ADMIN (userTypeId: 2)

1. **Plan Inicial**
   - Precio: $10
   - Límite: 2 canchas

2. **Plan Medio**
   - Precio: $15
   - Límite: 3 canchas

3. **Plan Premium**
   - Precio: Variable
   - Sin límites de canchas
   - Soporte prioritario
   - Reportes avanzados

***REMOVED******REMOVED*** Flujo de Datos

1. El hook `useActiveSubscription` se ejecuta cuando se monta el componente
2. Obtiene la suscripción activa del usuario desde la BD
3. Carga los datos del plan asociado
4. Obtiene los límites del plan
5. Los datos se pasan al componente `SubscriptionCard`
6. La función `getPlanFeatures()` genera la lista de características
7. El componente renderiza la tarjeta con toda la información

***REMOVED******REMOVED*** Manejo de Estados

***REMOVED******REMOVED******REMOVED*** Estado de Carga

- Muestra un `LoadingState` mientras se obtienen los datos
- Indicador visual: "Cargando suscripción..."

***REMOVED******REMOVED******REMOVED*** Sin Suscripción Activa

- La tarjeta no se muestra si no hay datos
- No se genera error, simplemente se oculta

***REMOVED******REMOVED******REMOVED*** Con Suscripción Activa

- Se muestra la tarjeta completa con todos los datos
- Fecha de finalización formateada o "Indefinido"

***REMOVED******REMOVED*** Formato de Fecha

La fecha de finalización se formatea usando:

```typescript
date.toLocaleDateString("es-ES", {
  day: "2-digit",
  month: "long",
  year: "numeric",
});
```

Ejemplo: "06 Febrero 2026"

Si `endDate` es `null`, se muestra: "Indefinido"

***REMOVED******REMOVED*** Estilos

Los estilos siguen el design system de la aplicación:

- Colores del tema `colors`
- Espaciado del tema `spacing`
- Tipografía del tema `typography`
- Gradientes personalizados

***REMOVED******REMOVED*** Próximas Mejoras

1. Implementar funcionalidad real de "Administrar plan"
2. Añadir opción de actualizar/cambiar plan
3. Mostrar historial de pagos
4. Implementar alertas de vencimiento próximo
5. Añadir opción de renovación automática
6. Integrar con pasarela de pagos

***REMOVED******REMOVED*** Notas Técnicas

- La tarjeta usa `LinearGradient` de `expo-linear-gradient`
- Los iconos son de `lucide-react-native`
- El componente es reutilizable y puede usarse en otras pantallas
- La lógica de negocio está separada en el hook personalizado
- El componente sigue los estándares de código del proyecto
