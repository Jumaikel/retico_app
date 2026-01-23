/**
 * Ejemplos de uso del authStore actualizado
 *
 * El store ahora está integrado con el servicio de autenticación
 * y maneja tanto el User de la BD como el AuthUser de Supabase
 */

import { useAuthStore } from "./authStore";
import {
  registerUser,
  loginUser,
  loginWithGoogle,
} from "@/features/auth/services";

// ============================================
// EJEMPLO 1: Inicializar el store al inicio de la app
// ============================================

/*
// En tu componente raíz (_layout.tsx)
export function RootLayout() {
  const initialize = useAuthStore((state) => state.initialize);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  useEffect(() => {
    initialize();
  }, []);

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  return <App />;
}
*/

// ============================================
// EJEMPLO 2: Login y guardar en store
// ============================================

export function useLogin() {
  const { setAuth, setLoading } = useAuthStore();

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const result = await loginUser({ email, password });

      // Guardar en el store
      setAuth(result.user, result.authUser);

      setLoading(false);
      return result;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  return { login };
}

// ============================================
// EJEMPLO 3: Registro y guardar en store
// ============================================

export function useRegister() {
  const { setAuth, setLoading } = useAuthStore();

  const register = async (data: {
    firstName: string;
    email: string;
    password: string;
    roleId: number;
  }) => {
    try {
      setLoading(true);
      const result = await registerUser(data);

      // Guardar en el store
      setAuth(result.user, result.authUser);

      setLoading(false);
      return result;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  return { register };
}

// ============================================
// EJEMPLO 4: Login con Google
// ============================================

export function useGoogleLogin() {
  const { setAuth, setLoading } = useAuthStore();

  const loginWithGoogleHandler = async () => {
    try {
      setLoading(true);
      const result = await loginWithGoogle();

      // Guardar en el store
      setAuth(result.user, result.authUser);

      setLoading(false);
      return result;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  return { loginWithGoogle: loginWithGoogleHandler };
}

// ============================================
// EJEMPLO 5: Logout
// ============================================

export function useLogout() {
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    try {
      await logout(); // Ya llama al servicio y limpia el store
      // Redirigir a login
      // router.push("/login");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  return { logout: handleLogout };
}

// ============================================
// EJEMPLO 6: Acceder a datos del usuario
// ============================================

/*
export function ProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const authUser = useAuthStore((state) => state.authUser);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated || !user) {
    return <Text>No autenticado</Text>;
  }

  return (
    <View>
      <Text>Nombre: {user.firstName} {user.lastName}</Text>
      <Text>Email: {user.email}</Text>
      <Text>Provider: {authUser?.provider}</Text>
      <Text>Auth UID: {authUser?.authUid}</Text>
    </View>
  );
}
*/

// ============================================
// EJEMPLO 7: Verificar autenticación en rutas protegidas
// ============================================

/*
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    // Redirigir a login
    return <Redirect href="/login" />;
  }

  return <>{children}</>;
}
*/

// ============================================
// EJEMPLO 8: Implementación completa en LoginScreen
// ============================================

/*
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { loginUser, AuthError } from "@/features/auth/services";

export function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  
  const { setAuth, setLoading, isLoading } = useAuthStore();

  const handleLogin = async () => {
    setError("");
    setLoading(true);
    
    try {
      const result = await loginUser({ email, password });
      
      // Guardar en el store
      setAuth(result.user, result.authUser);
      
      // Redirigir según rol
      if (result.user.roleId === 1) {
        router.push("/(app)/(player-tabs)/home");
      } else {
        router.push("/(app)/(admin-tabs)/dashboard");
      }
    } catch (err) {
      if (err instanceof AuthError) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      <Input value={email} onChangeText={setEmail} />
      <Input value={password} onChangeText={setPassword} secureTextEntry />
      <Button onPress={handleLogin} loading={isLoading} />
      {error && <Text>{error}</Text>}
    </View>
  );
}
*/
