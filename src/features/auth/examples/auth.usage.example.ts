/**
 * Ejemplo de uso del servicio de autenticación
 * 
 * Este archivo muestra cómo usar las funciones de autenticación en componentes
 */

import {
  registerUser,
  loginUser,
  loginWithGoogle,
  logout,
  AuthError,
  type RegisterData,
  type LoginData,
} from "@/features/auth/services";

// ============================================
// EJEMPLO 1: Registro de usuario LOCAL
// ============================================

export async function handleRegister() {
  const data: RegisterData = {
    firstName: "Juan",
    lastName: "Pérez",
    email: "juan@example.com",
    password: "password123",
    phone: "+34612345678",
    countryCode: "+34",
    roleId: 1, // JUGADOR
  };

  try {
    const result = await registerUser(data);
    console.log("Usuario registrado:", result.user);
    console.log("Auth User:", result.authUser);
    
    // Redirigir a home o dashboard
    // router.push("/home");
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.code) {
        case "EMAIL_ALREADY_EXISTS":
          alert("El correo ya está registrado");
          break;
        case "INVALID_PASSWORD":
          alert("La contraseña debe tener al menos 6 caracteres");
          break;
        default:
          alert(error.message);
      }
    }
  }
}

// ============================================
// EJEMPLO 2: Login con validación de provider
// ============================================

export async function handleLogin() {
  const data: LoginData = {
    email: "juan@example.com",
    password: "password123",
  };

  try {
    const result = await loginUser(data);
    console.log("Login exitoso:", result.user);
    
    // Guardar en store
    // authStore.setUser(result.user);
    // authStore.setAuthUser(result.authUser);
    
    // Redirigir según rol
    // if (result.user.roleId === 1) router.push("/home");
    // else router.push("/dashboard");
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.code) {
        case "INVALID_AUTH_PROVIDER":
          // Este error indica que debe usar otro proveedor
          alert(error.message);
          // Ejemplo: "Esta cuenta utiliza GOOGLE. Por favor, inicia sesión con el botón de GOOGLE."
          // Mostrar botón de Google
          break;
        case "INVALID_CREDENTIALS":
          alert("Email o contraseña incorrectos");
          break;
        case "ACCOUNT_DISABLED":
          alert("Tu cuenta ha sido desactivada");
          break;
        default:
          alert(error.message);
      }
    }
  }
}

// ============================================
// EJEMPLO 3: Login con Google
// ============================================

export async function handleGoogleLogin() {
  try {
    const result = await loginWithGoogle();
    console.log("Login con Google exitoso:", result.user);
    
    // Guardar en store y redirigir
    // authStore.setUser(result.user);
  } catch (error) {
    if (error instanceof AuthError) {
      alert(error.message);
    }
  }
}

// ============================================
// EJEMPLO 4: Logout
// ============================================

export async function handleLogout() {
  try {
    await logout();
    // Limpiar store
    // authStore.clearUser();
    // router.push("/login");
  } catch (error) {
    console.error("Error al cerrar sesión:", error);
  }
}

// ============================================
// EJEMPLO 5: Uso en un componente de Login
// ============================================

/*
// En tu componente de login:

import { useState } from "react";
import { loginUser, loginWithGoogle, AuthError } from "@/features/auth/services";

export function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showGoogleButton, setShowGoogleButton] = useState(false);

  const handleSubmit = async () => {
    setError("");
    setShowGoogleButton(false);
    
    try {
      const result = await loginUser({ email, password });
      // Redirigir al usuario
    } catch (err) {
      if (err instanceof AuthError) {
        if (err.code === "INVALID_AUTH_PROVIDER") {
          setError(err.message);
          setShowGoogleButton(true); // Mostrar botón de Google
        } else {
          setError(err.message);
        }
      }
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await loginWithGoogle();
      // Redirigir al usuario
    } catch (err) {
      if (err instanceof AuthError) {
        setError(err.message);
      }
    }
  };

  return (
    <View>
      <Input 
        value={email} 
        onChangeText={setEmail} 
        placeholder="Email"
      />
      <Input 
        value={password} 
        onChangeText={setPassword} 
        placeholder="Password"
        secureTextEntry
      />
      <Button onPress={handleSubmit} title="Iniciar Sesión" />
      
      {showGoogleButton && (
        <Button 
          onPress={handleGoogleLogin} 
          title="Continuar con Google"
        />
      )}
      
      {error && <Text style={{ color: "red" }}>{error}</Text>}
    </View>
  );
}
*/
