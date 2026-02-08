***REMOVED*** Firebase Configuration

***REMOVED******REMOVED*** ⚠️ ARCHIVO REQUERIDO: google-services.json

Este directorio **DEBE** contener el archivo `google-services.json` descargado desde Firebase Console.

***REMOVED******REMOVED******REMOVED*** Ubicación del Archivo

```
android/
  └── app/
      ├── google-services.json  ← COLOCA EL ARCHIVO AQUÍ
      ├── build.gradle
      └── src/
```

***REMOVED******REMOVED******REMOVED*** Cómo Obtener el Archivo

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto (o crea uno nuevo)
3. Agrega una app Android con package name: `com.retico.retico_app`
4. Descarga `google-services.json`
5. **Copia el archivo a ESTA carpeta** (`android/app/`)
6. **También copia a la raíz del proyecto** (`./google-services.json`)

***REMOVED******REMOVED******REMOVED*** Sin Este Archivo

Si falta este archivo, verás el error:
```
Default FirebaseApp is not initialized in this process com.retico.retico_app
```

***REMOVED******REMOVED******REMOVED*** Más Información

Lee la guía completa: [docs/FIREBASE_SETUP_GUIDE.md](../../docs/FIREBASE_SETUP_GUIDE.md)
