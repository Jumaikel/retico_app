***REMOVED*** Sistema de Pagos PayPal - ReTico App

Sistema completo de suscripciones con PayPal integrado con Supabase Edge Functions.

***REMOVED******REMOVED*** 📋 Tabla de Contenidos

- [Arquitectura](***REMOVED***arquitectura)
- [Flujo de Pago](***REMOVED***flujo-de-pago)
- [Edge Functions](***REMOVED***edge-functions)
- [Estructura de Archivos](***REMOVED***estructura-de-archivos)
- [Componentes](***REMOVED***componentes)
- [Manejo de Errores](***REMOVED***manejo-de-errores)
- [Deep Linking](***REMOVED***deep-linking)
- [Testing](***REMOVED***testing)

---

***REMOVED******REMOVED*** Arquitectura

***REMOVED******REMOVED******REMOVED*** Diagrama de Flujo

```
Usuario → Selecciona Plan → PayPal Auth → Processing → Success/Failure
                ↓                ↓             ↓            ↓
           Edge Function   WebBrowser    Polling      Navigate
                ↓                ↓             ↓            ↓
            Supabase DB     Return URL   Sync State   Clear State
```

***REMOVED******REMOVED******REMOVED*** Componentes Principales

1. **Services**: Comunicación con Edge Functions
2. **Hooks**: Lógica de negocio y orquestación
3. **Screens**: UI de cada paso del flujo
4. **Storage**: Persistencia de estado con AsyncStorage

---

***REMOVED******REMOVED*** Flujo de Pago

***REMOVED******REMOVED******REMOVED*** 1. Selección de Plan

**Pantalla**: `/plans/select` (PlanSelectionScreen)

- Usuario selecciona un plan
- Para planes **gratuitos**: Crea suscripción directamente y navega a la app
- Para planes **pagados**: Inicia flujo PayPal

**Acción**:
```typescript
await initiatePayPalSubscription(planId, planName, planPrice);
```

***REMOVED******REMOVED******REMOVED*** 2. Creación de Suscripción

**Hook**: `usePayPalSubscription`

1. Invoca Edge Function `paypal-create-subscription`
2. Recibe `approval_url` y `subscription_id`
3. Guarda estado pendiente en AsyncStorage
4. Abre PayPal con `WebBrowser.openAuthSessionAsync`

**Datos guardados**:
```typescript
{
  subscriptionId: string,
  planId: number,
  planName: string,
  planPrice: number,
  timestamp: number,
  scp_id: number,
  pgo_id: number
}
```

***REMOVED******REMOVED******REMOVED*** 3. Autenticación PayPal

**Componente**: `expo-web-browser`

- Abre `approval_url` en navegador in-app
- Usuario aprueba/cancela el pago
- Retorna a la app vía deep link `retico://paypal-return`

**Resultados posibles**:
- `success`: Usuario completó acción
- `cancel`: Usuario canceló
- `dismiss`: Usuario cerró el navegador
- `locked`: Navegador bloqueado

***REMOVED******REMOVED******REMOVED*** 4. Procesamiento

**Pantalla**: `/paypal/processing`

**Estados**:
- `loading`: Inicializando
- `polling`: Esperando confirmación
- `success`: Pago exitoso
- `failed`: Pago fallido
- `timeout`: Tiempo excedido
- `error`: Error inesperado

**Polling**:
- Intervalo: 3 segundos
- Máximo intentos: 30 (90 segundos total)
- Timeout global: 90 segundos

**Acción**:
```typescript
await syncPayPalSubscription(subscription_id);
```

**Estados finales** (detiene polling):
- `ACTIVA`
- `CANCELADA`
- `SUSPENDIDA`
- `EXPIRADA`
- `RECHAZADA`

***REMOVED******REMOVED******REMOVED*** 5. Resultado

**Pantallas**:
- `/paypal/success`: Pago exitoso
- `/paypal/failure`: Pago fallido o cancelado

**Success**:
- Muestra detalles de la suscripción
- Limpia AsyncStorage
- Navega a la app según rol del usuario

**Failure**:
- Muestra razón del fallo
- Opciones: Reintentar, Contactar soporte, Ir al inicio
- Mantiene/limpia AsyncStorage según caso

---

***REMOVED******REMOVED*** Edge Functions

***REMOVED******REMOVED******REMOVED*** 1. paypal-create-subscription

**Endpoint**: `POST /paypal-create-subscription`

**Request**:
```json
{
  "pln_id": 1
}
```

**Response**:
```json
{
  "ok": true,
  "scp_id": 123,
  "pgo_id": 456,
  "subscription_id": "I-XXXXXXXXXX",
  "approval_url": "https://www.paypal.com/..."
}
```

**Acciones**:
1. Crea registro en `suscripciones` con estado `PENDIENTE_PAGO`
2. Crea registro en `pagos` con estado `PENDIENTE`
3. Crea suscripción en PayPal
4. Retorna URL de aprobación

***REMOVED******REMOVED******REMOVED*** 2. paypal-sync-subscription

**Endpoint**: `POST /paypal-sync-subscription`

**Request**:
```json
{
  "subscription_id": "I-XXXXXXXXXX"
}
```

**Response**:
```json
{
  "ok": true,
  "paypal_status": "ACTIVE",
  "mapped_estado": "ACTIVA",
  "scp_id": 123,
  "pgo_id": 456,
  "subscription_id": "I-XXXXXXXXXX"
}
```

**Acciones**:
1. Consulta estado en PayPal
2. Actualiza `suscripciones` con estado mapeado
3. Actualiza `pagos` con estado correspondiente
4. Retorna estado actual

***REMOVED******REMOVED******REMOVED*** 3. paypal-webhook

**Endpoint**: `POST /paypal-webhook`

Recibe notificaciones de PayPal y actualiza la BD automáticamente.

**Eventos manejados**:
- `BILLING.SUBSCRIPTION.ACTIVATED`
- `BILLING.SUBSCRIPTION.CANCELLED`
- `BILLING.SUBSCRIPTION.SUSPENDED`
- `BILLING.SUBSCRIPTION.EXPIRED`
- `PAYMENT.SALE.COMPLETED`
- `PAYMENT.SALE.DENIED`

---

***REMOVED******REMOVED*** Estructura de Archivos

```
src/features/payments/
├── services/
│   ├── paypal.service.ts          ***REMOVED*** Edge Functions client
│   └── index.ts
├── hooks/
│   ├── usePayPalSubscription.ts   ***REMOVED*** Orquestador del flujo
│   ├── usePaymentResume.ts        ***REMOVED*** Resume pagos pendientes
│   └── index.ts
├── utils/
│   ├── paymentStorage.ts          ***REMOVED*** AsyncStorage helpers
│   └── index.ts
└── README.md

app/paypal/
├── _layout.tsx                     ***REMOVED*** Layout del stack PayPal
├── processing.tsx                  ***REMOVED*** Pantalla de procesamiento
├── success.tsx                     ***REMOVED*** Pantalla de éxito
└── failure.tsx                     ***REMOVED*** Pantalla de fallo

app/plans/
├── _layout.tsx
└── select.tsx                      ***REMOVED*** Selección de planes (actualizado)
```

---

***REMOVED******REMOVED*** Componentes

***REMOVED******REMOVED******REMOVED*** 1. PayPal Service

**Archivo**: `src/features/payments/services/paypal.service.ts`

**Funciones**:

```typescript
// Crear suscripción
createPayPalSubscription(planId: number): Promise<CreateSubscriptionResponse>

// Sincronizar estado
syncPayPalSubscription(subscriptionId: string): Promise<SyncSubscriptionResponse>

// Utilidades
isSubscriptionStatusFinal(estado: string): boolean
isSubscriptionStatusSuccess(estado: string): boolean
isSubscriptionStatusFailed(estado: string): boolean
getSubscriptionStatusMessage(estado: string): string
```

**Error Handling**:
```typescript
class PayPalError extends Error {
  code?: string;
  details?: any;
}
```

***REMOVED******REMOVED******REMOVED*** 2. PayPal Subscription Hook

**Archivo**: `src/features/payments/hooks/usePayPalSubscription.ts`

**API**:
```typescript
const {
  isProcessing,
  error,
  initiateSubscription,
  clearError
} = usePayPalSubscription();
```

**Uso**:
```typescript
await initiateSubscription(planId, planName, planPrice);
```

***REMOVED******REMOVED******REMOVED*** 3. Payment Resume Hook

**Archivo**: `src/features/payments/hooks/usePaymentResume.ts`

**Funcionalidad**:
- Se ejecuta al iniciar la app
- Verifica si hay pagos pendientes (< 24 horas)
- Muestra alert con opciones: Verificar, Cancelar, Olvidar
- Navega a `/paypal/processing` si el usuario acepta

**Integración**:
```typescript
// app/_layout.tsx
import { usePaymentResume } from "@/features/payments/hooks";

function RootNavigator() {
  usePaymentResume(); // ✅ Se ejecuta automáticamente
  // ...
}
```

***REMOVED******REMOVED******REMOVED*** 4. Payment Storage

**Archivo**: `src/features/payments/utils/paymentStorage.ts`

**Funciones**:
```typescript
savePendingPayment(payment: PendingPayment): Promise<void>
getPendingPayment(): Promise<PendingPayment | null>
clearPendingPayment(): Promise<void>
hasPendingPayment(): Promise<boolean>
isPendingPaymentRecent(maxAgeHours: number): Promise<boolean>
```

---

***REMOVED******REMOVED*** Manejo de Errores

***REMOVED******REMOVED******REMOVED*** Errores de Red

```typescript
try {
  await createPayPalSubscription(planId);
} catch (error) {
  if (error instanceof PayPalError) {
    if (error.code === "NETWORK_ERROR") {
      // Mostrar mensaje de conexión
    }
  }
}
```

***REMOVED******REMOVED******REMOVED*** Estados de Error PayPal

| PayPal Status | Mapped Estado | Acción |
|--------------|---------------|--------|
| ACTIVE | ACTIVA | Success ✅ |
| CANCELLED | CANCELADA | Failure ❌ |
| SUSPENDED | SUSPENDIDA | Failure ❌ |
| EXPIRED | EXPIRADA | Failure ❌ |
| APPROVAL_PENDING | PENDIENTE_PAGO | Continue polling 🔄 |

***REMOVED******REMOVED******REMOVED*** Timeout

Si después de 90 segundos no hay estado final:
1. Mostrar mensaje: "El proceso está tomando más tiempo..."
2. Opciones:
   - **Verificar estado**: Hacer sync manual
   - **Reintentar**: Reiniciar polling
   - **Ir al inicio**: Navegar a home

***REMOVED******REMOVED******REMOVED*** App Cerrada

Si la app se cierra durante el proceso:
1. Estado pendiente se guarda en AsyncStorage
2. Al reabrir: `usePaymentResume` detecta el pago pendiente
3. Usuario decide si verificar o ignorar

---

***REMOVED******REMOVED*** Deep Linking

***REMOVED******REMOVED******REMOVED*** Configuración

**app.json**:
```json
{
  "expo": {
    "scheme": "retico"
  }
}
```

***REMOVED******REMOVED******REMOVED*** Return URL

```typescript
import * as Linking from "expo-linking";

const returnUrl = Linking.createURL("paypal-return");
// Resultado: "retico://paypal-return"
```

***REMOVED******REMOVED******REMOVED*** Abrir PayPal

```typescript
const result = await WebBrowser.openAuthSessionAsync(
  approvalUrl,
  returnUrl
);
```

***REMOVED******REMOVED******REMOVED*** Manejo de Resultados

```typescript
if (result.type === "success") {
  // Navegar a processing
  router.push("/paypal/processing?subscription_id=...");
}
```

---

***REMOVED******REMOVED*** Testing

***REMOVED******REMOVED******REMOVED*** Test de Flujo Completo

1. **Seleccionar plan gratuito**:
   - ✅ Debe crear suscripción directamente
   - ✅ No debe abrir PayPal
   - ✅ Debe navegar a la app

2. **Seleccionar plan pagado**:
   - ✅ Debe mostrar confirmación
   - ✅ Debe abrir PayPal
   - ✅ Debe guardar estado pendiente

3. **Aprobar en PayPal**:
   - ✅ Debe retornar a la app
   - ✅ Debe navegar a `/paypal/processing`
   - ✅ Debe iniciar polling

4. **Cancelar en PayPal**:
   - ✅ Debe detectar cancelación
   - ✅ Debe navegar a `/paypal/failure`

5. **Cerrar navegador**:
   - ✅ Debe navegar a processing (por si completó)
   - ✅ Debe guardar estado pendiente

6. **Reabrir app con pago pendiente**:
   - ✅ Debe mostrar alert
   - ✅ Debe permitir verificar estado
   - ✅ Debe permitir olvidar pago

***REMOVED******REMOVED******REMOVED*** Test de Edge Cases

1. **Sin conexión**:
   - ✅ Debe mostrar error de red
   - ✅ Debe permitir reintentar

2. **Timeout**:
   - ✅ Debe detenerse a los 90s
   - ✅ Debe mostrar opciones de acción

3. **Estado inesperado**:
   - ✅ Debe continuar polling si no es final
   - ✅ Debe manejar errores 500

4. **Pago antiguo (> 24h)**:
   - ✅ Debe limpiar automáticamente
   - ✅ No debe mostrar alert

---

***REMOVED******REMOVED*** Notas de Seguridad

1. **No almacenar secrets**: Todo se maneja en Edge Functions
2. **Auth automática**: Supabase client usa sesión del usuario
3. **Validación backend**: Edge Functions validan ownership
4. **Webhooks**: PayPal notifica cambios de estado directamente

---

***REMOVED******REMOVED*** Próximos Pasos

- [ ] Agregar soporte para renovaciones
- [ ] Implementar cancelación de suscripciones
- [ ] Agregar historial de pagos
- [ ] Implementar pruebas unitarias
- [ ] Agregar analytics de conversión

---

***REMOVED******REMOVED*** Soporte

Para problemas o preguntas, contacta al equipo de desarrollo.
