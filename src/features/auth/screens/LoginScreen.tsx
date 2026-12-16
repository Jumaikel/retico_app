import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Alert,
  Pressable,
} from "react-native";
import { GoogleSignInButton } from "@/components/ui";
import { useRouter } from "expo-router";
import { Mail, Lock, User, Building2 } from "lucide-react-native";
import { colors, spacing } from "@/styles/theme";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { Input } from "@/components/ui/Input";
import { SegmentedTabs, SegmentedTab } from "@/components/ui/SegmentedTabs";
import { GradientButton } from "@/components/ui/GradientButton";
import { AuthCard } from "../components/AuthCard";
import { AuthHeader } from "../components/AuthHeader";
import { AuthFooter } from "../components/AuthFooter";
import { TextLink } from "../components/TextLink";
import { PhoneInputWithCountry } from "@/components/ui/PhoneInputWithCountry";
import { CountryCode } from "react-native-country-picker-modal";
import {
  registerUser,
  loginUser,
  loginWithGoogle,
  AuthError,
} from "@/features/auth/services";
import { useAuthStore } from "@/store/authStore";
import { hasActiveSubscription } from "@/features/plans/services";

type Mode = "login" | "register";

export default function LoginScreen() {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const [mode, setMode] = useState<Mode>("login");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phoneCode, setPhoneCode] = useState("506");
  const [iso2, setIso2] = useState<CountryCode>("CR");
  const [lastName, setLastName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [userType, setUserType] = useState<1 | 2>(1);

  const tabs: SegmentedTab<Mode>[] = useMemo(
    () => [
      { value: "login", label: "Ingresar" },
      { value: "register", label: "Registrarse" },
    ],
    [],
  );

  const handleSubmit = async () => {
    setError("");

    if (!email.trim()) {
      setError("El correo electrónico es requerido");
      return;
    }

    if (!password.trim()) {
      setError("La contraseña es requerida");
      return;
    }

    if (mode === "register") {
      if (!fullName.trim()) {
        setError("El nombre es requerido");
        return;
      }
      if (password !== confirmPassword) {
        setError("Las contraseñas no coinciden");
        return;
      }
    }

    setIsLoading(true);

    try {
      if (mode === "register") {
        await registerUser({
          firstName: fullName.trim(),
          lastName: lastName.trim() || undefined,
          email: email.trim().toLowerCase(),
          password: password,
          phone: phone ? phone : undefined,
          countryCode: phone ? `+${phoneCode}` : undefined,
          roleId: userType,
        });

        // No establecer auth hasta que el usuario verifique su correo
        const registeredEmail = email.trim().toLowerCase();
        const registeredPassword = password;

        // Limpiar campos de registro
        setFullName("");
        setLastName("");
        setPhone("");
        setConfirmPassword("");

        Alert.alert(
          "¡Registro exitoso! 🎉",
          "Hemos enviado un correo de verificación a tu email. Por favor, verifica tu cuenta antes de iniciar sesión.",
          [
            {
              text: "Entendido",
              onPress: () => {
                setMode("login");
                setEmail(registeredEmail);
                setPassword(registeredPassword);
              },
            },
          ],
        );
      } else {
        const result = await loginUser({
          email: email.trim().toLowerCase(),
          password: password,
        });

        setAuth(result.user, result.authUser);

        // Verificar si el usuario tiene una suscripción activa
        const hasSub = await hasActiveSubscription(result.user.id);

        if (!hasSub) {
          // No tiene suscripción - redirigir a selección de planes
          router.replace("/plans/select");
        } else {
          // Tiene suscripción - redirigir según el rol
          if (result.user.roleId === 1) {
            router.replace("/(app)/(player-tabs)/home");
          } else if (result.user.roleId === 2 || result.user.roleId === 3) {
            router.replace("/(app)/(admin-tabs)/dashboard");
          } else {
            router.replace("/(app)/(player-tabs)/home");
          }
        }
      }
    } catch (err) {
      if (err instanceof AuthError) {
        switch (err.code) {
          case "EMAIL_ALREADY_EXISTS":
            setError("Este correo ya está registrado. Intenta iniciar sesión.");
            break;
          case "INVALID_PASSWORD":
            setError("La contraseña debe tener al menos 6 caracteres");
            break;
          case "INVALID_AUTH_PROVIDER":
            Alert.alert("Método de inicio de sesión incorrecto", err.message, [
              { text: "Entendido" },
            ]);
            break;
          case "INVALID_CREDENTIALS":
            setError(
              "Correo o contraseña incorrectos. Si te registraste con Google, usa ese botón.",
            );
            break;
          case "ACCOUNT_DISABLED":
            setError("Tu cuenta ha sido desactivada. Contacta a soporte.");
            break;
          default:
            setError(err.message || "Error al procesar tu solicitud");
        }
      } else {
        setError("Error de conexión. Intenta nuevamente.");
        console.error("Error en auth:", err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    router.push("/(auth)/recover");
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setIsLoading(true);

    try {
      const result = await loginWithGoogle();
      await setAuth(result.user, result.authUser);

      // Delay para asegurar que el layout esté montado
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Si es un usuario nuevo (roleId = 1 por defecto) de Google,
      // redirigir a selección de rol primero
      if (result.user.roleId === 1 && result.authUser.provider === "GOOGLE") {
        // Verificar si ya tiene suscripción (no es primera vez)
        const hasSub = await hasActiveSubscription(result.user.id);

        if (!hasSub) {
          // Usuario nuevo de Google, redirigir a selección de rol
          router.replace("/auth/select-role");
          return;
        }
      }

      // Usuario existente o ya configurado
      // Verificar si el usuario tiene una suscripción activa
      const hasSub = await hasActiveSubscription(result.user.id);

      if (!hasSub) {
        // No tiene suscripción - redirigir a selección de planes
        router.replace("/plans/select");
      } else {
        // Tiene suscripción - redirigir según el rol
        if (result.user.roleId === 2) {
          router.replace("/(app)/(admin-tabs)/dashboard");
        } else {
          router.replace("/(app)/(player-tabs)/home");
        }
      }
    } catch (err: any) {
      if (err instanceof AuthError) {
        const errorMessages: Record<string, string> = {
          PROVIDER_NOT_FOUND:
            "Configuración de Google no encontrada. Contacta soporte.",
          USER_NOT_FOUND: "No se pudo crear o encontrar tu cuenta.",
          GOOGLE_LOGIN_ERROR: "Error al iniciar sesión con Google",
        };
        setError(errorMessages[err.code] || err.message);
      } else {
        setError("Error inesperado al iniciar sesión con Google");
      }
      console.error("Error en Google Sign-In:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTabChange = (newMode: Mode) => {
    setMode(newMode);
    setError("");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/*<AnimatedBackground />*/}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <AuthHeader mode={mode} />
        <AuthCard>
          <SegmentedTabs tabs={tabs} value={mode} onChange={handleTabChange} />

          {mode === "register" && (
            <View style={styles.userTypeContainer}>
              <Text style={styles.userTypeLabel}>Tipo de cuenta</Text>
              <View style={styles.userTypeButtons}>
                <Pressable
                  style={[
                    styles.userTypeButton,
                    userType === 1 && styles.userTypeButtonActive,
                  ]}
                  onPress={() => setUserType(1)}
                >
                  <User
                    size={32}
                    color={
                      userType === 1
                        ? colors.brand.primary
                        : colors.light.text.tertiary
                    }
                  />
                  <Text style={styles.userTypeText}>Jugador</Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.userTypeButton,
                    userType === 2 && styles.userTypeButtonActive,
                  ]}
                  onPress={() => setUserType(2)}
                >
                  <Building2
                    size={32}
                    color={
                      userType === 2
                        ? colors.brand.primary
                        : colors.light.text.tertiary
                    }
                  />
                  <Text style={styles.userTypeText}>
                    Administrador de canchas
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          <View style={styles.form}>
            {mode === "register" && (
              <>
                <Input
                  label="Nombre"
                  placeholder="Juan"
                  value={fullName}
                  onChangeText={setFullName}
                  left={<User size={20} color={colors.light.text.tertiary} />}
                />
                <Input
                  label="Apellido"
                  placeholder="Pérez"
                  value={lastName}
                  onChangeText={setLastName}
                  left={<User size={20} color={colors.light.text.tertiary} />}
                />
                <PhoneInputWithCountry
                  value={phone}
                  onChangeText={setPhone}
                  defaultCountry={iso2}
                  defaultCallingCode={phoneCode}
                  onChangeCallingCode={setPhoneCode}
                  onChangeCountryCode={setIso2}
                />
              </>
            )}

            <Input
              label="Correo electrónico"
              placeholder="correo@ejemplo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              left={<Mail size={20} color={colors.light.text.tertiary} />}
            />

            <Input
              label="Contraseña"
              placeholder="••••••••"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              left={<Lock size={20} color={colors.light.text.tertiary} />}
            />

            {mode === "register" && (
              <Input
                label="Confirmar contraseña"
                placeholder="••••••••"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                left={<Lock size={20} color={colors.light.text.tertiary} />}
              />
            )}

            {mode === "login" && (
              <View style={styles.forgotPassword}>
                <TextLink onPress={handleForgotPassword}>
                  ¿Olvidaste tu contraseña?
                </TextLink>
              </View>
            )}

            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <GradientButton
              size="lg"
              onPress={handleSubmit}
              disabled={isLoading}
            >
              {isLoading
                ? mode === "login"
                  ? "Ingresando..."
                  : "Creando cuenta..."
                : mode === "login"
                  ? "Ingresar"
                  : "Crear cuenta"}
            </GradientButton>
          </View>
        </AuthCard>
        <View style={{ height: spacing[6] }} />
        <GoogleSignInButton
          onPress={handleGoogleSignIn}
          text="Continuar con Google"
          disabled={isLoading}
        />
        <AuthFooter />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.screen.horizontal,
    paddingBottom: spacing[6],
  },
  form: {
    gap: spacing[4],
    marginTop: spacing[6],
  },
  forgotPassword: {
    alignItems: "flex-end",
  },
  errorContainer: {
    backgroundColor: "#fee",
    borderRadius: 8,
    padding: spacing[3],
    borderWidth: 1,
    borderColor: "#fcc",
  },
  errorText: {
    color: "#c00",
    fontSize: 14,
    textAlign: "center",
  },
  devButtons: {
    gap: spacing[3],
    marginTop: spacing[6],
  },
  userTypeContainer: {
    marginTop: spacing[6],
  },
  userTypeLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  userTypeButtons: {
    flexDirection: "row",
    gap: spacing[3],
  },
  userTypeButton: {
    flex: 1,
    padding: spacing[4],
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.light.border.light,
    backgroundColor: colors.light.background.primary,
    alignItems: "center",
  },
  userTypeButtonActive: {
    borderColor: colors.brand.primary,
    backgroundColor: colors.light.background.tertiary,
  },
  userTypeIcon: {
    marginBottom: spacing[2],
  },
  userTypeText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.light.text.primary,
    textAlign: "center",
  },
});
