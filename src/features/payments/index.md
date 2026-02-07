***REMOVED*** Módulo de Pagos PayPal

Sistema completo de suscripciones con PayPal.

***REMOVED******REMOVED*** Uso

***REMOVED******REMOVED******REMOVED*** 1. En PlanSelectionScreen

```typescript
import { usePayPalSubscription } from "@/features/payments/hooks";

const { isProcessing, error, initiateSubscription } = usePayPalSubscription();

// Para plan pagado:
await initiateSubscription(planId, planName, planPrice);
```

***REMOVED******REMOVED******REMOVED*** 2. En _layout.tsx

```typescript
import { usePaymentResume } from "@/features/payments/hooks";

function RootNavigator() {
  usePaymentResume(); // Detecta pagos pendientes
}
```

***REMOVED******REMOVED*** Rutas

- `/plans/select` - Selección de planes
- `/paypal/processing` - Procesamiento de pago
- `/paypal/success` - Pago exitoso
- `/paypal/failure` - Pago fallido

***REMOVED******REMOVED*** Ver documentación completa

[README.md](./README.md)
