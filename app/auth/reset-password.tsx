/**
 * Reset Password Screen
 * Pantalla para restablecer contraseña
 */

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Lock, KeyRound, CheckCircle2, AlertCircle } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Input } from "@/components/ui/Input";
import { GradientButton } from "@/components/ui/GradientButton";
import { AuthCard } from "@/features/auth/components";
import { resetPassword } from "@/features/auth/services/auth.service";
import { supabase } from "@/lib/supabase/client";

export default function ResetPasswordScreen() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);
  const [error, setError] = useState("");

  // Verificar si hay una sesión válida al montar el componente
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error("Error al verificar sesión:", error);
        setHasValidSession(false);
      } else {
        setHasValidSession(!!data.session);
      }
    } catch (err) {
      console.error("Error al verificar sesión:", err);
      setHasValidSession(false);
    } finally {
      setIsCheckingSession(false);
    }
  };

  const handleSubmit = async () => {
    setError("");

    if (!password.trim() || !confirmPassword.trim()) {
      setError("Por favor completa ambos campos");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword(password);
      setIsSuccess(true);
    } catch (err: any) {
      console.error("Error al resetear contraseña:", err);
      setError(err.message || "Ocurrió un error al actualizar tu contraseña.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoToLogin = () => {
    router.replace("/(auth)/login");
  };

  // Mostrar loading mientras verificamos la sesión
  if (isCheckingSession) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={styles.loadingText}>Verificando sesión...</Text>
      </View>
    );
  }

  // Mostrar error si no hay sesión válida
  if (!hasValidSession) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <AuthCard>
          <View style={styles.errorContainer}>
            <View style={styles.errorIcon}>
              <AlertCircle size={48} color={colors.semantic.error.main} />
            </View>

            <Text style={styles.errorTitle}>Sesión inválida</Text>

            <Text style={styles.errorText}>
              El enlace de recuperación ha expirado o no es válido. Por favor,
              solicita un nuevo enlace de recuperación.
            </Text>
            <View style={{ height: 20 }} />
            <GradientButton size="lg" onPress={handleGoToLogin}>
              Volver al inicio de sesión
            </GradientButton>
          </View>
        </AuthCard>
      </View>
    );
  }

  // Pantalla de éxito
  if (isSuccess) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <AuthCard>
          <View style={styles.successContainer}>
            <View style={styles.successIcon}>
              <CheckCircle2 size={48} color={colors.semantic.success.main} />
            </View>

            <Text style={styles.successTitle}>¡Contraseña actualizada!</Text>

            <Text style={styles.successText}>
              Tu contraseña ha sido modificada con éxito. Ya puedes iniciar
              sesión.
            </Text>

            <View style={{ height: 20 }} />

            <GradientButton size="lg" onPress={handleGoToLogin}>
              Ir al inicio de sesión
            </GradientButton>
          </View>
        </AuthCard>
      </View>
    );
  }

  // Formulario de reset
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerContent}>
          <View style={styles.lockIcon}>
            <Lock size={40} color={colors.brand.primary} />
          </View>
          <Text style={styles.title}>Crea una nueva contraseña</Text>
          <Text style={styles.description}>
            Tu nueva contraseña debe ser segura y fácil de recordar.
          </Text>
        </View>

        <AuthCard>
          <View style={styles.form}>
            <Input
              label="Nueva Contraseña"
              placeholder="••••••••"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              error={error && error.includes("completa") ? error : undefined}
              left={<KeyRound size={20} color={colors.light.text.tertiary} />}
            />
            <Input
              label="Confirmar Contraseña"
              placeholder="••••••••"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              error={
                error && (error.includes("coinciden") || error.includes("6"))
                  ? error
                  : undefined
              }
              left={<KeyRound size={20} color={colors.light.text.tertiary} />}
            />
          </View>
        </AuthCard>

        {error &&
          !error.includes("completa") &&
          !error.includes("coinciden") &&
          !error.includes("6") && (
            <Text style={styles.generalError}>{error}</Text>
          )}
        <View style={{ height: 20 }} />
        <GradientButton
          size="lg"
          onPress={handleSubmit}
          loading={isLoading}
          disabled={!password.trim() || !confirmPassword.trim() || isLoading}
        >
          {isLoading ? "Actualizando..." : "Actualizar Contraseña"}
        </GradientButton>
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
    paddingBottom: spacing[10],
  },
  centerContent: {
    justifyContent: "center",
    paddingHorizontal: spacing.screen.horizontal,
  },
  headerContent: {
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[8],
  },
  lockIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.brand.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[4],
  },
  title: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    textAlign: "center",
  },
  description: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  form: {
    gap: spacing[4],
  },
  generalError: {
    color: colors.semantic.error.main,
    textAlign: "center",
    marginTop: spacing[4],
    marginBottom: -spacing[2],
  },
  successContainer: {
    alignItems: "center",
    gap: spacing[4],
    padding: spacing[4],
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.semantic.success.bg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[4],
  },
  successTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    textAlign: "center",
  },
  successText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    marginBottom: spacing[6],
  },
  loadingText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginTop: spacing[4],
  },
  errorContainer: {
    alignItems: "center",
    gap: spacing[4],
    padding: spacing[4],
  },
  errorIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.semantic.error.bg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[4],
  },
  errorTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    textAlign: "center",
  },
  errorText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    marginBottom: spacing[6],
  },
});
