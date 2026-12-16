# Implementación de Google Sign-In con Supabase

## Descripción General

Sistema completo de autenticación con Google usando Supabase OAuth, con almacenamiento en base de datos PostgreSQL usando las tablas `usuarios` y `oauth_cuentas`.

## Arquitectura

### Estructura de Base de Datos

#### Tabla: `usuarios`
Almacena información del usuario principal:
- `usr_id`: ID único del usuario
- `usr_auth_uid`: UUID de Supabase Auth
- `usr_nombre`: Nombre del usuario
- `usr_apellido`: Apellido del usuario
- `usr_email`: Email (único)
- `usr_auth_provider`: Proveedor de autenticación (LOCAL, GOOGLE)
- `usr_email_verificado`: Si el email está verificado
- `usr_foto_perfil`: URL de foto de perfil
- `usr_activo`: Estado activo/inactivo
- `usr_rol`: Rol del usuario (1: Jugador, 2: Admin)

#### Tabla: `oauth_cuentas`
Almacena cuentas OAuth vinculadas:
- `oac_id`: ID único de la cuenta OAuth
- `oac_id_externo`: ID del usuario en el proveedor (Google UID)
- `oac_email`: Email de la cuenta OAuth
- `oac_nombre`: Nombre de la cuenta OAuth
- `oac_apellido`: Apellido de la cuenta OAuth
- `oac_foto_perfil`: URL de foto de perfil
- `oac_fecha_vinculacion`: Fecha de vinculación
- `oac_usuario`: FK a `usuarios.usr_id`
- `oac_oauth_proveedor`: FK a `oauth_proveedores.oap_id`

#### Tabla: `oauth_proveedores`
Catálogo de proveedores OAuth:
- `oap_id`: ID del proveedor
- `oap_nombre`: Nombre (ej: "GOOGLE")

## Flujo de Autenticación

### 1. Usuario Hace Clic en "Continuar con Google"

**Archivo:** [LoginScreen.tsx](../src/features/auth/screens/LoginScreen.tsx)

```typescript
const handleGoogleSignIn = async () => {
  const result = await loginWithGoogle();
  await setAuth(result.user, result.authUser);
  // Redirigir según rol
}
```

### 2. OAuth Flow en Supabase

**Archivo:** [auth.ts](../src/lib/supabase/auth.ts)

```typescript
export async function signInWithGoogleOAuth() {
  // 1. Obtener URL de autorización de Supabase
  const { data } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: "retico://auth/callback" }
  });

  // 2. Abrir navegador con URL de Google
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUri);

  // 3. Procesar callback y establecer sesión
  if (result.url.includes("#access_token=")) {
    // Extraer tokens del hash
    const { access_token, refresh_token } = parseHashParams(result.url);
    
    // Establecer sesión en Supabase
    await supabase.auth.setSession({ access_token, refresh_token });
  }
}
```

### 3. Procesamiento en el Servicio

**Archivo:** [auth.service.ts](../src/features/auth/services/auth.service.ts)

```typescript
export async function loginWithGoogle(): Promise<AuthResult> {
  // 1. Autenticar con Google OAuth
  const authUser = await authRepo.signInWithGoogle();

  // 2. Obtener proveedor "GOOGLE" de la BD
  const googleProvider = await oauthProvidersRepo.getByName("GOOGLE");

  // 3. Buscar cuenta OAuth existente
  let oauthAccount = await oauthAccountsRepo.getByProviderAndExternalId(
    googleProvider.id,
    authUser.authUid
  );

  // 4. Determinar flujo según escenario
  if (oauthAccount && oauthAccount.userId) {
    // CASO A: Usuario existente con cuenta OAuth vinculada
    return await handleExistingOAuthAccount(oauthAccount);
  } else {
    // CASO B: Nueva cuenta o cuenta sin vincular
    return await handleNewOrUnlinkedAccount(authUser, googleProvider);
  }
}
```

## Escenarios de Autenticación

### Escenario A: Primer Login con Google (Usuario Nuevo)

1. Usuario no existe en `usuarios`
2. No existe registro en `oauth_cuentas`

**Flujo:**
```
1. Crear usuario en tabla `usuarios`
   - usr_auth_provider = "GOOGLE"
   - usr_email_verificado = "SI"
   - usr_rol = 1 (Jugador por defecto)

2. Crear cuenta OAuth en tabla `oauth_cuentas`
   - oac_id_externo = Google UID
   - oac_usuario = usr_id del usuario creado
   - oac_oauth_proveedor = ID del proveedor GOOGLE
```

### Escenario B: Login con Google (Usuario ya Registrado Localmente)

1. Usuario existe en `usuarios` con `usr_auth_provider = "LOCAL"`
2. No existe registro en `oauth_cuentas` para este Google UID

**Flujo:**
```
1. Actualizar usuario en tabla `usuarios`
   - usr_auth_provider = "GOOGLE"
   - usr_auth_uid = Google UID
   - usr_email_verificado = "SI"

2. Crear cuenta OAuth en tabla `oauth_cuentas`
   - Vincular con usr_id existente
   - Guardar información de Google
```

### Escenario C: Login Recurrente con Google

1. Usuario existe en `usuarios`
2. Cuenta OAuth existe en `oauth_cuentas` y está vinculada

**Flujo:**
```
1. Obtener usuario por userId de la cuenta OAuth

2. Actualizar información si cambió
   - Nombre, apellido, foto de perfil en oauth_cuentas
```

## Implementación Técnica

### Repositorios

#### OAuthAccountsRepository
**Archivo:** [oauth_accounts.repository.impl.ts](../src/datasources/repositories/oauth_accounts.repository.impl.ts)

```typescript
export class OAuthAccountsRepositoryImpl {
  async getByProviderAndExternalId(
    providerId: number,
    externalId: string
  ): Promise<OAuthAccount | null>

  async create(
    account: Omit<OAuthAccount, "id" | "linkedAt">
  ): Promise<OAuthAccount>

  async update(
    id: number,
    account: Partial<Omit<OAuthAccount, "id" | "linkedAt">>
  ): Promise<OAuthAccount>
}
```

#### OAuthProvidersRepository
**Archivo:** [oauth_providers.repository.impl.ts](../src/datasources/repositories/oauth_providers.repository.impl.ts)

```typescript
export class OAuthProvidersRepositoryImpl {
  async getByName(name: string): Promise<OAuthProvider | null>
}
```

### Datasources

#### oauth_accounts.datasource.ts
Mapea entre la entidad `OAuthAccount` y la tabla `oauth_cuentas`:

```typescript
type OAuthAccountsRow = {
  oac_id: number;
  oac_id_externo: string;
  oac_email: string;
  oac_nombre: string;
  oac_apellido?: string | null;
  oac_foto_perfil?: string | null;
  oac_fecha_vinculacion?: string | null;
  oac_usuario?: number | null;
  oac_oauth_proveedor: number;
};
```

## Datos de Google OAuth

### Metadata Recibida de Google

```typescript
authUser.metadata = {
  name: "Juan Pérez",              // Nombre completo
  given_name: "Juan",              // Nombre
  family_name: "Pérez",            // Apellido
  picture: "https://...",          // URL foto perfil
  email: "juan@gmail.com",
  email_verified: true,
  sub: "1234567890"                // Google User ID
}
```

### Extracción de Datos

```typescript
const firstName = 
  (authUser.metadata?.name as string) ||
  (authUser.metadata?.given_name as string) ||
  authUser.email.split("@")[0];

const lastName =
  (authUser.metadata?.last_name as string) ||
  (authUser.metadata?.family_name as string) ||
  null;

const profilePicture =
  (authUser.metadata?.avatar_url as string) ||
  (authUser.metadata?.picture as string) ||
  null;
```

## Configuración Necesaria

### 1. Supabase Dashboard

**Authentication → Providers → Google:**
- Client ID: Configurar OAuth 2.0 Client de Google Cloud
- Client Secret: Secret del OAuth Client
- Authorized Redirect URIs: `https://<project-ref>.supabase.co/auth/v1/callback`

### 2. Google Cloud Console

**APIs & Services → Credentials → OAuth 2.0 Client IDs:**
- Application type: Web application
- Authorized redirect URIs:
  - `https://<project-ref>.supabase.co/auth/v1/callback`

### 3. app.json (Expo Config)

```json
{
  "expo": {
    "scheme": "retico",
    "plugins": [
      [
        "expo-auth-session",
        {
          "schemes": ["retico"]
        }
      ]
    ]
  }
}
```

### 4. Base de Datos

Asegurar que exista el registro en `oauth_proveedores`:

```sql
INSERT INTO oauth_proveedores (oap_nombre) 
VALUES ('GOOGLE')
ON CONFLICT DO NOTHING;
```

## Manejo de Errores

### Errores Comunes

#### PROVIDER_NOT_FOUND
- **Causa:** No existe registro "GOOGLE" en tabla `oauth_proveedores`
- **Solución:** Ejecutar INSERT del proveedor

#### USER_NOT_FOUND
- **Causa:** Error al crear o encontrar usuario después del OAuth
- **Solución:** Revisar permisos de BD y logs

#### GOOGLE_LOGIN_ERROR
- **Causa:** Error genérico en el flujo de OAuth
- **Solución:** Revisar configuración de Google Cloud y Supabase

### Logging

```typescript
try {
  const result = await loginWithGoogle();
} catch (err) {
  if (err instanceof AuthError) {
    console.error("Error code:", err.code);
    console.error("Error message:", err.message);
  }
}
```

## Testing

### Checklist de Pruebas

#### Primera Vez con Google (Usuario Nuevo)
- [ ] Click en "Continuar con Google"
- [ ] Seleccionar cuenta de Google
- [ ] Verificar creación en tabla `usuarios`
- [ ] Verificar creación en tabla `oauth_cuentas`
- [ ] Verificar vínculo `oac_usuario` correcto
- [ ] Verificar redirección según rol

#### Usuario Existente LOCAL → Google
- [ ] Crear usuario LOCAL manualmente
- [ ] Login con Google usando mismo email
- [ ] Verificar actualización de `usr_auth_provider`
- [ ] Verificar creación de cuenta OAuth vinculada
- [ ] Verificar preservación de datos existentes

#### Login Recurrente con Google
- [ ] Login con Google (ya registrado)
- [ ] Verificar actualización de datos si cambiaron
- [ ] Verificar acceso inmediato sin errores

#### Múltiples Cuentas Google
- [ ] Login con Google Account A
- [ ] Logout
- [ ] Login con Google Account B
- [ ] Verificar cuentas separadas en BD

## Seguridad

### Validaciones Implementadas

✅ Email único por usuario
✅ Verificación de proveedor en BD
✅ Sesión gestionada por Supabase
✅ Tokens en hash (no query params)
✅ Vinculación segura usuario-oauth_cuenta

### Mejores Prácticas

- No almacenar access_token en BD
- Usar refresh_token de Supabase
- Validar email_verified de Google
- Mantener sincronizados datos de perfil
- Auditar cambios de authProvider

## Diagrama de Flujo

```mermaid
sequenceDiagram
    participant U as Usuario
    participant App as App
    participant SB as Supabase Auth
    participant Google as Google OAuth
    participant DB as Base de Datos
    
    U->>App: Click "Continuar con Google"
    App->>SB: signInWithOAuth(google)
    SB-->>App: Redirect URL
    
    App->>Google: Abrir navegador
    U->>Google: Autorizar acceso
    Google-->>App: Callback con tokens
    
    App->>SB: setSession(tokens)
    SB-->>App: Usuario autenticado
    
    App->>DB: Buscar proveedor GOOGLE
    DB-->>App: Provider ID
    
    App->>DB: Buscar oauth_cuenta
    alt Cuenta OAuth existe
        DB-->>App: OAuth Account + User
    else Cuenta nueva
        App->>DB: Crear/Actualizar usuario
        App->>DB: Crear oauth_cuenta
        DB-->>App: Usuario completo
    end
    
    App->>U: Redirigir a home
```

## Mantenimiento

### Actualización de Datos de Perfil

Los datos se actualizan automáticamente en cada login:
- Nombre y apellido de Google
- Foto de perfil de Google
- Email (si cambia en Google)

### Desvinculación de Cuenta

Para implementar desvinculación:
```typescript
await oauthAccountsRepo.delete(oauthAccountId);
// Opcional: actualizar usuario a LOCAL
await usersRepo.update(userId, {
  authProvider: AuthProvider.LOCAL
});
```

## Próximos Pasos

- [ ] Implementar Apple Sign-In
- [ ] Implementar Facebook Login
- [ ] Agregar vinculación de múltiples proveedores
- [ ] Implementar desvinculación de cuentas
- [ ] Agregar 2FA
- [ ] Dashboard de cuentas vinculadas

---

**Estado:** ✅ Implementado y Funcional
**Última Actualización:** 26 de enero de 2026
