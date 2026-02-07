***REMOVED*** 🐛 Guía de Debugging - Sistema PayPal

***REMOVED******REMOVED*** ⚠️ IMPORTANTE: Recarga la App Primero

Los logs de diagnóstico fueron agregados recientemente. **Debes recargar la app para verlos:**

***REMOVED******REMOVED******REMOVED*** Opción 1: Presionar `r` en Metro
En la terminal donde corre Metro, presiona la tecla `r` para reload.

***REMOVED******REMOVED******REMOVED*** Opción 2: Reiniciar Metro
```bash
***REMOVED*** Ctrl+C para detener
npm start
```

***REMOVED******REMOVED******REMOVED*** Opción 3: Desde el dispositivo
- **Android**: Presiona dos veces el botón Menú → "Reload"
- O cierra la app completamente y ábrela de nuevo

---

***REMOVED******REMOVED*** Logs Agregados

He agregado logs detallados en todos los puntos críticos del flujo:

***REMOVED******REMOVED******REMOVED*** 1. En `paypal.service.ts`

**createPayPalSubscription:**
- ✅ Request body (JSON)
- ✅ Configuración de Supabase
- ✅ Response completa (data + error)
- ✅ Diagnóstico profundo de errores
- ✅ Todas las propiedades del objeto error

**syncPayPalSubscription:**
- ✅ Request body
- ✅ Response completa
- ✅ Diagnóstico profundo de errores

***REMOVED******REMOVED******REMOVED*** 2. En `usePayPalSubscription.ts`

- ✅ Parámetros de entrada
- ✅ Response del servicio (JSON)
- ✅ Validación de response
- ✅ Error capturado con todos los detalles
- ✅ Tipo de error (PayPalError vs Error genérico)

---

***REMOVED******REMOVED*** 🔍 Cómo Interpretar los Logs

***REMOVED******REMOVED******REMOVED*** Error Actual: `FunctionsHttpError: Edge Function returned a non-2xx status code`

Este error significa que la Edge Function:
1. ✅ Existe y está accesible
2. ❌ Devolvió un código de error HTTP (400, 401, 403, 500, etc.)

***REMOVED******REMOVED******REMOVED*** Pasos de Debugging

***REMOVED******REMOVED******REMOVED******REMOVED*** 1. **Verificar que la Edge Function existe**

En los logs, busca:
```
[PayPal] Verificando configuración Supabase: {
  hasSupabase: true,
  hasFunctions: true,
  supabaseUrl: "https://xxxxx.supabase.co",
  hasAnonKey: true
}
```

Si `hasSupabase` o `hasFunctions` es `false`, hay un problema con la configuración del cliente.

***REMOVED******REMOVED******REMOVED******REMOVED*** 2. **Ver el diagnóstico del error**

Busca en los logs:
```
[PayPal] Diagnóstico detallado del error:
[PayPal] - Error object keys: [...]
[PayPal] - Error.message: "..."
[PayPal] - Error.context: {...}
[PayPal] - All error properties: [...]
```

El `context` puede contener información sobre:
- Status code HTTP
- Response body del error
- Headers

***REMOVED******REMOVED******REMOVED******REMOVED*** 3. **Ver todas las propiedades del error**

Los logs ahora muestran TODAS las propiedades del error:
```
[PayPal] - error.property1: ...
[PayPal] - error.property2: ...
```

***REMOVED******REMOVED******REMOVED******REMOVED*** 4. **Verificar el request**

Busca:
```
[PayPal] Request body: {"pln_id":1}
```

Verifica que `pln_id` sea el correcto.

---

***REMOVED******REMOVED*** 🔧 Problemas Comunes y Soluciones

***REMOVED******REMOVED******REMOVED*** Problema 1: Edge Function no desplegada

**Síntoma:**
```
Error.message: "Function not found"
```

**Solución:**
```bash
supabase functions deploy paypal-create-subscription
```

***REMOVED******REMOVED******REMOVED*** Problema 2: Variables de entorno no configuradas

**Síntoma:**
```
Error de la Edge Function con status 500
context: { ... error interno ... }
```

**Solución:**
Verificar que las variables estén configuradas en Supabase:
```bash
***REMOVED*** Ver variables actuales
supabase secrets list

***REMOVED*** Configurar variables
supabase secrets set PAYPAL_CLIENT_ID=tu_id
supabase secrets set PAYPAL_CLIENT_SECRET=tu_secret
supabase secrets set PAYPAL_MODE=sandbox
```

***REMOVED******REMOVED******REMOVED*** Problema 3: Plan no existe en BD

**Síntoma:**
```
Error 400 o 404
context podría mostrar: "Plan not found"
```

**Solución:**
Verificar en Supabase Dashboard que el plan con ese `pln_id` existe en la tabla `planes`.

***REMOVED******REMOVED******REMOVED*** Problema 4: Usuario no autenticado

**Síntoma:**
```
Error 401 Unauthorized
```

**Solución:**
Verificar que el usuario tenga sesión activa:
```typescript
// En la app, antes de llamar
const { data: { session } } = await supabase.auth.getSession();
console.log('Session:', session);
```

***REMOVED******REMOVED******REMOVED*** Problema 5: Permisos RLS en Supabase

**Síntoma:**
```
Error 403 Forbidden
```

**Solución:**
Revisar políticas RLS en las tablas `planes`, `suscripciones`, `pagos`.

***REMOVED******REMOVED******REMOVED*** Problema 6: CORS o Network

**Síntoma:**
```
Error de red
Network request failed
```

**Solución:**
1. Verificar conexión a internet
2. Verificar que la URL de Supabase sea correcta
3. Verificar que no haya firewall bloqueando

---

***REMOVED******REMOVED*** 📊 Checklist de Verificación

Ejecuta estos pasos cuando veas el error:

***REMOVED******REMOVED******REMOVED*** A. Antes de Intentar el Pago

- [ ] `console.log` muestra configuración de Supabase correcta
- [ ] Usuario está autenticado (verificar en authStore)
- [ ] Plan seleccionado existe (verificar planId)

***REMOVED******REMOVED******REMOVED*** B. Durante el Error

- [ ] Ver logs completos en consola
- [ ] Copiar el `context` del error si existe
- [ ] Verificar el status code (buscar en propiedades del error)
- [ ] Ver si hay mensaje de error específico

***REMOVED******REMOVED******REMOVED*** C. En el Backend (Supabase)

- [ ] Verificar logs de Edge Function:
  ```bash
  supabase functions logs paypal-create-subscription --tail
  ```
- [ ] Ver si hay errores en los logs del backend
- [ ] Verificar que las variables de entorno existen

***REMOVED******REMOVED******REMOVED*** D. En la Base de Datos

- [ ] Plan existe: `SELECT * FROM planes WHERE pln_id = X`
- [ ] Usuario existe: `SELECT * FROM usuarios WHERE usr_id = X`
- [ ] Verificar políticas RLS

---

***REMOVED******REMOVED*** 🎯 Siguiente Paso Específico para tu Error

Basándome en tu error actual, necesitas:

***REMOVED******REMOVED******REMOVED*** 1. Ver el contenido del `context` del error

Cuando vuelvas a intentar el pago, los logs mostrarán algo como:
```
[PayPal] - Error.context: { status: XXX, ... }
```

**Ese `status` te dirá el problema exacto:**
- `400` = Request inválido (revisa pln_id)
- `401` = No autenticado (revisa sesión)
- `403` = Sin permisos (revisa RLS)
- `404` = Function no encontrada (despliega function)
- `500` = Error interno (revisa logs de Edge Function)

***REMOVED******REMOVED******REMOVED*** 2. Ver logs de la Edge Function

```bash
supabase functions logs paypal-create-subscription --tail
```

Esto te mostrará qué está pasando en el backend.

***REMOVED******REMOVED******REMOVED*** 3. Verificar que el plan existe

```sql
SELECT * FROM planes WHERE pln_id = 1;
```

---

***REMOVED******REMOVED*** 🆘 Si Sigues sin Encontrar el Problema

Ejecuta este comando y comparte los logs completos:

```bash
***REMOVED*** En la app, después de intentar el pago:
***REMOVED*** Busca en la consola los logs que empiezan con:
[PayPal] Diagnóstico detallado del error:
[PayPal] - Error object keys: ...
[PayPal] - Error.context: ...
```

Y también ejecuta:
```bash
***REMOVED*** En Supabase CLI
supabase functions logs paypal-create-subscription --filter="error" --limit=10
```

Con esa información podremos identificar el problema exacto.

---

***REMOVED******REMOVED*** 💡 Tips Adicionales

1. **Testing Local de Edge Function:**
   ```bash
   supabase functions serve paypal-create-subscription
   
   ***REMOVED*** En otro terminal
   curl -i --location --request POST 'http://localhost:54321/functions/v1/paypal-create-subscription' \
     --header 'Authorization: Bearer YOUR_ANON_KEY' \
     --header 'Content-Type: application/json' \
     --data '{"pln_id":1}'
   ```

2. **Ver Estructura de Error FunctionsHttpError:**
   La librería `@supabase/functions-js` define este error. Busca en `node_modules/@supabase/functions-js/dist/main/types.js` para ver qué propiedades tiene.

3. **Modo Debug de Supabase:**
   ```typescript
   // En client.ts, agrega:
   const supabase = createClient(supabaseUrl, supabaseAnonKey, {
     auth: { ... },
     global: {
       headers: {
         'x-my-debug': 'true'
       }
     }
   });
   ```

---

***REMOVED******REMOVED*** 🔄 Flujo de Logs Esperado (Exitoso)

Cuando funcione correctamente, deberías ver:

```
[PayPal] Creando suscripción para plan: 1
[PayPal] Request body: {"pln_id":1}
[PayPal] Verificando configuración Supabase: {hasSupabase: true, ...}
[PayPal] Response completa: {data: {...}, error: null, hasError: false, hasData: true}
[PayPal] Suscripción creada exitosamente: {scp_id: 123, subscription_id: "I-XXX"}
[usePayPalSubscription] Response recibida: {"ok":true,"scp_id":123,...}
[usePayPalSubscription] Pago pendiente guardado: {subscriptionId: "I-XXX"}
[usePayPalSubscription] Abriendo PayPal: {approvalUrl: "https://...", returnUrl: "retico://..."}
```

Si no ves este flujo, compara con tus logs para identificar dónde se rompe.
