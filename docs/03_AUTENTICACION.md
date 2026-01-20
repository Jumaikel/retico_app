***REMOVED*** 03 - Sistema de Autenticación

**ReTico App - AuthStore con Zustand**  
**Última actualización:** 20 de enero de 2026

---

***REMOVED******REMOVED*** 📖 Descripción General

`authStore` es el **store global de autenticación** construido con Zustand. Es la **única fuente de verdad** para el estado de autenticación en toda la aplicación.

**Archivo:** `src/store/authStore.ts`

---

***REMOVED******REMOVED*** 🏗️ Estructura del Estado

```typescript
interface AuthState {
  // Datos del usuario
  user: User | null;              // Usuario de Supabase
  userType: UserType | null;      // Tipo de usuario (rol)
  
  // Estado de autenticación
  isAuthenticated: boolean;       // ¿Usuario autenticado?
  isLoading: boolean;             // Loading global visible al usuario
  
  // Acciones
  setUser: (user: User | null) => void;
  setUserType: (userType: UserType | null) => void;
  setLoading: (isLoading: boolean) => void;
  logout: () => void;
}
```

---

***REMOVED******REMOVED*** 🔧 Implementación Actual

***REMOVED******REMOVED******REMOVED*** authStore.ts

```typescript
import { create } from 'zustand';
import { User, UserType } from '@/types';

interface AuthState {
  user: User | null;
  userType: UserType | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  setUser: (user: User | null) => void;
  setUserType: (userType: UserType | null) => void;
  setLoading: (isLoading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  userType: null,
  isAuthenticated: false,
  isLoading: true,
  
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setUserType: (userType) => set({ userType }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, userType: null, isAuthenticated: false }),
}));
```

---

***REMOVED******REMOVED*** 🚀 Integración con Supabase Auth

***REMOVED******REMOVED******REMOVED*** 1. Inicialización en app/_layout.tsx

```typescript
import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase/client';

export default function RootLayout() {
  const { setUser, setUserType, setLoading } = useAuthStore();
  
  useEffect(() => {
    // Cargar sesión inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUserData(session.user.id);
      } else {
        setLoading(false);
      }
    });
    
    // Listener de cambios de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await loadUserData(session.user.id);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setUserType(null);
        }
      }
    );
    
    return () => {
      subscription.unsubscribe();
    };
  }, []);
  
  async function loadUserData(userId: string) {
    setLoading(true);
    
    try {
      // Obtener perfil del usuario
      const { data: profile, error } = await supabase
        .from('usuarios')
        .select(`
          *,
          tipos_usuario:usr_rol (
            tpu_id,
            tpu_nombre
          )
        `)
        .eq('usr_id', userId)
        .single();
      
      if (error) throw error;
      
      setUser(profile);
      setUserType(profile.tipos_usuario);
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  }
  
  return <Slot />;
}
```

---

***REMOVED******REMOVED*** 🔐 Flujo de Autenticación

***REMOVED******REMOVED******REMOVED*** Login con Email/Contraseña

```typescript
// src/features/auth/services/auth.service.ts
import { supabase } from '@/lib/supabase/client';

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  
  if (error) throw error;
  
  // El listener onAuthStateChange manejará la actualización del store
  return data;
}
```

```typescript
// src/features/auth/screens/LoginScreen.tsx
import { signIn } from '../services/auth.service';
import { useRouter } from 'expo-router';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const handleLogin = async () => {
    try {
      await signIn(email, password);
      router.replace('/(app)/(tabs)/home');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };
  
  return (
    <View>
      <TextInput value={email} onChangeText={setEmail} />
      <TextInput value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Iniciar Sesión" onPress={handleLogin} />
    </View>
  );
}
```

---

***REMOVED******REMOVED******REMOVED*** Logout

```typescript
// src/features/auth/services/auth.service.ts
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  
  // El listener limpiará el store automáticamente
}
```

```typescript
// src/features/auth/components/LogoutButton.tsx
import { signOut } from '../services/auth.service';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'expo-router';

export function LogoutButton() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  
  const handleLogout = async () => {
    try {
      await signOut();
      logout(); // Limpiar store local
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };
  
  return <Button title="Cerrar Sesión" onPress={handleLogout} />;
}
```

---

***REMOVED******REMOVED*** 🔑 OAuth (Google, Facebook, Apple)

```typescript
// src/features/auth/services/oauth.service.ts
import { supabase } from '@/lib/supabase/client';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();

export async function signInWithGoogle() {
  const redirectTo = makeRedirectUri({
    path: '/auth/callback',
  });
  
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });
  
  if (error) throw error;
  
  // Abrir browser para OAuth
  const result = await WebBrowser.openAuthSessionAsync(
    data.url,
    redirectTo
  );
  
  if (result.type === 'success') {
    // El listener manejará la autenticación
    return result;
  }
  
  throw new Error('OAuth cancelado');
}
```

---

***REMOVED******REMOVED*** 🛡️ Protección de Rutas

***REMOVED******REMOVED******REMOVED*** RequireAuth Component

```typescript
// src/components/auth/RequireAuth.tsx
import { useAuthStore } from '@/store/authStore';
import { useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();
  
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Redirigir a login si no está autenticado
      router.replace('/(auth)/login');
    }
  }, [isAuthenticated, isLoading]);
  
  if (isLoading) {
    return <LoadingScreen />;
  }
  
  if (!isAuthenticated) {
    return null;
  }
  
  return <>{children}</>;
}
```

***REMOVED******REMOVED******REMOVED*** Uso en Layouts

```typescript
// app/(app)/_layout.tsx
import { RequireAuth } from '@/components/auth/RequireAuth';

export default function AppLayout() {
  return (
    <RequireAuth>
      <Tabs>
        <Tabs.Screen name="home" />
        <Tabs.Screen name="courts" />
        {/* ... */}
      </Tabs>
    </RequireAuth>
  );
}
```

---

***REMOVED******REMOVED*** 🎭 Protección por Rol

```typescript
// src/components/auth/RequireRole.tsx
import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@/types';

interface RequireRoleProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function RequireRole({ allowedRoles, children, fallback }: RequireRoleProps) {
  const userType = useAuthStore((state) => state.userType);
  
  if (!userType) {
    return fallback || <Text>No autorizado</Text>;
  }
  
  const hasRole = allowedRoles.includes(userType.tpu_nombre as UserRole);
  
  if (!hasRole) {
    return fallback || <Text>No tienes permisos</Text>;
  }
  
  return <>{children}</>;
}
```

***REMOVED******REMOVED******REMOVED*** Ejemplo de Uso

```typescript
import { RequireRole } from '@/components/auth/RequireRole';
import { UserRole } from '@/types';

export default function ManageCourtsScreen() {
  return (
    <RequireRole 
      allowedRoles={[UserRole.COURT_ADMIN, UserRole.SYSTEM_ADMIN]}
      fallback={<Text>Solo administradores de canchas</Text>}
    >
      <CourtsManagement />
    </RequireRole>
  );
}
```

---

***REMOVED******REMOVED*** 📱 Uso en Componentes

***REMOVED******REMOVED******REMOVED*** Lectura de Estado

```typescript
import { useAuthStore } from '@/store/authStore';

function ProfileHeader() {
  const { user, userType, isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) {
    return <LoginPrompt />;
  }
  
  return (
    <View>
      <Text>{user?.usr_nombre} {user?.usr_apellido}</Text>
      <Text>{userType?.tpu_nombre}</Text>
    </View>
  );
}
```

***REMOVED******REMOVED******REMOVED*** Selectores Optimizados

```typescript
// ❌ MAL: Re-renderiza en cualquier cambio del store
const store = useAuthStore();

// ✅ BIEN: Solo re-renderiza si cambia user.usr_email
const userEmail = useAuthStore((state) => state.user?.usr_email);

// ✅ BIEN: Solo re-renderiza si cambia isAuthenticated
const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
```

---

***REMOVED******REMOVED*** 🔄 Registro de Usuarios

```typescript
// src/features/auth/services/auth.service.ts
export async function signUp(data: {
  email: string;
  password: string;
  nombre: string;
  apellido: string;
}) {
  // 1. Crear usuario en Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
  });
  
  if (authError) throw authError;
  if (!authData.user) throw new Error('Error creando usuario');
  
  // 2. Crear perfil en tabla usuarios
  const { error: profileError } = await supabase
    .from('usuarios')
    .insert({
      usr_id: authData.user.id,
      usr_email: data.email,
      usr_nombre: data.nombre,
      usr_apellido: data.apellido,
      usr_auth_provider: 'LOCAL',
      usr_rol: 1, // ID del rol "JUGADOR" por defecto
    });
  
  if (profileError) {
    // Si falla, eliminar usuario de Auth
    await supabase.auth.admin.deleteUser(authData.user.id);
    throw profileError;
  }
  
  return authData;
}
```

---

***REMOVED******REMOVED*** 🔐 Verificación de Email

```typescript
// src/features/auth/services/auth.service.ts
export async function sendEmailVerification() {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: 'user@example.com',
  });
  
  if (error) throw error;
}

export async function verifyEmail(token: string) {
  const { error } = await supabase.auth.verifyOtp({
    token_hash: token,
    type: 'email',
  });
  
  if (error) throw error;
  
  // Actualizar flag en la tabla usuarios
  await supabase
    .from('usuarios')
    .update({ usr_email_verificado: 'SI' })
    .eq('usr_email', email);
}
```

---

***REMOVED******REMOVED*** 📊 Estado de Carga

```typescript
// app/index.tsx - Splash/Loading screen
import { useAuthStore } from '@/store/authStore';
import { Redirect } from 'expo-router';

export default function Index() {
  const { isLoading, isAuthenticated } = useAuthStore();
  
  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
        <Text>Cargando...</Text>
      </View>
    );
  }
  
  return <Redirect href={isAuthenticated ? '/(app)/(tabs)/home' : '/(auth)/login'} />;
}
```

---

***REMOVED******REMOVED*** 🧪 Testing (Futuro)

```typescript
// authStore.test.ts
import { renderHook, act } from '@testing-library/react-hooks';
import { useAuthStore } from './authStore';

describe('authStore', () => {
  it('should set user and mark as authenticated', () => {
    const { result } = renderHook(() => useAuthStore());
    
    act(() => {
      result.current.setUser({ usr_id: 1, usr_email: 'test@test.com' });
    });
    
    expect(result.current.user).toBeDefined();
    expect(result.current.isAuthenticated).toBe(true);
  });
  
  it('should logout and clear state', () => {
    const { result } = renderHook(() => useAuthStore());
    
    act(() => {
      result.current.setUser({ usr_id: 1, usr_email: 'test@test.com' });
      result.current.logout();
    });
    
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });
});
```

---

***REMOVED******REMOVED*** 🚨 Manejo de Errores

```typescript
// src/features/auth/hooks/useLogin.ts
import { useState } from 'react';
import { signIn } from '../services/auth.service';

export function useLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await signIn(email, password);
      return true;
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
      return false;
    } finally {
      setIsLoading(false);
    }
  };
  
  return { login, isLoading, error };
}
```

---

***REMOVED******REMOVED*** 📋 Checklist de Seguridad

- [ ] ✅ Nunca guardar contraseñas en plain text
- [ ] ✅ Usar HTTPS en producción
- [ ] ✅ Implementar rate limiting en login
- [ ] ✅ Verificar emails antes de permitir acciones críticas
- [ ] ✅ Usar tokens JWT con expiración
- [ ] ✅ Implementar refresh tokens
- [ ] ✅ Proteger rutas sensibles con RLS en Supabase
- [ ] ✅ Sanitizar inputs de usuario
- [ ] ✅ Implementar logout en todos los dispositivos

---

**Siguiente:** [04 - Sistema de Temas](./04_TEMAS.md)
