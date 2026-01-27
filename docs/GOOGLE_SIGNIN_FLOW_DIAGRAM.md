***REMOVED*** Google Sign-In: Diagrama de Flujo Visual

***REMOVED******REMOVED*** Flujo Completo de Autenticación

```
┌─────────────────────────────────────────────────────────────────┐
│                    USUARIO HACE CLICK                           │
│              "Continuar con Google"                             │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│               LoginScreen.tsx                                    │
│          handleGoogleSignIn()                                    │
│                                                                  │
│  1. setIsLoading(true)                                          │
│  2. Llamar a loginWithGoogle()                                  │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│            auth.service.ts                                       │
│          loginWithGoogle()                                       │
│                                                                  │
│  1. authRepo.signInWithGoogle() ──────────────┐                │
└────────────────────────┬──────────────────────┼─────────────────┘
                         │                       │
                         │                       ▼
                         │         ┌────────────────────────────┐
                         │         │  auth.repository.impl.ts   │
                         │         │  signInWithGoogle()        │
                         │         └────────────┬───────────────┘
                         │                      │
                         │                      ▼
                         │         ┌────────────────────────────┐
                         │         │    lib/supabase/auth.ts    │
                         │         │  signInWithGoogleOAuth()   │
                         │         │                            │
                         │         │  1. Get OAuth URL          │
                         │         │  2. Open Browser ────────┐ │
                         │         └────────────┬─────────────┼─┘
                         │                      │             │
                         │                      │             ▼
                         │                      │  ┌──────────────────┐
                         │                      │  │  Google OAuth    │
                         │                      │  │  Usuario autoriza│
                         │                      │  └────────┬─────────┘
                         │                      │           │
                         │                      │           │ Callback
                         │                      ▼           │
                         │         ┌────────────────────────▼───┐
                         │         │  3. Parse tokens from URL  │
                         │         │  4. supabase.auth.setSession│
                         │         └────────────┬───────────────┘
                         │                      │
                         │                      │ AuthUser
                         ▼                      ▼
┌─────────────────────────────────────────────────────────────────┐
│            auth.service.ts (continuación)                        │
│                                                                  │
│  2. oauthProvidersRepo.getByName("GOOGLE")                      │
│     ↓                                                            │
│     Buscar en BD: oauth_proveedores.oap_nombre = 'GOOGLE'      │
│                                                                  │
│  3. oauthAccountsRepo.getByProviderAndExternalId()             │
│     ↓                                                            │
│     Buscar en BD: oauth_cuentas donde                           │
│     - oac_oauth_proveedor = googleProvider.id                  │
│     - oac_id_externo = authUser.authUid                        │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │  ¿Cuenta OAuth       │
              │  existe?             │
              └──────┬───────┬───────┘
                     │       │
            SÍ ──────┘       └────── NO
             │                       │
             ▼                       ▼
┌──────────────────────┐  ┌──────────────────────────────────┐
│ ESCENARIO C:         │  │ ¿Usuario existe                  │
│ Login Recurrente     │  │ por email?                       │
│                      │  └───────┬──────────┬───────────────┘
│ 1. Buscar usuario    │          │          │
│    por userId        │    SÍ ───┘          └─── NO
│                      │    │                      │
│ 2. Actualizar datos  │    ▼                      ▼
│    si cambiaron      │  ┌────────────┐  ┌─────────────────┐
│    - Nombre          │  │ESCENARIO B:│  │ ESCENARIO A:    │
│    - Foto            │  │Usuario     │  │ Usuario Nuevo   │
│                      │  │LOCAL →     │  │                 │
│ 3. Retornar usuario  │  │Google      │  │ 1. Crear usuario│
└──────────┬───────────┘  │            │  │    en usuarios  │
           │              │1. Actualizar│  │    - auth_uid   │
           │              │   usuario   │  │    - provider   │
           │              │   - provider│  │    - role=1     │
           │              │   - auth_uid│  │                 │
           │              │            │  │ 2. Crear cuenta │
           │              │2. Crear    │  │    OAuth        │
           │              │   oauth_   │  │    - external_id│
           │              │   cuenta   │  │    - user_id    │
           │              │   vinculada│  │    - provider_id│
           │              └────┬───────┘  └────────┬────────┘
           │                   │                   │
           └───────────────────┴───────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    RETORNAR AuthResult                           │
│  {                                                               │
│    authUser: { authUid, email, provider: "GOOGLE" }            │
│    user: { id, firstName, email, roleId, ... }                 │
│  }                                                               │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│         LoginScreen.tsx (continuación)                           │
│                                                                  │
│  1. setAuth(result.user, result.authUser)                      │
│     ↓                                                            │
│     Guardar en Zustand store                                    │
│                                                                  │
│  2. Router según rol:                                           │
│     - roleId === 2 → /(app)/(admin-tabs)/dashboard            │
│     - roleId === 1 → /(app)/(player-tabs)/home                │
└─────────────────────────────────────────────────────────────────┘
```

***REMOVED******REMOVED*** Estados de Base de Datos

***REMOVED******REMOVED******REMOVED*** ESCENARIO A: Usuario Nuevo

**Antes:**
```
usuarios: (vacío para este email)
oauth_cuentas: (vacío para este Google UID)
```

**Después:**
```
usuarios:
┌────┬──────────┬────────┬───────────────┬──────────┬──────┐
│ id │ auth_uid │ nombre │ email         │ provider │ rol  │
├────┼──────────┼────────┼───────────────┼──────────┼──────┤
│ 42 │ google123│ Juan   │ juan@gmail.com│ GOOGLE   │ 1    │
└────┴──────────┴────────┴───────────────┴──────────┴──────┘

oauth_cuentas:
┌────┬─────────────┬───────────────┬────────┬─────────┬──────────────┐
│ id │ id_externo  │ email         │ nombre │ user_id │ provider_id  │
├────┼─────────────┼───────────────┼────────┼─────────┼──────────────┤
│ 10 │ google123   │ juan@gmail.com│ Juan   │ 42      │ 1 (GOOGLE)   │
└────┴─────────────┴───────────────┴────────┴─────────┴──────────────┘
```

***REMOVED******REMOVED******REMOVED*** ESCENARIO B: Usuario LOCAL → Google

**Antes:**
```
usuarios:
┌────┬──────────┬────────┬───────────────┬──────────┬──────┐
│ id │ auth_uid │ nombre │ email         │ provider │ rol  │
├────┼──────────┼────────┼───────────────┼──────────┼──────┤
│ 42 │ local456 │ Juan   │ juan@gmail.com│ LOCAL    │ 1    │
└────┴──────────┴────────┴───────────────┴──────────┴──────┘

oauth_cuentas: (vacío)
```

**Después:**
```
usuarios: (actualizado)
┌────┬──────────┬────────┬───────────────┬──────────┬──────┐
│ id │ auth_uid │ nombre │ email         │ provider │ rol  │
├────┼──────────┼────────┼───────────────┼──────────┼──────┤
│ 42 │ google123│ Juan   │ juan@gmail.com│ GOOGLE   │ 1    │
└────┴──────────┴────────┴───────────────┴──────────┴──────┘

oauth_cuentas: (nuevo)
┌────┬─────────────┬───────────────┬────────┬─────────┬──────────────┐
│ id │ id_externo  │ email         │ nombre │ user_id │ provider_id  │
├────┼─────────────┼───────────────┼────────┼─────────┼──────────────┤
│ 10 │ google123   │ juan@gmail.com│ Juan   │ 42      │ 1 (GOOGLE)   │
└────┴─────────────┴───────────────┴────────┴─────────┴──────────────┘
```

***REMOVED******REMOVED******REMOVED*** ESCENARIO C: Login Recurrente

**Antes y Después:** (sin cambios, solo actualización de datos si cambiaron)
```
usuarios: (igual)
oauth_cuentas: (igual, posible actualización de nombre/foto)
```

***REMOVED******REMOVED*** Puntos de Validación

```
┌─────────────────────────────────────────────────────────────────┐
│  VALIDACIONES IMPLEMENTADAS                                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ✓ Proveedor GOOGLE existe en BD                                │
│  ✓ Email único por usuario                                      │
│  ✓ Vinculación correcta userId ↔ oauthAccount                  │
│  ✓ AuthProvider actualizado correctamente                       │
│  ✓ Email verificado = "SI" automáticamente                      │
│  ✓ Rol asignado (default: 1 = Jugador)                         │
│  ✓ Datos de perfil extraídos correctamente de Google           │
│  ✓ Tokens no almacenados en BD (solo en Supabase Auth)         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

***REMOVED******REMOVED*** Manejo de Errores

```
TRY
  ├─ signInWithGoogle()
  │   └─ ERROR → WebBrowser cancelado / Red / OAuth
  │       └─ THROW: "Error al iniciar sesión con Google"
  │
  ├─ getByName("GOOGLE")
  │   └─ NULL → Proveedor no existe
  │       └─ THROW: PROVIDER_NOT_FOUND
  │
  ├─ create() / update() en BD
  │   └─ ERROR → Constraint violation / BD down
  │       └─ THROW: Error específico de BD
  │
  └─ Usuario no encontrado después de todo
      └─ THROW: USER_NOT_FOUND

CATCH (LoginScreen)
  ├─ AuthError
  │   └─ Mostrar mensaje específico por código
  │
  └─ Error genérico
      └─ Mostrar mensaje genérico
```
