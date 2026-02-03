***REMOVED*** Sistema de Anuncios ReTico

Sistema completo de publicidad para jugadores (PLAYER) con AdMob.

***REMOVED******REMOVED*** 🎯 Características

- ✅ **Banner sticky bottom** en player-tabs
- ✅ **Interstitial** con cooldown (180s) y contador de acciones (3 acciones)
- ✅ **Lógica de negocio** basada en DB (plan_limites.pll_muestra_publicidad)
- ✅ **Solo PLAYER** - ADMIN nunca ve anuncios
- ✅ **Test IDs** automáticos en desarrollo
- ✅ **Blacklist** de rutas (paywall, etc.)

---

***REMOVED******REMOVED*** 📦 Instalación

```bash
npm install react-native-google-mobile-ads
```

***REMOVED******REMOVED******REMOVED*** Configurar AdMob App ID

**android/app/src/main/AndroidManifest.xml:**
```xml
<application>
  <meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"/>
</application>
```

**ios/YourApp/Info.plist:**
```xml
<key>GADApplicationIdentifier</key>
<string>ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX</string>
```

***REMOVED******REMOVED******REMOVED*** Variables de Entorno

Copiar `.env.ads.example` a `.env` y configurar IDs de producción:

```bash
EXPO_PUBLIC_ADMOB_BANNER_ID=ca-app-pub-...
EXPO_PUBLIC_ADMOB_BANNER_ID_IOS=ca-app-pub-...
EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID=ca-app-pub-...
EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_IOS=ca-app-pub-...
```

---

***REMOVED******REMOVED*** 🏗️ Arquitectura

```
src/features/ads/
├── adIds.ts              ***REMOVED*** IDs de anuncios (test/prod)
├── ads.types.ts          ***REMOVED*** Tipos TypeScript
├── ads.supabase.ts       ***REMOVED*** Lógica DB: canShowAds
├── AdsProvider.tsx       ***REMOVED*** Contexto global + Interstitial
├── useAds.ts             ***REMOVED*** Hook
├── StickyBanner.tsx      ***REMOVED*** Banner sticky
└── index.ts              ***REMOVED*** Barrel export
```

---

***REMOVED******REMOVED*** 🔧 Integración

***REMOVED******REMOVED******REMOVED*** 1. Ya integrado en player-tabs

`app/(app)/(player-tabs)/_layout.tsx` ya incluye:
- `<AdsProvider>` envolviendo todo
- `<StickyBanner />` fijo abajo
- `paddingBottom` para evitar tapar contenido

***REMOVED******REMOVED******REMOVED*** 2. Uso en pantallas

```tsx
import { useAds } from '@/features/ads';

function ReservationScreen() {
  const ads = useAds();

  const handleConfirm = async () => {
    await confirmReservation();
    
    // Registrar acción
    ads.registerAction('reservation_confirmed');
    
    // Intentar mostrar interstitial
    await ads.tryShowInterstitial('reservation_confirmed');
    
    router.push('/success');
  };
}
```

Ver más ejemplos en `USAGE_EXAMPLES.tsx`.

---

***REMOVED******REMOVED*** 🎮 Configuración

```tsx
<AdsProvider
  config={{
    actionsThreshold: 5,        // Mostrar interstitial cada 5 acciones
    cooldownMs: 240000,         // 4 minutos de cooldown
    blacklistRoutes: ['/paywall', '/payment']
  }}
>
  {children}
</AdsProvider>
```

---

***REMOVED******REMOVED*** 🔐 Lógica de Negocio

***REMOVED******REMOVED******REMOVED*** Condición para mostrar anuncios:

```typescript
canShowAds = true SI:
  1. usuario.usr_rol = PLAYER (no ADMIN)
  2. Sin suscripción activa (free tier)
     O
     suscripción.scp_estado IN ('ACTIVA', 'PRUEBA', 'EN_GRACIA')
     Y plan_limites.pll_muestra_publicidad = 'SI'
```

***REMOVED******REMOVED******REMOVED*** Flujo en DB:

```
auth.uid()
  → usuarios.usr_auth_uid
  → suscripciones.scp_usuario (ACTIVA/PRUEBA/EN_GRACIA)
  → plan_limites.pll_plan
  → plan_limites.pll_muestra_publicidad ('SI' / 'NO')
```

---

***REMOVED******REMOVED*** 🚦 Interstitial - Reglas

Se muestra **solo si**:

1. ✅ `canShowAds = true`
2. ✅ Contador de acciones >= `actionsThreshold` (default: 3)
3. ✅ Cooldown cumplido (180s desde último shown)
4. ✅ Ruta NO en blacklist
5. ✅ Interstitial cargado y listo

Si alguna falla, **no se muestra** y retorna `false`.

---

***REMOVED******REMOVED*** 📱 API

***REMOVED******REMOVED******REMOVED*** `useAds()`

```typescript
const {
  canShowAds,              // boolean - Si puede ver ads
  role,                    // string - Rol del usuario
  isLoading,               // boolean - Cargando permisos
  config,                  // AdsConfig
  registerAction,          // (actionName: string) => void
  tryShowInterstitial,     // (reason?: string) => Promise<boolean>
  refresh,                 // () => Promise<void> - Refrescar permisos
} = useAds();
```

***REMOVED******REMOVED******REMOVED*** Métodos

***REMOVED******REMOVED******REMOVED******REMOVED*** `registerAction(actionName: string)`
Incrementa contador de acciones.

```typescript
ads.registerAction('message_sent');
```

***REMOVED******REMOVED******REMOVED******REMOVED*** `tryShowInterstitial(reason?: string)`
Intenta mostrar interstitial si se cumplen condiciones.

```typescript
const shown = await ads.tryShowInterstitial('reservation_confirmed');
console.log('Interstitial shown:', shown);
```

***REMOVED******REMOVED******REMOVED******REMOVED*** `refresh()`
Refrescar permisos desde DB.

```typescript
await ads.refresh();
```

---

***REMOVED******REMOVED*** 🧪 Testing

***REMOVED******REMOVED******REMOVED*** En desarrollo (__DEV__)
Se usan automáticamente **Test IDs** de Google AdMob.
No es necesario configurar nada.

***REMOVED******REMOVED******REMOVED*** En producción
Asegurar que las variables de entorno estén configuradas correctamente.

---

***REMOVED******REMOVED*** ⚠️ Importante

1. **ADMIN nunca ve anuncios** - La lógica lo verifica por rol
2. **Paywall blacklist** - Nunca mostrar interstitial en `/paywall`
3. **Graceful fallbacks** - Si falla DB, `canShowAds = false` (seguro)
4. **No crashea** - Todos los errores se loggean, no rompen la app
5. **Row Level Security** - Si el query falla por RLS, no muestra ads

---

***REMOVED******REMOVED*** 🐛 Troubleshooting

***REMOVED******REMOVED******REMOVED*** No se muestran anuncios

1. Verificar `canShowAds`:
   ```typescript
   const { canShowAds, role } = useAds();
   console.log({ canShowAds, role });
   ```

2. Verificar plan en DB:
   ```sql
   SELECT 
     u.usr_id, 
     u.usr_rol,
     s.scp_estado,
     pl.pll_muestra_publicidad
   FROM usuarios u
   LEFT JOIN suscripciones s ON s.scp_usuario = u.usr_id
   LEFT JOIN plan_limites pl ON pl.pll_plan = s.scp_plan
   WHERE u.usr_auth_uid = '<auth_uid>';
   ```

3. Verificar IDs en `.env`

***REMOVED******REMOVED******REMOVED*** Interstitial no se muestra

Ver logs en consola:
- `[AdsProvider] Cooldown active`
- `[AdsProvider] Action threshold not met`
- `[AdsProvider] Interstitial not loaded`

---

***REMOVED******REMOVED*** 📊 Métricas Sugeridas

Trackear con analytics:

- `ads_banner_impression`
- `ads_interstitial_shown`
- `ads_action_registered` + `actionName`
- `ads_cooldown_blocked`
- `ads_threshold_blocked`

---

***REMOVED******REMOVED*** 🎨 Personalización

***REMOVED******REMOVED******REMOVED*** Cambiar altura del banner

```typescript
// src/features/ads/StickyBanner.tsx
export const BANNER_HEIGHT = 60; // Cambiar altura
```

***REMOVED******REMOVED******REMOVED*** Agregar más rutas a blacklist

```tsx
<AdsProvider
  config={{
    blacklistRoutes: ['/paywall', '/payment', '/checkout']
  }}
>
```

---

***REMOVED******REMOVED*** ✅ Checklist de Integración

- [x] Instalar `react-native-google-mobile-ads`
- [x] Configurar AdMob App ID en manifiestos
- [x] Configurar variables de entorno
- [x] `AdsProvider` en player-tabs layout
- [x] `StickyBanner` renderizado
- [x] RLS configurado en Supabase (si aplica)
- [ ] Verificar plan_limites poblado en DB
- [ ] Testing en dispositivo físico
- [ ] IDs de producción en env
- [ ] Build y deploy

---

**Sistema listo para usar. Solo falta configurar IDs de producción y verificar datos en DB.**
