***REMOVED*** Módulo de Autenticación

Módulo completo de autenticación adaptado a los estándares de ReTico.

***REMOVED******REMOVED*** 📁 Estructura

```
src/features/auth/
├── components/           ***REMOVED*** Componentes específicos de auth
│   ├── AuthCard.tsx
│   ├── AuthHeader.tsx
│   ├── AuthFooter.tsx
│   ├── TextLink.tsx
│   └── index.ts
│
└── screens/             ***REMOVED*** Pantallas de autenticación
    ├── LoginScreen.tsx
    ├── ForgotPasswordScreen.tsx
    └── index.ts
```

***REMOVED******REMOVED*** 🎨 Componentes UI Reutilizables

Los siguientes componentes están en `src/components/ui/` y son reutilizables:

- **Input**: Campo de entrada con label, icono y manejo de errores
- **Button**: Botón con variantes (primary, outline, ghost)
- **GradientButton**: Botón con gradiente del sistema de diseño
- **SegmentedTabs**: Tabs segmentados para alternancia

***REMOVED******REMOVED*** 🚀 Pantallas

***REMOVED******REMOVED******REMOVED*** LoginScreen
- Login y registro en una sola pantalla
- Tabs segmentados para alternar
- Validación de campos
- Botones temporales para desarrollo (player/admin)

***REMOVED******REMOVED******REMOVED*** ForgotPasswordScreen
- Recuperación de contraseña
- Estado de éxito con confirmación visual
- Opción de reenvío

***REMOVED******REMOVED*** 📋 Rutas

Las rutas están en `app/(auth)/`:
- `/login` - Login y registro
- `/recover` - Recuperar contraseña
- `/register` - (redirige a login con tab activo)

***REMOVED******REMOVED*** ✅ Estándares Aplicados

- ✅ Arquitectura feature-first
- ✅ TypeScript estricto
- ✅ Sin NativeWind, solo StyleSheet
- ✅ Design System completo (colors, spacing, typography, shadows)
- ✅ Componentes reutilizables
- ✅ Expo Router
- ✅ 0 errores de compilación

***REMOVED******REMOVED*** 🎯 TODO

- [ ] Conectar con Supabase Auth
- [ ] Implementar validación de formularios
- [ ] Agregar manejo de errores del backend
- [ ] Persistir sesión con AsyncStorage
- [ ] Implementar refresh token
- [ ] Agregar biometría (opcional)

***REMOVED******REMOVED*** 💡 Uso

```typescript
// Navegar al login
router.push('/(auth)/login');

// Navegar a recuperación
router.push('/(auth)/recover');

// Usar componentes
import { Input, GradientButton } from '@/components/ui';
import { AuthCard, AuthHeader } from '@/features/auth/components';
```
