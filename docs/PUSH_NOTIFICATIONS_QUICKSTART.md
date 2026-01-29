***REMOVED*** Guía Rápida: Instalación de Notificaciones Push

***REMOVED******REMOVED*** 📦 Paso 1: Instalar Dependencias

```bash
npm install
***REMOVED*** o
yarn install
```

Las siguientes dependencias fueron agregadas:
- `expo-notifications@~1.0.10`
- `expo-device@~8.0.9`

***REMOVED******REMOVED*** 🔧 Paso 2: Rebuild del Proyecto

Es necesario hacer prebuild porque se agregaron módulos nativos:

```bash
npx expo prebuild --clean
```

***REMOVED******REMOVED*** 📱 Paso 3: Ejecutar en Dispositivo Real

⚠️ **IMPORTANTE**: Las notificaciones push NO funcionan en simulador/emulador. Debes usar un dispositivo físico.

***REMOVED******REMOVED******REMOVED*** iOS
```bash
npx expo run:ios --device
```

***REMOVED******REMOVED******REMOVED*** Android
```bash
npx expo run:android --device
```

***REMOVED******REMOVED*** ✅ Verificación

1. Inicia la app y haz login
2. Revisa los logs de Metro:
   - Deberías ver: `"Token push sincronizado correctamente para usuario: [ID]"`
3. Ve a Perfil → Notificaciones
4. El centro de notificaciones debe estar vacío (hasta que insertes una)

***REMOVED******REMOVED*** 🧪 Probar Notificaciones

***REMOVED******REMOVED******REMOVED*** Crear una notificación de prueba en Supabase:

```sql
INSERT INTO public.notificaciones (
  ntf_usuario,
  ntf_tipo,
  ntf_titulo,
  ntf_cuerpo,
  ntf_entidad,
  ntf_entidad_id
) VALUES (
  [TU_USER_ID],  -- Reemplaza con tu usr_id
  'TEST',
  '🎉 Prueba de Notificación',
  'Si ves esto, el sistema funciona correctamente',
  'reserva',
  123
);
```

**Resultado esperado:**
- Badge aparece en Perfil → Notificaciones
- La notificación aparece en el centro de notificaciones
- Al tocarla, intenta navegar a `/reservations/123`

***REMOVED******REMOVED*** 🔐 Permisos

La app solicitará permisos automáticamente al iniciar sesión:
- **iOS**: Dialog nativo de permisos
- **Android**: Dialog de la app (se configura automáticamente el canal)

Si deniega permisos:
- El centro de notificaciones IN-APP seguirá funcionando
- Las notificaciones PUSH no llegarán

***REMOVED******REMOVED*** 📚 Documentación Completa

Ver: `docs/PUSH_NOTIFICATIONS_IMPLEMENTATION.md`

***REMOVED******REMOVED*** ❓ Problemas Comunes

***REMOVED******REMOVED******REMOVED*** "Module not found: expo-notifications"
**Solución:** Ejecuta `npm install` y luego `npx expo prebuild --clean`

***REMOVED******REMOVED******REMOVED*** "No se obtiene el token push"
**Solución:** Verifica que estás en un dispositivo real, no en simulador

***REMOVED******REMOVED******REMOVED*** "Canal de realtime no conecta"
**Solución:** Verifica que Supabase Realtime esté habilitado en tu proyecto

---

**¡Listo!** El sistema de notificaciones está completamente implementado y funcional.
