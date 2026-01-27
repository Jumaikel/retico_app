***REMOVED*** Flujo de Recuperación de Contraseña

***REMOVED******REMOVED*** Descripción General

Sistema completo de recuperación de contraseña que permite a los usuarios restablecer su contraseña mediante un enlace de recuperación enviado por correo electrónico.

***REMOVED******REMOVED*** Flujo de Usuario

***REMOVED******REMOVED******REMOVED*** 1. Solicitud de Recuperación
**Pantalla:** [ForgotPasswordScreen.tsx](../src/features/auth/screens/ForgotPasswordScreen.tsx)

1. Usuario ingresa su correo electrónico en `/(auth)/recover`
2. Se valida que el correo sea válido
3. Se llama a `sendPasswordResetEmail(email)`
4. Supabase envía un correo con un enlace de recuperación
5. Se muestra mensaje de éxito al usuario

***REMOVED******REMOVED******REMOVED*** 2. Recepción del Correo

El usuario recibe un correo con un enlace del formato:
```
retico://auth/reset-password***REMOVED***access_token=xxx&refresh_token=yyy&type=recovery
```

***REMOVED******REMOVED******REMOVED*** 3. Deep Link y Establecimiento de Sesión
**Hook:** [usePasswordRecovery.ts](../src/features/auth/hooks/usePasswordRecovery.ts)

Cuando el usuario hace clic en el enlace:

1. La app se abre y detecta el deep link
2. `usePasswordRecovery` hook procesa el URL automáticamente:
   - Verifica que sea un link de tipo "recovery"
   - Extrae `access_token` y `refresh_token` del hash
   - Establece la sesión en Supabase con `setSession()`
   - Redirige a `/auth/reset-password`

***REMOVED******REMOVED******REMOVED*** 4. Creación de Nueva Contraseña
**Pantalla:** [reset-password.tsx](../app/auth/reset-password.tsx)

1. La pantalla verifica que exista una sesión válida
2. Usuario ingresa nueva contraseña y confirmación
3. Se validan los requisitos:
   - Mínimo 6 caracteres
   - Ambos campos completos
   - Contraseñas coinciden
4. Se llama a `resetPassword(password)`
5. Se actualiza en Supabase Auth y en tabla de usuarios
6. Se muestra mensaje de éxito
7. Usuario puede ir al login

***REMOVED******REMOVED*** Componentes del Sistema

***REMOVED******REMOVED******REMOVED*** 1. Utilidades de URL
**Archivo:** [urlHelpers.ts](../src/utils/urlHelpers.ts)

```typescript
// Parsea parámetros del hash de un URL
parseHashParams(url: string): Record<string, string>

// Verifica si es un URL de recuperación
isPasswordRecoveryUrl(url: string): boolean

// Extrae tokens de autenticación
extractAuthTokens(url: string): { access_token, refresh_token } | null
```

***REMOVED******REMOVED******REMOVED*** 2. Hook de Recuperación
**Archivo:** [usePasswordRecovery.ts](../src/features/auth/hooks/usePasswordRecovery.ts)

Maneja automáticamente:
- Escucha de deep links (app cerrada y abierta)
- Procesamiento de URLs de recuperación
- Establecimiento de sesión en Supabase
- Navegación automática a reset-password
- Manejo de errores

Estados retornados:
```typescript
{
  isProcessing: boolean;    // Procesando link de recuperación
  isRecoveryMode: boolean;  // Modo de recuperación activo
  error: string | null;     // Error si ocurre
}
```

***REMOVED******REMOVED******REMOVED*** 3. Servicios de Autenticación
**Archivo:** [auth.service.ts](../src/features/auth/services/auth.service.ts)

***REMOVED******REMOVED******REMOVED******REMOVED*** `sendPasswordResetEmail(email: string)`
- Verifica que el email exista (sin revelar si existe por seguridad)
- Llama a Supabase para enviar correo de recuperación
- Correo incluye link a `retico://auth/reset-password`

***REMOVED******REMOVED******REMOVED******REMOVED*** `resetPassword(password: string)`
- Obtiene usuario autenticado actual
- Actualiza contraseña en Supabase Auth
- Hashea y actualiza contraseña en tabla de usuarios
- Maneja errores apropiadamente

***REMOVED******REMOVED******REMOVED*** 4. Layout Principal
**Archivo:** [_layout.tsx](../app/_layout.tsx)

Integra el hook `usePasswordRecovery` para:
- Detectar y procesar links de recuperación automáticamente
- Mostrar loading mientras procesa
- Mostrar errores si fallan
- Permitir navegación normal

***REMOVED******REMOVED*** Configuración de Supabase

***REMOVED******REMOVED******REMOVED*** Redirect URL
En `auth.repository.impl.ts`:
```typescript
await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: "retico://auth/reset-password"
});
```

***REMOVED******REMOVED******REMOVED*** Configuración en Dashboard de Supabase
1. Authentication > URL Configuration
2. Agregar `retico://auth/reset-password` a "Redirect URLs"

***REMOVED******REMOVED*** Seguridad

***REMOVED******REMOVED******REMOVED*** Tokens
- Los tokens se envían en el hash del URL (no en query params)
- Son de un solo uso y tienen expiración
- La sesión se establece automáticamente en Supabase

***REMOVED******REMOVED******REMOVED*** Validaciones
- El email no revela si existe en el sistema
- Se verifica sesión válida antes de permitir reset
- Contraseña hasheada con SHA-256 en tabla de usuarios
- Contraseña gestionada por Supabase Auth

***REMOVED******REMOVED******REMOVED*** Manejo de Errores
- Link expirado: Mensaje claro y botón para solicitar nuevo link
- Sin sesión válida: No se permite cambiar contraseña
- Error en proceso: Mensaje descriptivo al usuario

***REMOVED******REMOVED*** Flujo Técnico Completo

```mermaid
sequenceDiagram
    participant U as Usuario
    participant App as App
    participant Hook as usePasswordRecovery
    participant Supabase as Supabase Auth
    participant DB as Base de Datos
    
    U->>App: Ingresa email en ForgotPassword
    App->>Supabase: sendPasswordResetEmail(email)
    Supabase->>U: Envía correo con link
    
    U->>App: Click en link de correo
    App->>Hook: Deep link detectado
    Hook->>Hook: Extrae tokens del URL
    Hook->>Supabase: setSession(tokens)
    Supabase-->>Hook: Sesión establecida
    Hook->>App: Navega a reset-password
    
    U->>App: Ingresa nueva contraseña
    App->>Supabase: updatePassword(password)
    Supabase-->>App: Contraseña actualizada
    App->>DB: Actualiza hash en tabla users
    DB-->>App: Confirmación
    App->>U: Muestra éxito
```

***REMOVED******REMOVED*** Testing Manual

***REMOVED******REMOVED******REMOVED*** 1. Solicitar Recuperación
1. Ir a `/(auth)/login`
2. Tap en "¿Olvidaste tu contraseña?"
3. Ingresar email registrado
4. Verificar que se muestre mensaje de éxito

***REMOVED******REMOVED******REMOVED*** 2. Verificar Correo
1. Revisar bandeja de entrada
2. Verificar que llegó correo de Supabase
3. Click en el enlace de recuperación

***REMOVED******REMOVED******REMOVED*** 3. Restablecer Contraseña
1. App debe abrirse en pantalla de reset
2. Ingresar nueva contraseña (mín 6 caracteres)
3. Confirmar contraseña
4. Tap en "Actualizar Contraseña"
5. Verificar mensaje de éxito

***REMOVED******REMOVED******REMOVED*** 4. Login con Nueva Contraseña
1. Ir a login
2. Ingresar email y nueva contraseña
3. Verificar acceso exitoso

***REMOVED******REMOVED*** Problemas Comunes

***REMOVED******REMOVED******REMOVED*** Link no abre la app
- Verificar que el URL scheme `retico://` esté configurado en app.json
- Verificar Redirect URL en Supabase Dashboard

***REMOVED******REMOVED******REMOVED*** "Sesión inválida"
- Link puede haber expirado (validez de 1 hora por defecto)
- Solicitar nuevo link de recuperación

***REMOVED******REMOVED******REMOVED*** Error al actualizar contraseña
- Verificar que la sesión esté activa
- Verificar conexión a internet
- Revisar logs de Supabase para más detalles

***REMOVED******REMOVED*** Mejoras Futuras

- [ ] Agregar rate limiting para prevenir spam
- [ ] Agregar notificación cuando se cambie la contraseña
- [ ] Permitir configurar tiempo de expiración de links
- [ ] Agregar verificación de fortaleza de contraseña
- [ ] Soporte para 2FA en recuperación
