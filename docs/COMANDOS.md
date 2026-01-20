***REMOVED*** 🛠️ Comandos Útiles - ReTico

**Referencia rápida de comandos para desarrollo**

---

***REMOVED******REMOVED*** 📦 NPM / Yarn

***REMOVED******REMOVED******REMOVED*** Instalación
```bash
npm install                    ***REMOVED*** Instalar dependencias
npm install zustand           ***REMOVED*** Instalar Zustand
npm install @tanstack/react-query  ***REMOVED*** Instalar React Query
```

***REMOVED******REMOVED******REMOVED*** Desarrollo
```bash
npm start                     ***REMOVED*** Iniciar Expo
npm run android              ***REMOVED*** Android
npm run ios                  ***REMOVED*** iOS
npm run web                  ***REMOVED*** Web
```

***REMOVED******REMOVED******REMOVED*** Linting y Formato
```bash
npm run lint                 ***REMOVED*** Ejecutar ESLint
npx prettier --write "src/**/*.{ts,tsx}"  ***REMOVED*** Formatear código
```

---

***REMOVED******REMOVED*** 🏃 Expo

***REMOVED******REMOVED******REMOVED*** Desarrollo
```bash
expo start                   ***REMOVED*** Iniciar servidor
expo start --clear           ***REMOVED*** Limpiar cache
expo start --tunnel          ***REMOVED*** Túnel (para acceso remoto)
```

***REMOVED******REMOVED******REMOVED*** Build
```bash
eas build --platform android  ***REMOVED*** Build Android
eas build --platform ios      ***REMOVED*** Build iOS
eas build --platform all      ***REMOVED*** Build ambos
```

***REMOVED******REMOVED******REMOVED*** Actualizaciones OTA
```bash
eas update                   ***REMOVED*** Actualización over-the-air
```

---

***REMOVED******REMOVED*** 🗄️ Supabase CLI

***REMOVED******REMOVED******REMOVED*** Setup Local
```bash
supabase init                ***REMOVED*** Inicializar proyecto
supabase start               ***REMOVED*** Iniciar Supabase local
supabase stop                ***REMOVED*** Detener Supabase local
```

***REMOVED******REMOVED******REMOVED*** Migraciones
```bash
supabase migration new create_courts  ***REMOVED*** Nueva migración
supabase db reset                      ***REMOVED*** Reset DB local
supabase db push                       ***REMOVED*** Push a producción
```

***REMOVED******REMOVED******REMOVED*** Types
```bash
supabase gen types typescript --project-id "tu-proyecto" > src/types/supabase.ts
```

---

***REMOVED******REMOVED*** 🧹 Limpieza

***REMOVED******REMOVED******REMOVED*** Cache
```bash
***REMOVED*** Limpiar cache de Expo
expo start --clear

***REMOVED*** Limpiar node_modules
rm -rf node_modules
npm install

***REMOVED*** Limpiar Metro bundler
npx react-native start --reset-cache
```

***REMOVED******REMOVED******REMOVED*** Build Folders
```bash
rm -rf .expo
rm -rf dist
rm -rf build
```

---

***REMOVED******REMOVED*** 📱 Dispositivos

***REMOVED******REMOVED******REMOVED*** Android
```bash
***REMOVED*** Ver dispositivos conectados
adb devices

***REMOVED*** Instalar APK
adb install app.apk

***REMOVED*** Ver logs
adb logcat

***REMOVED*** Reverse port (para localhost)
adb reverse tcp:8081 tcp:8081
```

***REMOVED******REMOVED******REMOVED*** iOS
```bash
***REMOVED*** Ver simuladores
xcrun simctl list devices

***REMOVED*** Abrir simulador
open -a Simulator

***REMOVED*** Instalar en simulador
xcrun simctl install booted path/to/app.app
```

---

***REMOVED******REMOVED*** 🔍 Debugging

***REMOVED******REMOVED******REMOVED*** React Native Debugger
```bash
***REMOVED*** Abrir menú dev
***REMOVED*** Android: Cmd + M (Mac) / Ctrl + M (Windows)
***REMOVED*** iOS: Cmd + D

***REMOVED*** Reload
***REMOVED*** Android: R + R
***REMOVED*** iOS: Cmd + R
```

***REMOVED******REMOVED******REMOVED*** Logs
```bash
***REMOVED*** Ver logs de Expo
npx react-native log-android
npx react-native log-ios

***REMOVED*** Filtrar logs
adb logcat | grep "ReactNative"
```

---

***REMOVED******REMOVED*** 🧪 Testing

***REMOVED******REMOVED******REMOVED*** Unit Tests
```bash
npm test                     ***REMOVED*** Ejecutar tests
npm test -- --watch         ***REMOVED*** Modo watch
npm test -- --coverage      ***REMOVED*** Con coverage
```

***REMOVED******REMOVED******REMOVED*** E2E Tests (Detox)
```bash
detox build                 ***REMOVED*** Build para tests
detox test                  ***REMOVED*** Ejecutar tests E2E
```

---

***REMOVED******REMOVED*** 🔐 Environment Variables

***REMOVED******REMOVED******REMOVED*** Cargar variables
```bash
***REMOVED*** .env
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=xxx

***REMOVED*** Recargar después de cambios
expo start --clear
```

---

***REMOVED******REMOVED*** 📊 Bundle Analysis

```bash
***REMOVED*** Analizar tamaño del bundle
npx react-native bundle \
  --platform android \
  --dev false \
  --entry-file index.js \
  --bundle-output android.bundle

***REMOVED*** Ver tamaño
ls -lh android.bundle
```

---

***REMOVED******REMOVED*** 🚀 Deployment

***REMOVED******REMOVED******REMOVED*** EAS (Expo Application Services)

```bash
***REMOVED*** Login
eas login

***REMOVED*** Configurar proyecto
eas build:configure

***REMOVED*** Build producción
eas build --platform all --profile production

***REMOVED*** Submit a stores
eas submit --platform android
eas submit --platform ios
```

***REMOVED******REMOVED******REMOVED*** App Stores

```bash
***REMOVED*** Google Play
fastlane android deploy

***REMOVED*** App Store
fastlane ios release
```

---

***REMOVED******REMOVED*** 🔄 Git

***REMOVED******REMOVED******REMOVED*** Workflow
```bash
git checkout -b feature/nueva-feature
git add .
git commit -m "feat: descripción"
git push origin feature/nueva-feature
```

***REMOVED******REMOVED******REMOVED*** Conventional Commits
```
feat: nueva funcionalidad
fix: corrección de bug
docs: cambios en documentación
style: formato, espacios
refactor: refactorización
test: agregar tests
chore: tareas de mantenimiento
```

---

***REMOVED******REMOVED*** 📦 Dependencias

***REMOVED******REMOVED******REMOVED*** Actualizar
```bash
npm outdated                ***REMOVED*** Ver dependencias desactualizadas
npm update                  ***REMOVED*** Actualizar menores
npx npm-check-updates -u    ***REMOVED*** Actualizar mayores (cuidado!)
npm install
```

***REMOVED******REMOVED******REMOVED*** Audit
```bash
npm audit                   ***REMOVED*** Ver vulnerabilidades
npm audit fix               ***REMOVED*** Corregir automáticamente
```

---

***REMOVED******REMOVED*** 🗄️ Base de Datos

***REMOVED******REMOVED******REMOVED*** Supabase Studio Local
```
http://localhost:54323
```

***REMOVED******REMOVED******REMOVED*** SQL Queries
```bash
***REMOVED*** Ejecutar query
supabase db query "SELECT * FROM usuarios LIMIT 10"

***REMOVED*** Ejecutar archivo SQL
supabase db execute -f migrations/001_initial.sql
```

---

***REMOVED******REMOVED*** 📸 Screenshots

```bash
***REMOVED*** Android
adb shell screencap -p /sdcard/screenshot.png
adb pull /sdcard/screenshot.png

***REMOVED*** iOS (Simulator)
xcrun simctl io booted screenshot screenshot.png
```

---

***REMOVED******REMOVED*** 🔥 Troubleshooting Común

***REMOVED******REMOVED******REMOVED*** "Metro bundler not running"
```bash
npx react-native start --reset-cache
```

***REMOVED******REMOVED******REMOVED*** "Port already in use"
```bash
***REMOVED*** Mac/Linux
lsof -ti:8081 | xargs kill -9

***REMOVED*** Windows
netstat -ano | findstr :8081
taskkill /PID [PID] /F
```

***REMOVED******REMOVED******REMOVED*** "Module not found"
```bash
rm -rf node_modules
rm package-lock.json
npm install
expo start --clear
```

***REMOVED******REMOVED******REMOVED*** "Android build failed"
```bash
cd android
./gradlew clean
cd ..
```

---

***REMOVED******REMOVED*** 📚 Recursos

- [Expo Docs](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [Supabase Docs](https://supabase.com/docs)
- [React Query Docs](https://tanstack.com/query)
- [Zustand Docs](https://zustand-demo.pmnd.rs)

---

**ReTico Team**
