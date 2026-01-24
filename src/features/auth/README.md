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
├── services/            ***REMOVED*** Servicios de autenticación
│   ├── auth.service.ts  ***REMOVED*** Funciones de registro, login, etc.
│   └── index.ts
│
├── examples/            ***REMOVED*** Ejemplos de uso
│   └── auth.usage.example.ts
│
└── screens/             ***REMOVED*** Pantallas de autenticación
    ├── LoginScreen.tsx
    ├── ForgotPasswordScreen.tsx
    └── index.ts
```

***REMOVED******REMOVED*** 🔐 Servicios de Autenticación

***REMOVED******REMOVED******REMOVED*** Características

- ✅ **Registro solo LOCAL**: El registro está limitado a usuarios con `authProvider: LOCAL`
- 🔐 **Encriptación de contraseñas**: Utiliza bcrypt con 10 rounds de sal
- 🔒 **Validación de provider**: Al intentar login, valida que el usuario sea LOCAL
- 🚫 **Protección contra login incorrecto**: Si el usuario usa otro proveedor (GOOGLE, etc.), muestra un mensaje indicando el método correcto
- 🔑 **Login con Google**: Soporte completo para OAuth con Google

***REMOVED******REMOVED******REMOVED*** Funciones Disponibles

```typescript
import {
  registerUser,
  loginUser,
  loginWithGoogle,
  logout,
  getCurrentUser,
  hasActiveSession,
  AuthError,
} from "@/features/auth/services";
```

***REMOVED******REMOVED******REMOVED******REMOVED*** `registerUser(data: RegisterData)`

Registra un nuevo usuario LOCAL con contraseña encriptada.

```typescript
const result = await registerUser({
  firstName: "Juan",
  lastName: "Pérez",
  email: "juan@example.com",
  password: "securepass123",
  roleId: 1,
});
```

***REMOVED******REMOVED******REMOVED******REMOVED*** `loginUser(data: LoginData)`

Inicia sesión validando que el usuario sea LOCAL.

```typescript
try {
  const result = await loginUser({
    email: "juan@example.com",
    password: "securepass123",
  });
} catch (error) {
  if (error instanceof AuthError) {
    if (error.code === "INVALID_AUTH_PROVIDER") {
      // Mostrar botón del proveedor correcto
      alert(error.message);
    }
  }
}
```

***REMOVED******REMOVED******REMOVED******REMOVED*** Errores Comunes

- `EMAIL_ALREADY_EXISTS`: El correo ya está registrado
- `INVALID_PASSWORD`: La contraseña debe tener al menos 6 caracteres
- `INVALID_AUTH_PROVIDER`: ⚠️ Usuario debe usar otro proveedor
- `INVALID_CREDENTIALS`: Email o contraseña incorrectos
- `ACCOUNT_DISABLED`: La cuenta está desactivada

Ver [ejemplos de uso](./examples/auth.usage.example.ts) para más detalles.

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
router.push("/(auth)/login");

// Navegar a recuperación
router.push("/(auth)/recover");

// Usar componentes
import { Input, GradientButton } from "@/components/ui";
import { AuthCard, AuthHeader } from "@/features/auth/components";
```
