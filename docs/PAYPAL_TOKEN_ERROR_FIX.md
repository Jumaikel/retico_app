***REMOVED*** Solución al Error de Token de PayPal

***REMOVED******REMOVED*** Problema Identificado

Al intentar cambiar de plan o crear una nueva suscripción, se genera el siguiente error:

```
Error: PayPal token error: {"error":"invalid_token","error_description":"Authorization header does not have valid access token"}
```

***REMOVED******REMOVED*** Causa Raíz

El Edge Function `paypal-create-subscription` está intentando usar un token de acceso de PayPal que es inválido. Esto sucede cuando:

1. Las credenciales de PayPal (CLIENT_ID y SECRET) son incorrectas
2. Las credenciales han expirado o han sido revocadas
3. El proceso de obtención del token de acceso tiene un error

***REMOVED******REMOVED*** Solución (Backend)

El problema debe resolverse en el Edge Function de Supabase. Aquí están los pasos:

***REMOVED******REMOVED******REMOVED*** 1. Verificar las Credenciales de PayPal

En el Dashboard de Supabase, ve a:
- **Project Settings** → **Edge Functions** → **Secrets**

Verifica que existan y sean correctas las siguientes variables:
- `PAYPAL_CLIENT_ID`
- `PAYPAL_SECRET`

***REMOVED******REMOVED******REMOVED*** 2. Obtener Nuevas Credenciales (Si es necesario)

1. Accede al [PayPal Developer Dashboard](https://developer.paypal.com/dashboard/)
2. Ve a **Apps & Credentials**
3. Selecciona el modo correcto (Sandbox o Live)
4. Copia el **Client ID** y **Secret**

***REMOVED******REMOVED******REMOVED*** 3. Actualizar el Edge Function

Verifica que el Edge Function `paypal-create-subscription` esté usando correctamente estas credenciales para obtener el token:

```typescript
// Ejemplo de cómo debería obtener el token
const auth = btoa(`${PAYPAL_CLIENT_ID}:${PAYPAL_SECRET}`);

const tokenResponse = await fetch(
  'https://api-m.paypal.com/v1/oauth2/token', // o sandbox
  {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  }
);

const { access_token } = await tokenResponse.json();
```

***REMOVED******REMOVED******REMOVED*** 4. Verificar el Ambiente de PayPal

Asegúrate de que estás usando el ambiente correcto:

- **Sandbox**: `https://api-m.sandbox.paypal.com`
- **Production**: `https://api-m.paypal.com`

***REMOVED******REMOVED*** Cambios en el Frontend (Ya Implementados)

Se han implementado las siguientes mejoras en el frontend:

***REMOVED******REMOVED******REMOVED*** 1. Detección Específica del Error
- El servicio `paypal.service.ts` ahora detecta específicamente el error de token inválido
- Se lanza un `PayPalError` con código `PAYPAL_TOKEN_ERROR`

***REMOVED******REMOVED******REMOVED*** 2. Mensaje de Error Mejorado
- El hook `usePayPalSubscription` muestra un mensaje claro al usuario:
  > "Error de configuración de PayPal. Por favor, contacta al soporte técnico."

***REMOVED******REMOVED******REMOVED*** 3. Flujo de Cambio de Plan Optimizado
- Se agregaron delays para asegurar que la cancelación se procese correctamente
- Se invalidan y refrescan las queries antes de navegar al pago
- Se muestra mensaje más claro sobre que la cancelación en BD no cancela en PayPal

***REMOVED******REMOVED*** Flujo de Cambio de Plan (Actualizado)

1. Usuario solicita cambiar de plan
2. Sistema muestra advertencia sobre cancelación
3. Se cancela suscripción en base de datos (estado → CANCELADA)
4. Se espera 500ms para que se procese
5. Se invalidan queries de React Query
6. Se espera otros 500ms para sincronización
7. Usuario es redirigido a pantalla de método de pago
8. Usuario completa nuevo pago en PayPal

**IMPORTANTE**: La cancelación en la base de datos NO cancela automáticamente la suscripción activa en PayPal. El usuario debe cancelar manualmente en PayPal si es necesario.

***REMOVED******REMOVED*** Testing

Una vez actualizadas las credenciales, prueba:

1. Crear una nueva suscripción desde cero
2. Cambiar de plan con suscripción activa
3. Verificar que el token se obtiene correctamente en los logs del Edge Function

***REMOVED******REMOVED*** Monitoreo

Revisa los logs del Edge Function en Supabase:
- **Database** → **Edge Functions** → **paypal-create-subscription** → **Logs**

Busca mensajes relacionados con:
- Token de acceso obtenido exitosamente
- Errores 401 al llamar a PayPal
- Errores 400 con "invalid_token"

***REMOVED******REMOVED*** Contacto de Soporte

Si el problema persiste después de verificar las credenciales:
1. Verifica que la cuenta de PayPal esté en buen estado
2. Confirma que las credenciales no tengan restricciones de IP
3. Revisa que el plan de suscripción exista en PayPal
