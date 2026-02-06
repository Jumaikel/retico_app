***REMOVED*** Subscription Management Module

Sistema completo de gestión de suscripciones y pagos para ReTico.

***REMOVED******REMOVED*** 📁 Estructura

```
src/features/subscriptions/
├── components/
│   ├── CurrentSubscriptionCard.tsx  ***REMOVED*** Card de suscripción activa
│   ├── PaymentHistoryList.tsx       ***REMOVED*** Lista de historial de pagos
│   └── ChangePlanModal.tsx          ***REMOVED*** Modal para cambiar de plan
├── hooks/
│   ├── usePaymentHistory.ts         ***REMOVED*** Hook para historial de pagos
│   └── useSubscriptionManagement.ts ***REMOVED*** Hook para gestión de suscripciones
├── screens/
│   └── SubscriptionManagementScreen.tsx ***REMOVED*** Pantalla principal
└── services/
    └── subscription.service.ts      ***REMOVED*** Servicios de suscripciones
```

***REMOVED******REMOVED*** 🎯 Funcionalidades

***REMOVED******REMOVED******REMOVED*** Vista de Suscripción Activa
- Muestra detalles del plan actual
- Indica estado (Activa, Pendiente, Cancelada, etc.)
- Muestra fechas de inicio y vencimiento
- Contador de días restantes

***REMOVED******REMOVED******REMOVED*** Gestión de Planes
- **Cambiar plan**: Permite upgrade o downgrade
- **Cancelar suscripción**: Cancela pero mantiene acceso hasta vencimiento
- **Reactivar suscripción**: Reactiva una suscripción cancelada

***REMOVED******REMOVED******REMOVED*** Historial de Pagos
- Lista de todos los pagos realizados
- Muestra método de pago (PayPal, Tarjeta, Transferencia)
- Estado del pago (Completado, Pendiente, Rechazado)
- Fecha y referencia del pago

***REMOVED******REMOVED*** 🔌 Integración

***REMOVED******REMOVED******REMOVED*** 1. Agregar al Perfil

```typescript
import { CreditCard } from "lucide-react-native";

const settingsItems = [
  {
    icon: CreditCard,
    label: "Mi Suscripción",
    onPress: () => router.push("/(app)/subscription"),
  },
  // ... otros items
];
```

***REMOVED******REMOVED******REMOVED*** 2. Rutas Configuradas

```
/(app)/subscription/
  ├── _layout.tsx   ***REMOVED*** Layout del módulo
  └── index.tsx     ***REMOVED*** Pantalla principal
```

***REMOVED******REMOVED*** 📊 Servicios

***REMOVED******REMOVED******REMOVED*** subscription.service.ts

***REMOVED******REMOVED******REMOVED******REMOVED*** `getActiveSubscription(userId)`
Obtiene la suscripción activa del usuario con detalles del plan.

***REMOVED******REMOVED******REMOVED******REMOVED*** `getPaymentHistory(userId, limit)`
Obtiene el historial de pagos del usuario.

***REMOVED******REMOVED******REMOVED******REMOVED*** `cancelSubscription(subscriptionId)`
Cancela una suscripción existente.

***REMOVED******REMOVED******REMOVED******REMOVED*** `reactivateSubscription(subscriptionId)`
Reactiva una suscripción cancelada.

***REMOVED******REMOVED******REMOVED******REMOVED*** `changePlan(currentSubId, newPlanId)`
Cambia el plan actual por uno nuevo (crea nueva suscripción).

***REMOVED******REMOVED*** 🎨 Componentes

***REMOVED******REMOVED******REMOVED*** CurrentSubscriptionCard

Muestra la suscripción activa con:
- Badge de estado con colores semánticos
- Precio y período (mensual/anual)
- Fechas de inicio y vencimiento
- Botones de acción según estado

**Props:**
```typescript
{
  subscription: Subscription | null;
  isLoading?: boolean;
  onChangePlan?: () => void;
  onCancel?: () => void;
  onReactivate?: () => void;
  style?: any;
}
```

***REMOVED******REMOVED******REMOVED*** PaymentHistoryList

Lista el historial de pagos con:
- Icono según método de pago
- Monto y fecha
- Estado con colores
- Referencia externa

**Props:**
```typescript
{
  payments: Payment[];
  isLoading?: boolean;
  style?: any;
}
```

***REMOVED******REMOVED******REMOVED*** ChangePlanModal

Modal para seleccionar nuevo plan:
- Lista planes disponibles según tipo de usuario
- Indica si es upgrade o downgrade
- Muestra características de cada plan
- Botón para seleccionar

**Props:**
```typescript
{
  visible: boolean;
  currentPlanId: number;
  currentPlanPrice: number;
  onClose: () => void;
  onSelectPlan: (planId: number) => void;
  isChanging?: boolean;
}
```

***REMOVED******REMOVED*** 🔄 Flujo de Cambio de Plan

1. Usuario presiona "Cambiar plan"
2. Se muestra modal con planes disponibles
3. Usuario selecciona nuevo plan
4. Se confirma acción (Alert)
5. Se cancela plan actual
6. Se crea nueva suscripción en estado PENDIENTE_PAGO
7. Se redirige al flujo de PayPal para completar pago

***REMOVED******REMOVED*** 🗄️ Modelos de Datos

***REMOVED******REMOVED******REMOVED*** Subscription
```typescript
{
  id: number;
  fechaInicio: string;
  fechaFin: string | null;
  estado: "ACTIVA" | "PENDIENTE_PAGO" | "CANCELADA" | "EXPIRADA" | "EN_GRACIA" | "SUSPENDIDA";
  planId: number;
  usuarioId: number;
  plan?: {
    id: number;
    nombre: string;
    descripcion: string | null;
    precio: number;
    tipo: "MENSUAL" | "ANUAL";
    duracion: number;
    tipoUsuario: number;
    paypalPlanId: string | null;
  };
}
```

***REMOVED******REMOVED******REMOVED*** Payment
```typescript
{
  id: number;
  monto: number;
  metodo: "PAYPAL" | "TARJETA" | "TRANSFERENCIA";
  referenciaExterna: string | null;
  estado: "COMPLETADO" | "PENDIENTE" | "RECHAZADO" | "EN_PROCESO";
  fechaCreacion: string;
  suscripcionId: number;
}
```

***REMOVED******REMOVED*** 🎯 Estados de Suscripción

| Estado | Descripción | Acciones Disponibles |
|--------|-------------|---------------------|
| ACTIVA | Suscripción funcionando | Cambiar plan, Cancelar |
| PENDIENTE_PAGO | Esperando confirmación de pago | - |
| CANCELADA | Cancelada por usuario | Reactivar |
| EXPIRADA | Venció el período | - |
| EN_GRACIA | Período de gracia después de vencimiento | - |
| SUSPENDIDA | Suspendida por administrador | - |

***REMOVED******REMOVED*** 🔐 Permisos

- Los servicios utilizan el `userId` actual del `useAuthStore`
- Los planes mostrados dependen del `roleId` del usuario (Admin vs Player)
- Todas las operaciones requieren autenticación

***REMOVED******REMOVED*** 🚀 Próximas Mejoras

- [ ] Agregar método de pago con tarjeta
- [ ] Implementar cupones de descuento
- [ ] Agregar notificaciones de vencimiento
- [ ] Implementar renovación automática
- [ ] Mostrar facturas PDF descargables
- [ ] Agregar métricas de uso del plan

***REMOVED******REMOVED*** 📝 Notas de Implementación

1. La pantalla se adapta automáticamente a `ActiveSubscriptionData` del hook existente
2. Integración con sistema PayPal existente para cambios de plan
3. Todos los estilos usan el theme system de ReTico
4. Componentes optimizados con React Query para caching
5. Manejo de errores con Alerts informativos
