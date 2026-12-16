# Guía de Configuración - Sistema de Pagos PayPal

## 🚀 Pasos para Poner en Producción

### 1. Configurar PayPal Sandbox/Producción

#### A. Crear App en PayPal Developer

1. Ir a [PayPal Developer Dashboard](https://developer.paypal.com/dashboard/)
2. Crear nueva app o usar existente
3. Obtener credenciales:
   - **Client ID**
   - **Client Secret**

#### B. Configurar Webhook

1. En la app de PayPal, ir a "Webhooks"
2. Agregar nuevo webhook:
   - **URL**: `https://[TU-PROJECT].supabase.co/functions/v1/paypal-webhook`
   - **Eventos a escuchar**:
     - `BILLING.SUBSCRIPTION.ACTIVATED`
     - `BILLING.SUBSCRIPTION.CANCELLED`
     - `BILLING.SUBSCRIPTION.SUSPENDED`
     - `BILLING.SUBSCRIPTION.EXPIRED`
     - `PAYMENT.SALE.COMPLETED`
     - `PAYMENT.SALE.DENIED`
     - `PAYMENT.SALE.REFUNDED`

### 2. Configurar Variables de Entorno en Supabase

#### Edge Functions Environment Variables

Ir a Supabase Dashboard → Project Settings → Edge Functions

Agregar las siguientes variables:

```bash
PAYPAL_CLIENT_ID=tu_client_id_aqui
PAYPAL_CLIENT_SECRET=tu_client_secret_aqui
PAYPAL_MODE=sandbox  # o "live" para producción
PAYPAL_API_URL=https://api-m.sandbox.paypal.com  # o https://api-m.paypal.com para producción
```

### 3. Desplegar Edge Functions

#### A. Instalar Supabase CLI

```bash
npm install -g supabase
```

#### B. Login

```bash
supabase login
```

#### C. Vincular Proyecto

```bash
supabase link --project-ref [TU-PROJECT-REF]
```

#### D. Desplegar Functions

```bash
# Desplegar todas las funciones
supabase functions deploy

# O desplegar individualmente
supabase functions deploy paypal-create-subscription
supabase functions deploy paypal-sync-subscription
supabase functions deploy paypal-webhook
```

### 4. Verificar Base de Datos

#### A. Tablas Requeridas

Verificar que existan estas tablas con los campos correctos:

**Tabla: planes**
```sql
CREATE TABLE planes (
  pln_id SERIAL PRIMARY KEY,
  pln_nombre VARCHAR(100) NOT NULL,
  pln_descripcion TEXT,
  pln_precio DECIMAL(10,2) NOT NULL DEFAULT 0,
  pln_tipo_usuario INTEGER NOT NULL REFERENCES tipos_usuario(tpu_id),
  -- otros campos...
);
```

**Tabla: suscripciones**
```sql
CREATE TABLE suscripciones (
  scp_id SERIAL PRIMARY KEY,
  scp_usuario_id INTEGER NOT NULL REFERENCES usuarios(usr_id),
  scp_plan_id INTEGER NOT NULL REFERENCES planes(pln_id),
  scp_fecha_inicio DATE NOT NULL,
  scp_fecha_fin DATE,
  scp_estado VARCHAR(50) NOT NULL DEFAULT 'PENDIENTE_PAGO',
  -- otros campos...
);
```

**Tabla: pagos**
```sql
CREATE TABLE pagos (
  pgo_id SERIAL PRIMARY KEY,
  pgo_suscripcion_id INTEGER NOT NULL REFERENCES suscripciones(scp_id),
  pgo_monto DECIMAL(10,2) NOT NULL,
  pgo_metodo VARCHAR(50),
  pgo_referencia_externa VARCHAR(255), -- subscription_id de PayPal
  pgo_estado VARCHAR(50) NOT NULL DEFAULT 'PENDIENTE',
  pgo_fecha TIMESTAMP,
  -- otros campos...
);
```

#### B. Valores de Estado

Verificar que los enums/valores aceptados sean:

**Estados de Suscripción:**
- `PENDIENTE_PAGO`
- `ACTIVA`
- `CANCELADA`
- `SUSPENDIDA`
- `EXPIRADA`
- `RECHAZADA`
- `EN_GRACIA`
- `PRUEBA`

**Estados de Pago:**
- `PENDIENTE`
- `APROBADO`
- `RECHAZADO`
- `CANCELADO`
- `REEMBOLSADO`
- `EN_PROCESO`
- `EXPIRADO`

### 5. Configurar Deep Linking

#### A. En Desarrollo

Ya configurado en `app.json`:
```json
{
  "expo": {
    "scheme": "retico"
  }
}
```

#### B. Para iOS (Producción)

En `app.json`, agregar:
```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.retico.reticoapp",
      "infoPlist": {
        "CFBundleURLTypes": [
          {
            "CFBundleURLSchemes": ["retico"]
          }
        ]
      }
    }
  }
}
```

#### C. Para Android (Producción)

En `app.json`, agregar:
```json
{
  "expo": {
    "android": {
      "package": "com.retico.retico_app",
      "intentFilters": [
        {
          "action": "VIEW",
          "autoVerify": true,
          "data": [
            {
              "scheme": "retico"
            }
          ],
          "category": [
            "BROWSABLE",
            "DEFAULT"
          ]
        }
      ]
    }
  }
}
```

### 6. Instalar Dependencias Faltantes

Verificar que estén instaladas:

```bash
npm install @react-native-async-storage/async-storage
npm install expo-web-browser
npm install expo-linking
```

O con yarn:

```bash
yarn add @react-native-async-storage/async-storage expo-web-browser expo-linking
```

### 7. Configurar Return URLs en PayPal

En la configuración de tu App en PayPal Developer:

**Return URLs:**
- Desarrollo: `exp://localhost:8081/--/paypal-return`
- Producción: `retico://paypal-return`

**Cancel URLs:**
- Desarrollo: `exp://localhost:8081/--/paypal-cancel`
- Producción: `retico://paypal-cancel`

### 8. Testing

#### A. Probar en Desarrollo

```bash
# Iniciar Metro Bundler
npx expo start

# O para desarrollo específico
npx expo start --dev-client
```

#### B. Crear Usuarios de Prueba en PayPal Sandbox

1. Ir a [PayPal Sandbox Accounts](https://developer.paypal.com/dashboard/accounts)
2. Crear:
   - **Personal Account** (comprador)
   - **Business Account** (vendedor)

#### C. Flujo de Testing

1. ✅ Seleccionar plan gratuito → Debe crear suscripción directamente
2. ✅ Seleccionar plan pagado → Debe abrir PayPal
3. ✅ Aprobar en PayPal → Debe procesar y confirmar
4. ✅ Cancelar en PayPal → Debe mostrar mensaje
5. ✅ Cerrar navegador → Debe manejar apropiadamente
6. ✅ Cerrar app durante proceso → Debe reanudar al abrir
7. ✅ Sin conexión → Debe mostrar error
8. ✅ Timeout → Debe mostrar opciones

### 9. Monitoreo y Logs

#### A. Supabase Functions Logs

```bash
# Ver logs en tiempo real
supabase functions logs paypal-create-subscription --tail

# Ver logs específicos
supabase functions logs paypal-sync-subscription --filter="error"
```

#### B. En la App

Los servicios ya incluyen console.log con prefijos:
- `[PayPal]` - Servicio
- `[usePayPalSubscription]` - Hook
- `[PayPalProcessing]` - Pantalla
- `[PaymentResume]` - Resume
- `[PaymentStorage]` - Storage

#### C. Error Tracking (Recomendado)

Integrar Sentry para producción:

```bash
npm install @sentry/react-native
```

### 10. Seguridad

#### ✅ Checklist de Seguridad

- [ ] Credenciales de PayPal en variables de entorno (NO en código)
- [ ] Edge Functions validan autenticación del usuario
- [ ] Webhook valida firma de PayPal
- [ ] No exponer Client Secret en frontend
- [ ] SSL/TLS habilitado en producción
- [ ] Rate limiting en Edge Functions
- [ ] Validar ownership de suscripciones
- [ ] Log de transacciones para auditoría

### 11. Migrar a Producción

#### A. Cambiar Credenciales

Actualizar variables de entorno en Supabase:
```bash
PAYPAL_MODE=live
PAYPAL_API_URL=https://api-m.paypal.com
PAYPAL_CLIENT_ID=tu_client_id_produccion
PAYPAL_CLIENT_SECRET=tu_client_secret_produccion
```

#### B. Actualizar Webhook URL

Cambiar URL del webhook en PayPal a la URL de producción.

#### C. Desplegar Nueva Build

```bash
# Para iOS
eas build --platform ios --profile production

# Para Android
eas build --platform android --profile production
```

#### D. Verificar Deep Linking

Probar que el scheme funcione correctamente en dispositivos reales.

---

## 🧪 Testing Checklist

### Funcional

- [ ] Plan gratuito se activa sin PayPal
- [ ] Plan pagado abre PayPal correctamente
- [ ] Aprobación en PayPal funciona
- [ ] Cancelación en PayPal funciona
- [ ] Cierre de navegador no rompe flujo
- [ ] Polling detecta cambios de estado
- [ ] Timeout muestra opciones
- [ ] Resume de pagos funciona al reabrir app
- [ ] Navegación post-pago según rol

### Error Handling

- [ ] Sin conexión muestra mensaje apropiado
- [ ] Error en Edge Function se maneja
- [ ] Estado inesperado continúa polling
- [ ] Pago antiguo se limpia automáticamente
- [ ] Alert de resume tiene 3 opciones

### UI/UX

- [ ] Loading states visibles
- [ ] Mensajes de error claros
- [ ] Progreso de polling se muestra
- [ ] Botones deshabilitados durante procesamiento
- [ ] Transiciones suaves entre pantallas

### Seguridad

- [ ] No se exponen secrets
- [ ] Auth requerida en Edge Functions
- [ ] Webhook valida firma
- [ ] IDs no manipulables por usuario

---

## 📞 Troubleshooting

### Problema: "No se pudo crear la suscripción"

**Solución:**
1. Verificar logs de Edge Function
2. Verificar credenciales de PayPal
3. Verificar que el plan existe en BD
4. Verificar conexión a internet

### Problema: "Timeout después de 90 segundos"

**Solución:**
1. Verificar que webhook esté configurado
2. Probar sync manualmente: `POST /paypal-sync-subscription`
3. Verificar estado en PayPal Dashboard
4. Verificar logs del webhook

### Problema: "Deep link no funciona"

**Solución:**
1. Verificar scheme en app.json
2. Reconstruir app (`npx expo prebuild --clean`)
3. Verificar intentFilters en Android
4. Verificar CFBundleURLTypes en iOS

### Problema: "PayPal no se abre"

**Solución:**
1. Verificar que expo-web-browser esté instalado
2. Verificar permisos del navegador
3. Probar con otro navegador
4. Verificar approval_url válida

---

## 📚 Recursos Adicionales

- [PayPal Subscriptions API](https://developer.paypal.com/docs/subscriptions/)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Expo Web Browser](https://docs.expo.dev/versions/latest/sdk/webbrowser/)
- [Expo Linking](https://docs.expo.dev/versions/latest/sdk/linking/)
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/)

---

## ✅ Ready for Production

Una vez completados todos los pasos:

1. ✅ Edge Functions desplegadas
2. ✅ Webhook configurado
3. ✅ Variables de entorno configuradas
4. ✅ Deep linking funcionando
5. ✅ Testing completo realizado
6. ✅ Logs y monitoreo configurados
7. ✅ Documentación revisada

**¡Estás listo para procesar pagos reales! 🎉**
