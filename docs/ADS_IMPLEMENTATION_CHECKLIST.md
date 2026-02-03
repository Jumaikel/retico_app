***REMOVED*** ✅ Checklist de Implementación - Sistema de Anuncios

***REMOVED******REMOVED*** 📋 Pre-requisitos

- [ ] Cuenta de AdMob creada y app registrada
- [ ] IDs de producción obtenidos (Banner + Interstitial para iOS/Android)
- [ ] Plan con `pll_muestra_publicidad` configurado en DB

---

***REMOVED******REMOVED*** 🔧 Instalación y Configuración

***REMOVED******REMOVED******REMOVED*** 1. Instalar dependencia

```bash
npm install react-native-google-mobile-ads
```

***REMOVED******REMOVED******REMOVED*** 2. Configurar AdMob App ID

**Android** - `android/app/src/main/AndroidManifest.xml`:
```xml
<application>
  <meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"/>
</application>
```

**iOS** - `ios/ReTico/Info.plist`:
```xml
<key>GADApplicationIdentifier</key>
<string>ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX</string>
```

***REMOVED******REMOVED******REMOVED*** 3. Variables de entorno

Agregar a `.env`:
```bash
EXPO_PUBLIC_ADMOB_BANNER_ID=ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX
EXPO_PUBLIC_ADMOB_BANNER_ID_IOS=ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX
EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID=ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX
EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_IOS=ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX
```

---

***REMOVED******REMOVED*** 🗄️ Base de Datos

***REMOVED******REMOVED******REMOVED*** 1. Verificar tablas

Asegurar que existan:
- `usuarios` (con `usr_auth_uid`, `usr_rol`)
- `tipos_usuario` (con `tpu_nombre`)
- `suscripciones` (con `scp_estado`, `scp_plan`, `scp_usuario`)
- `planes` (con `pln_id`)
- `plan_limites` (con `pll_muestra_publicidad`, `pll_plan`)

***REMOVED******REMOVED******REMOVED*** 2. Poblar plan_limites

```sql
-- Ejemplo: Plan gratuito (MUESTRA anuncios)
INSERT INTO plan_limites (pll_plan, pll_muestra_publicidad, pll_max_equipos, pll_max_canchas)
VALUES (1, 'SI', 0, 1);

-- Ejemplo: Plan premium (NO muestra anuncios)
INSERT INTO plan_limites (pll_plan, pll_muestra_publicidad, pll_max_equipos, pll_max_canchas)
VALUES (2, 'NO', 10, 5);
```

***REMOVED******REMOVED******REMOVED*** 3. Configurar RLS (opcional)

Ejecutar políticas desde `docs/ADS_RLS_POLICIES.sql` si es necesario.

---

***REMOVED******REMOVED*** 🧪 Testing

***REMOVED******REMOVED******REMOVED*** 1. Verificar en desarrollo

```bash
npm start
npx expo run:android  ***REMOVED*** o run:ios
```

**Debe usar Test IDs automáticamente en __DEV__**

***REMOVED******REMOVED******REMOVED*** 2. Debug en consola

Agregar temporalmente en una pantalla:

```tsx
import { debugAds } from '@/features/ads';

useEffect(() => {
  debugAds();
}, []);
```

Revisar logs en consola.

***REMOVED******REMOVED******REMOVED*** 3. Verificar casos:

- [ ] Usuario PLAYER sin suscripción → Ve anuncios
- [ ] Usuario PLAYER con plan free (pll_muestra_publicidad='SI') → Ve anuncios
- [ ] Usuario PLAYER con plan premium (pll_muestra_publicidad='NO') → NO ve anuncios
- [ ] Usuario ADMIN → NO ve anuncios
- [ ] Banner sticky visible en player-tabs
- [ ] Interstitial se muestra cada 3 acciones
- [ ] Cooldown de 180s funciona

---

***REMOVED******REMOVED*** 🚀 Integración en Flujos

***REMOVED******REMOVED******REMOVED*** Ejemplo: Reservas

En `app/(app)/(player-tabs)/reservations.tsx` o similar:

```tsx
import { useAds } from '@/features/ads';

function ConfirmReservationButton() {
  const ads = useAds();

  const handleConfirm = async () => {
    await createReservation();
    
    ads.registerAction('reservation_confirmed');
    await ads.tryShowInterstitial('reservation_confirmed');
    
    router.push('/success');
  };

  return <Button onPress={handleConfirm}>Confirmar</Button>;
}
```

***REMOVED******REMOVED******REMOVED*** Otros flujos sugeridos:

- [ ] Confirmar reserva
- [ ] Enviar mensaje
- [ ] Postularse a reto
- [ ] Crear equipo
- [ ] Calificar cancha

---

***REMOVED******REMOVED*** 📦 Build y Deploy

***REMOVED******REMOVED******REMOVED*** 1. Build con Expo

```bash
***REMOVED*** Android
eas build --platform android --profile production

***REMOVED*** iOS
eas build --platform ios --profile production
```

***REMOVED******REMOVED******REMOVED*** 2. Verificar en producción

- [ ] IDs reales de AdMob se usan (no Test IDs)
- [ ] Anuncios se muestran correctamente
- [ ] No hay crashes
- [ ] Logs en producción mínimos

---

***REMOVED******REMOVED*** 🐛 Troubleshooting

***REMOVED******REMOVED******REMOVED*** No se muestran anuncios

1. Verificar en consola:
   ```tsx
   const { canShowAds, role, isLoading } = useAds();
   console.log({ canShowAds, role, isLoading });
   ```

2. Ejecutar debug helper:
   ```tsx
   import { debugAds } from '@/features/ads';
   await debugAds();
   ```

3. Verificar query manual en DB:
   ```sql
   SELECT 
     u.usr_id,
     u.usr_rol,
     tu.tpu_nombre as rol_nombre,
     s.scp_estado,
     pl.pll_muestra_publicidad
   FROM usuarios u
   JOIN tipos_usuario tu ON tu.tpu_id = u.usr_rol
   LEFT JOIN suscripciones s ON s.scp_usuario = u.usr_id
   LEFT JOIN plan_limites pl ON pl.pll_plan = s.scp_plan
   WHERE u.usr_auth_uid = '<TU_AUTH_UID>';
   ```

***REMOVED******REMOVED******REMOVED*** Interstitial no se muestra

Ver logs:
- `[AdsProvider] Cooldown active`
- `[AdsProvider] Action threshold not met: X/3`
- `[AdsProvider] Interstitial not loaded`

Solución:
- Esperar cooldown (180s)
- Registrar más acciones
- Verificar que se haya cargado el ad

***REMOVED******REMOVED******REMOVED*** Error de RLS

Si aparece error de permisos en Supabase:
- Aplicar políticas desde `docs/ADS_RLS_POLICIES.sql`
- O ajustar función `getUserAdsPermissions()` para usar RPC/función serverless

---

***REMOVED******REMOVED*** 📊 Métricas (opcional)

Implementar tracking con analytics:

```tsx
const handleInterstitialShown = () => {
  Analytics.logEvent('ads_interstitial_shown', {
    reason: 'reservation_confirmed',
    timestamp: Date.now(),
  });
};
```

Eventos sugeridos:
- `ads_banner_impression`
- `ads_interstitial_shown`
- `ads_interstitial_failed`
- `ads_action_registered`

---

***REMOVED******REMOVED*** ✅ Checklist Final

- [ ] Librería instalada
- [ ] AdMob App ID configurado en manifiestos
- [ ] Variables de entorno configuradas
- [ ] `plan_limites` poblado en DB
- [ ] RLS configurado (si aplica)
- [ ] Testing en desarrollo con Test IDs
- [ ] Banner visible en player-tabs
- [ ] Interstitial funciona con cooldown
- [ ] ADMIN no ve anuncios
- [ ] Free tier ve anuncios
- [ ] Premium no ve anuncios
- [ ] Build de producción exitoso
- [ ] IDs reales funcionan en producción
- [ ] Sin crashes en producción

---

**Sistema completo implementado. Solo falta configurar IDs reales y probar en dispositivos.**
