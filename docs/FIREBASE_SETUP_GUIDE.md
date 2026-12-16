# Guía de Configuración de Firebase para ReTico App

## ⚠️ IMPORTANTE: Archivo Requerido

Este proyecto **REQUIERE** el archivo `google-services.json` de Firebase para funcionar correctamente en Android.

## Error sin configurar Firebase

Si ves este error:
```
Default FirebaseApp is not initialized in this process com.retico.retico_app. 
Make sure to call FirebaseApp.initializeApp(Context) first.
```

Significa que **falta configurar Firebase**. Sigue esta guía.

---

## 📋 Pasos para Configurar Firebase

### 1. Crear Proyecto en Firebase Console

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Inicia sesión con tu cuenta de Google
3. Haz clic en **"Agregar proyecto"**
4. Nombre del proyecto: `ReTico` (o el que prefieras)
5. Habilita Google Analytics (opcional pero recomendado)
6. Haz clic en **"Crear proyecto"**

### 2. Agregar App Android al Proyecto

1. En el dashboard del proyecto Firebase, haz clic en el **ícono de Android** (</>)
2. Completa el formulario:
   - **Nombre del paquete de Android:** `com.retico.retico_app` ⚠️ **DEBE SER EXACTO**
   - **Sobrenombre de la app:** `ReTico App Android` (opcional)
   - **Certificado de firma de depuración SHA-1:** (opcional, puedes agregarlo después)
3. Haz clic en **"Registrar app"**

### 3. Descargar google-services.json

1. Firebase mostrará un botón **"Descargar google-services.json"**
2. **Descarga el archivo** (se guardará en tu carpeta de Descargas)
3. **¡IMPORTANTE!** Guarda este archivo, lo necesitarás en el siguiente paso

### 4. Colocar google-services.json en el Proyecto

Debes copiar el archivo `google-services.json` descargado a **DOS ubicaciones**:

#### Ubicación 1: Raíz del proyecto (para Expo)
```
retico_app/
  ├── google-services.json  ← AQUÍ
  ├── app.json
  ├── package.json
  └── ...
```

#### Ubicación 2: Carpeta android/app (para Android nativo)
```
retico_app/
  └── android/
      └── app/
          ├── google-services.json  ← AQUÍ
          ├── build.gradle
          └── src/
```

**Comando para copiar (PowerShell):**
```powershell
# Desde la raíz del proyecto
Copy-Item "C:\Users\TU_USUARIO\Downloads\google-services.json" ".\google-services.json"
Copy-Item ".\google-services.json" ".\android\app\google-services.json"
```

### 5. Habilitar Firebase Cloud Messaging (FCM)

1. En Firebase Console, ve a **"Project settings"** (⚙️ icono de configuración)
2. En la pestaña **"Cloud Messaging"**, verás tu **Server Key** y **Sender ID**
3. **Firebase Cloud Messaging API** debe estar habilitado
   - Si ves un mensaje sobre habilitar la API, haz clic en el botón para habilitarla
   - Esto puede requerir vincular un proyecto de Google Cloud

### 6. Verificar la Configuración en app.json

El archivo `app.json` ya debe tener esta configuración:

```json
{
  "expo": {
    "android": {
      "package": "com.retico.retico_app",
      "googleServicesFile": "./google-services.json"
    }
  }
}
```

✅ **Ya está configurado** si seguiste los pasos anteriores.

---

## 🧪 Probar la Configuración

### Paso 1: Limpiar el build anterior

```powershell
# Eliminar builds anteriores
Remove-Item -Recurse -Force android\app\build -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force android\build -ErrorAction SilentlyContinue

# Limpiar caché
npx expo start --clear
```

### Paso 2: Desinstalar la app del dispositivo

```powershell
adb devices
adb uninstall com.retico.retico_app
```

### Paso 3: Compilar y ejecutar

```powershell
npx expo run:android
```

### Paso 4: Verificar logs

Si todo está correcto, deberías ver:
```
✅ Push token registrado: ExponentPushToken[xxxxxxxxxxxxxx]
✅ Token sincronizado con Supabase
```

Si aún ves el error de Firebase:
- ❌ Verifica que `google-services.json` esté en ambas ubicaciones
- ❌ Verifica que el `package_name` en `google-services.json` sea `com.retico.retico_app`
- ❌ Limpia el build y vuelve a compilar

---

## 📱 Obtener SHA-1 para Producción (Opcional)

Para funcionalidades avanzadas como Google Sign-In, necesitas el SHA-1:

### Para Debug

```powershell
cd android
.\gradlew signingReport
```

Busca en la salida:
```
Variant: debug
Config: debug
Store: C:\Users\TU_USUARIO\.android\debug.keystore
Alias: androiddebugkey
SHA1: XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX
```

### Para Release

Si tienes un keystore de producción:
```powershell
keytool -list -v -keystore "ruta\a\tu\keystore.jks"
```

Agrega el SHA-1 en Firebase Console:
1. **Project settings** → Pestaña **General**
2. Busca tu app Android
3. Haz clic en **"Add fingerprint"**
4. Pega el SHA-1 y guarda

---

## 🔧 Solución de Problemas

### Error: "google-services.json not found"

**Causa:** El archivo no está en la ubicación correcta.

**Solución:**
1. Verifica que existe: `.\google-services.json`
2. Verifica que existe: `.\android\app\google-services.json`
3. Si no existen, descárgalo de Firebase Console y cópialo

### Error: "Package name mismatch"

**Causa:** El `package_name` en `google-services.json` no coincide con `app.json`.

**Solución:**
1. Abre `google-services.json`
2. Busca `"package_name":`
3. Debe ser: `"com.retico.retico_app"`
4. Si es diferente, vuelve a descargar el archivo desde Firebase con el package name correcto

### Error: "FirebaseApp is not initialized"

**Causa:** Firebase no puede leer el archivo `google-services.json`.

**Solución:**
1. Limpia el build: `Remove-Item -Recurse android\app\build, android\build`
2. Desinstala la app: `adb uninstall com.retico.retico_app`
3. Recompila: `npx expo run:android`

### Las notificaciones no llegan

**Causa:** FCM API no está habilitada o el token no se registró.

**Solución:**
1. Verifica en Firebase Console → **Cloud Messaging** que la API esté habilitada
2. Revisa los logs de la app para ver si el token se obtuvo:
   ```
   [Notifications] Push token: ExponentPushToken[......]
   ```
3. Verifica en Supabase que el token se guardó en la tabla `push_tokens`

---

## 📚 Referencias

- [Expo Push Notifications Guide](https://docs.expo.dev/push-notifications/overview/)
- [Firebase Cloud Messaging Setup](https://docs.expo.dev/push-notifications/fcm-credentials/)
- [Firebase Console](https://console.firebase.google.com/)

---

## ✅ Checklist Final

Antes de considerar la configuración completa, verifica:

- [ ] Proyecto creado en Firebase Console
- [ ] App Android agregada con package name `com.retico.retico_app`
- [ ] `google-services.json` descargado de Firebase
- [ ] `google-services.json` copiado a la raíz del proyecto
- [ ] `google-services.json` copiado a `android/app/`
- [ ] `app.json` tiene `"googleServicesFile": "./google-services.json"`
- [ ] Build limpio y recompilada la app
- [ ] App desinstalada antes de reinstalar
- [ ] Logs muestran token de push registrado
- [ ] Token aparece en tabla `push_tokens` de Supabase

Si todos los items están marcados, ¡la configuración está completa! 🎉
