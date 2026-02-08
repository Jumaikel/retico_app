***REMOVED*** ✅ CHECKLIST RÁPIDO - Pasar a Producción

***REMOVED******REMOVED*** 🔧 CONFIGURACIÓN PENDIENTE

***REMOVED******REMOVED******REMOVED*** 1. ✅ AdMob IDs - CONFIGURADO PARA ANDROID

**✅ IDs Oficiales de Producción (Android):**
- Banner: `ca-app-pub-XXXXXXXXXX/XXXXXXXXXX_BANNER`
- Interstitial: `ca-app-pub-XXXXXXXXXX/XXXXXXXXXX_INTERSTITIAL`
- App ID: `ca-app-pub-XXXXXXXXXX~XXXXXXXXXX`

**📱 Solo funciona en Android** (iOS no implementado)

---

***REMOVED******REMOVED******REMOVED*** 2. Keystore Passwords

***REMOVED******REMOVED******REMOVED******REMOVED*** En `android/app/build.gradle` (líneas 106-112):
```groovy
storePassword 'TU_STORE_PASSWORD_AQUI'
keyPassword 'TU_KEY_PASSWORD_AQUI'
```

Usa las contraseñas que ingresaste al generar el keystore.

---

***REMOVED******REMOVED******REMOVED*** 3. PayPal Producción

***REMOVED******REMOVED******REMOVED******REMOVED*** En Supabase Edge Functions:
```bash
PAYPAL_CLIENT_ID=[Cambiar a producción]
PAYPAL_CLIENT_SECRET=[Cambiar a producción]
PAYPAL_MODE=live
PAYPAL_API_URL=https://api-m.paypal.com
```

***REMOVED******REMOVED******REMOVED******REMOVED*** Desplegar funciones:
```powershell
supabase functions deploy paypal-create-subscription
supabase functions deploy paypal-sync-subscription
supabase functions deploy paypal-webhook
```

***REMOVED******REMOVED******REMOVED******REMOVED*** Configurar webhook en PayPal:
URL: `https://YOUR_PROJECT_REF.supabase.co/functions/v1/paypal-webhook`

---

***REMOVED******REMOVED*** 🚀 GENERAR APK

***REMOVED******REMOVED******REMOVED*** Opción 1: EAS Build (Recomendado)
```powershell
eas build --platform android --profile production
```

***REMOVED******REMOVED******REMOVED*** Opción 2: Local
```powershell
cd android
.\gradlew assembleRelease
```

APK en: `android\app\build\outputs\apk\release\app-release.apk`

---

***REMOVED******REMOVED*** 📋 ANTES DE COMPILAR

- [ ] Incrementar `version` en `app.json`
- [ ] Incrementar `versionCode` en `app.json`
- [ ] Verificar `google-services.json` existe en ambas ubicaciones
- [ ] ⚠️ Completar contraseñas en `build.gradle`
- [ ] ✅ IDs de AdMob Android configurados

---

***REMOVED******REMOVED*** 🧪 DESPUÉS DE COMPILAR

- [ ] Instalar APK en dispositivo real
- [ ] Probar login (local y Google)
- [ ] Probar notificaciones push
- [ ] Probar anuncios (si aplica)
- [ ] Probar pagos (PayPal en modo live)
- [ ] Verificar mapas funcionan
- [ ] Crear reserva de prueba

---

***REMOVED******REMOVED*** 📱 PUBLICAR

1. Subir APK a Google Play Console
2. Completar información de la tienda
3. Agregar capturas de pantalla
4. Enviar para revisión

---

***REMOVED******REMOVED*** 📚 DOCUMENTACIÓN DETALLADA

Ver: `PRODUCCION_COMPLETA.md` y `APP_JSON_CONFIG.md`
