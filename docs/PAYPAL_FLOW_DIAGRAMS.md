***REMOVED*** Diagramas de Flujo - Sistema de Pagos PayPal

***REMOVED******REMOVED*** 🔄 Flujo Principal de Pago

```mermaid
sequenceDiagram
    participant U as Usuario
    participant PS as PlanSelectionScreen
    participant Hook as usePayPalSubscription
    participant EF as Edge Function
    participant PP as PayPal
    participant Proc as ProcessingScreen
    participant Result as Success/Failure

    U->>PS: Selecciona plan pagado
    PS->>U: Muestra confirmación
    U->>PS: Confirma pago
    PS->>Hook: initiateSubscription(planId, name, price)
    
    Hook->>EF: POST /paypal-create-subscription
    EF->>EF: Crea suscripción en BD
    EF->>PP: Crea suscripción PayPal
    PP->>EF: approval_url + subscription_id
    EF->>Hook: {approval_url, subscription_id, scp_id, pgo_id}
    
    Hook->>Hook: savePendingPayment()
    Hook->>PP: WebBrowser.openAuthSessionAsync(approval_url)
    
    PP->>U: Muestra pantalla de aprobación
    U->>PP: Aprueba/Cancela
    PP->>Hook: Retorna resultado
    
    alt Usuario aprobó
        Hook->>Proc: router.push(/paypal/processing)
        loop Polling cada 3s (máx 90s)
            Proc->>EF: POST /paypal-sync-subscription
            EF->>PP: GET /subscriptions/{id}
            PP->>EF: Estado actual
            EF->>Proc: {paypal_status, mapped_estado}
            
            alt Estado final (ACTIVA)
                Proc->>Proc: clearPendingPayment()
                Proc->>Result: router.replace(/paypal/success)
                Result->>U: Muestra detalles + Continuar
            else Estado final (CANCELADA/SUSPENDIDA)
                Proc->>Proc: clearPendingPayment()
                Proc->>Result: router.replace(/paypal/failure)
                Result->>U: Muestra error + Opciones
            else Estado no final
                Proc->>Proc: Esperar 3s y reintentar
            end
        end
    else Usuario canceló
        Hook->>Result: router.push(/paypal/failure?reason=cancelled)
        Result->>U: Muestra cancelación
    end
```

***REMOVED******REMOVED*** 🔄 Flujo de Resume de Pago Pendiente

```mermaid
sequenceDiagram
    participant U as Usuario
    participant App as App Abre
    participant Hook as usePaymentResume
    participant Storage as AsyncStorage
    participant Proc as ProcessingScreen

    U->>App: Abre la aplicación
    App->>Hook: usePaymentResume() ejecuta
    Hook->>Storage: getPendingPayment()
    
    alt Hay pago pendiente
        Storage->>Hook: {subscriptionId, planName, timestamp}
        Hook->>Hook: isPendingPaymentRecent(24h)?
        
        alt Es reciente (< 24h)
            Hook->>U: Alert: "¿Verificar pago pendiente?"
            
            alt Usuario: "Verificar"
                Hook->>Proc: router.push(/paypal/processing)
                Note over Proc: Continúa flujo normal de polling
            else Usuario: "Cancelar"
                Hook->>Hook: Mantener en storage
                Note over Hook: Usuario puede verificar después
            else Usuario: "Olvidar"
                Hook->>Storage: clearPendingPayment()
                Note over Hook: Pago eliminado del storage
            end
        else Es antiguo (> 24h)
            Hook->>Storage: clearPendingPayment()
            Note over Hook: Limpieza automática
        end
    else No hay pago pendiente
        Hook->>App: Continuar normalmente
    end
```

***REMOVED******REMOVED*** 🎯 Estados y Transiciones

```
┌─────────────────┐
│ SELECCIÓN PLAN  │
└────────┬────────┘
         │
         ▼
    ¿Es gratis?
         │
    ┌────┴────┐
    │         │
   Sí        No
    │         │
    ▼         ▼
┌───────┐ ┌──────────────┐
│DIRECTA│ │ PAYPAL AUTH  │
│  A    │ │              │
│ APP   │ └──────┬───────┘
└───────┘        │
                 ▼
         ┌───────────────┐
         │ PROCESSING    │
         │   (Polling)   │
         └───────┬───────┘
                 │
        ┌────────┴────────┐
        │                 │
    ACTIVA           CANCELADA/
        │            SUSPENDIDA
        ▼                 │
┌──────────────┐         ▼
│   SUCCESS    │    ┌──────────┐
│              │    │ FAILURE  │
└──────┬───────┘    └────┬─────┘
       │                 │
       └────────┬────────┘
                ▼
         ┌────────────┐
         │ NAVEGAR    │
         │ A APP      │
         └────────────┘
```

***REMOVED******REMOVED*** 🔄 Ciclo de Vida de Polling

```
Start Processing
       │
       ▼
┌──────────────────┐
│ Initialize       │
│ - Get sub ID     │
│ - Check storage  │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Start Polling    │
│ - Every 3s       │
│ - Max 30 tries   │
└────────┬─────────┘
         │
         ▼
    ┌────────┐
    │ Sync   │◄────┐
    │ Status │     │
    └───┬────┘     │
        │          │
        ▼          │
  ¿Final State?   │
        │          │
    ┌───┴───┐      │
   No      Sí      │
    │       │      │
    │       ▼      │
    │   Stop ────►│
    │   Polling   │
    │             │
    └─────────────┘
                  │
                  ▼
           ¿Success or Fail?
                  │
         ┌────────┴────────┐
         │                 │
     Success           Failure
         │                 │
         ▼                 ▼
    Clear Storage    Clear Storage
         │                 │
         ▼                 ▼
    Navigate to      Navigate to
     Success          Failure
```

***REMOVED******REMOVED*** 🕐 Timeouts y Reintentos

```
┌─────────────────────────┐
│ Processing Screen       │
│ Polling: 0/30 (0s)      │
└───────────┬─────────────┘
            │
            ▼ cada 3s
┌─────────────────────────┐
│ Attempt: 1/30 (3s)      │
│ Status: PENDING         │
└───────────┬─────────────┘
            │
            ▼
            •
            •
            •
┌─────────────────────────┐
│ Attempt: 10/30 (30s)    │
│ Status: PENDING         │
│ "Esperando PayPal..."   │
└───────────┬─────────────┘
            │
            ▼
            •
            •
            •
┌─────────────────────────┐
│ Attempt: 30/30 (90s)    │
│ Status: TIMEOUT         │
│                         │
│ ┌─────────────────────┐ │
│ │ Verificar estado    │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ Reintentar          │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ Ir al inicio        │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

***REMOVED******REMOVED*** 🗂️ Storage Structure

```javascript
AsyncStorage
│
└── "@retico/pending_payment"
    │
    └── {
          subscriptionId: "I-XXXXXXXXXX",
          planId: 1,
          planName: "Plan Premium",
          planPrice: 9990,
          timestamp: 1738627200000,
          scp_id: 123,
          pgo_id: 456
        }
```

***REMOVED******REMOVED*** 🔀 Decision Trees

***REMOVED******REMOVED******REMOVED*** Usuario en PayPal

```
Usuario ve pantalla PayPal
         │
    ┌────┴────┐
    │         │
 Aprueba   Cancela
    │         │
    ▼         ▼
 result:   result:
 success   cancel
    │         │
    ▼         ▼
Navigate  Navigate
   to        to
Processing Failure
```

***REMOVED******REMOVED******REMOVED*** Processing Poll Result

```
Sync Response
      │
      ▼
mapped_estado?
      │
┌─────┼─────┬───────┬────────┬────────┐
│     │     │       │        │        │
ACTIVA │  CANCELADA │   PENDIENTE_PAGO
│     │     │       │        │        │
▼     ▼     ▼       ▼        ▼        ▼
Success  Failure  Continue Polling
```

***REMOVED******REMOVED******REMOVED*** Payment Resume Decision

```
App Opens
    │
    ▼
Payment in storage?
    │
┌───┴───┐
No     Sí
│       │
▼       ▼
Skip  Is recent?
      │
  ┌───┴───┐
 No      Sí
  │       │
  ▼       ▼
Clear  Show Alert
       │
   ┌───┼───┐
   │   │   │
Verify Cancel Delete
   │   │   │
   ▼   ▼   ▼
Process Skip Clear
```

---

***REMOVED******REMOVED*** 📊 Métricas Sugeridas

Para implementar analytics, trackear estos eventos:

1. **plan_selected** - Usuario selecciona plan
2. **payment_initiated** - Inicia flujo PayPal
3. **paypal_opened** - Se abre navegador PayPal
4. **paypal_approved** - Usuario aprueba en PayPal
5. **paypal_cancelled** - Usuario cancela en PayPal
6. **processing_started** - Inicia polling
7. **processing_success** - Pago confirmado exitoso
8. **processing_failed** - Pago falló
9. **processing_timeout** - Timeout después de 90s
10. **payment_resumed** - Usuario verifica pago pendiente

***REMOVED******REMOVED*** 🔐 Security Flow

```
1. Usuario autenticado ✓
   │
   ▼
2. Session en Supabase ✓
   │
   ▼
3. Edge Function valida:
   - Auth header presente
   - User ID válido
   - Plan ID existe
   │
   ▼
4. PayPal recibe:
   - Plan details
   - Return URL (no secrets)
   │
   ▼
5. App recibe:
   - approval_url (temporal)
   - subscription_id (público)
   │
   ▼
6. Webhook valida:
   - PayPal signature
   - Event authenticity
   │
   ▼
7. BD actualizada ✓
```
