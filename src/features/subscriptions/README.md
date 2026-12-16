# Subscription Management Module

Sistema completo de gestión de suscripciones y pagos para ReTico.

## 📁 Estructura

```
src/features/subscriptions/
├── components/
│   ├── CurrentSubscriptionCard.tsx  # Card de suscripción activa
│   ├── PaymentHistoryList.tsx       # Lista de historial de pagos
│   └── ChangePlanModal.tsx          # Modal para cambiar de plan
├── hooks/
│   ├── usePaymentHistory.ts         # Hook para historial de pagos
│   └── useSubscriptionManagement.ts # Hook para gestión de suscripciones
├── screens/
│   └── SubscriptionManagementScreen.tsx # Pantalla principal
└── services/
    └── subscription.service.ts      # Servicios de suscripciones
```

## 🎯 Funcionalidades

### Vista de Suscripción Activa
- Muestra detalles del plan actual
- Indica estado (Activa, Pendiente, Cancelada, etc.)
- Muestra fechas de inicio y vencimiento
- Contador de días restantes

### Gestión de Planes
- **Cambiar plan**: Permite upgrade o downgrade
- **Cancelar suscripción**: Cancela pero mantiene acceso hasta vencimiento
- **Reactivar suscripción**: Reactiva una suscripción cancelada

### Historial de Pagos
- Lista de todos los pagos realizados
- Muestra método de pago (PayPal, Tarjeta, Transferencia)
- Estado del pago (Completado, Pendiente, Rechazado)
- Fecha y referencia del pago

## 🔌 Integración

### 1. Agregar al Perfil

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

### 2. Rutas Configuradas

```
/(app)/subscription/
  ├── _layout.tsx   # Layout del módulo
  └── index.tsx     # Pantalla principal
```

## 📊 Servicios

### subscription.service.ts

#### `getActiveSubscription(userId)`
Obtiene la suscripción activa del usuario con detalles del plan.

#### `getPaymentHistory(userId, limit)`
Obtiene el historial de pagos del usuario.

#### `cancelSubscription(subscriptionId)`
Cancela una suscripción existente.

#### `reactivateSubscription(subscriptionId)`
Reactiva una suscripción cancelada de un plan gratuito. Los planes de pago requieren un nuevo pago.

#### `changePlan(currentSubId, newPlanId)`
Cambia el plan actual por uno nuevo (crea nueva suscripción).

## 🎨 Componentes

### CurrentSubscriptionCard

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

### PaymentHistoryList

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

### ChangePlanModal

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

## 🔄 Flujo de Cambio de Plan

1. Usuario presiona "Cambiar plan"
2. Se muestra modal con planes disponibles
3. Usuario selecciona nuevo plan
4. Se confirma acción (Alert)
5. Se cancela plan actual
6. Se crea nueva suscripción en estado PENDIENTE_PAGO
7. Se redirige al flujo de PayPal para completar pago

## 🗄️ Modelos de Datos

### Subscription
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

### Payment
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

## 🎯 Estados de Suscripción

| Estado | Descripción | Acciones Disponibles |
|--------|-------------|---------------------|
| ACTIVA | Suscripción funcionando | Cambiar plan, Cancelar |
| PENDIENTE_PAGO | Esperando confirmación de pago | - |
| CANCELADA | Cancelada por usuario | Reactivar |
| EXPIRADA | Venció el período | - |
| EN_GRACIA | Período de gracia después de vencimiento | - |
| SUSPENDIDA | Suspendida por administrador | - |

## 🔐 Permisos

- Los servicios utilizan el `userId` actual del `useAuthStore`
- Los planes mostrados dependen del `roleId` del usuario (Admin vs Player)
- Todas las operaciones requieren autenticación

## 🚀 Próximas Mejoras

- [ ] Agregar método de pago con tarjeta
- [ ] Implementar cupones de descuento
- [ ] Agregar notificaciones de vencimiento
- [ ] Implementar renovación automática
- [ ] Mostrar facturas PDF descargables
- [ ] Agregar métricas de uso del plan

## 📝 Notas de Implementación

1. La pantalla se adapta automáticamente a `ActiveSubscriptionData` del hook existente
2. Integración con sistema PayPal existente para cambios de plan
3. Todos los estilos usan el theme system de ReTico
4. Componentes optimizados con React Query para caching
5. Manejo de errores con Alerts informativos
