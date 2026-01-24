/**
 * ForgotPasswordScreen
 * Pantalla de recuperación de contraseña
 */

import React, { useState } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft, Lock, Mail, CheckCircle2 } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Input } from "@/components/ui/Input";
import { GradientButton } from "@/components/ui/GradientButton";
import { AuthCard } from "../components/AuthCard";
import { TextLink } from "../components/TextLink";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");

    if (!email.trim()) {
      setError("Por favor ingresa tu correo electrónico");
      return;
    }

    if (!email.includes("@")) {
      setError("Por favor ingresa un correo válido");
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Implementar lógica de recuperación
      setTimeout(() => {
        setIsSent(true);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error(error);
      setError("Error al enviar el correo");
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    router.back();
  };

  if (isSent) {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.centerContent}
        >
          <AuthCard>
            <View style={styles.successContainer}>
              <View style={styles.successIcon}>
                <CheckCircle2 size={48} color={colors.semantic.success.main} />
              </View>

              <Text style={styles.successTitle}>¡Correo enviado!</Text>

              <Text style={styles.successText}>
                Hemos enviado un enlace de recuperación a {email}
              </Text>

              <Text style={styles.instructionsText}>
                Por favor revisa tu bandeja de entrada y sigue las instrucciones
                para restablecer tu contraseña.
              </Text>

              <GradientButton size="lg" onPress={handleBackToLogin}>
                Volver al inicio de sesión
              </GradientButton>

              <View style={styles.resendContainer}>
                <Text style={styles.resendText}>¿No recibiste el correo? </Text>
                <TextLink onPress={handleSubmit}>Reenviar</TextLink>
              </View>
            </View>
          </AuthCard>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header con botón de volver */}
        <View style={styles.header}>
          <Pressable onPress={handleBackToLogin} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.brand.primary} />
            <Text style={styles.backText}>Volver</Text>
          </Pressable>
        </View>

        {/* Contenido centrado */}
        <View style={styles.content}>
          {/* Icono y título */}
          <View style={styles.headerContent}>
            <View style={styles.lockIcon}>
              <Lock size={40} color={colors.brand.primary} />
            </View>

            <View style={styles.titleContainer}>
              <Text style={styles.title}>¿Olvidaste tu contraseña?</Text>
              <Text style={styles.subtitle}>
                No te preocupes, te enviaremos instrucciones para restablecerla
              </Text>
            </View>
          </View>

          {/* Card con input */}
          <AuthCard>
            <View style={styles.form}>
              <Input
                label="Correo electrónico"
                placeholder="correo@ejemplo.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                error={error}
                left={<Mail size={20} color={colors.light.text.tertiary} />}
              />
            </View>
          </AuthCard>

          {/* Botón de submit */}
          <GradientButton
            size="lg"
            onPress={handleSubmit}
            loading={isLoading}
            disabled={!email.trim() || isLoading}
          >
            {isLoading ? "Enviando..." : "Enviar enlace de recuperación"}
          </GradientButton>

          {/* Link de volver al login */}
          <View style={styles.loginLink}>
            <Text style={styles.loginLinkText}>
              ¿Recordaste tu contraseña?{" "}
            </Text>
            <TextLink onPress={handleBackToLogin}>Inicia sesión</TextLink>
          </View>
        </View>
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
    paddingHorizontal: spacing.screen.horizontal,
    paddingBottom: spacing[10],
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.screen.horizontal,
    paddingBottom: spacing[10],
  },
  header: {
    paddingTop: spacing[6],
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginTop: spacing[10],
  },
  backText: {
    ...typography.variants.body,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  headerContent: {
    alignItems: "center",
    gap: spacing[4],
    marginBottom: spacing[8],
  },
  lockIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.brand.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  titleContainer: {
    alignItems: "center",
    gap: spacing[2],
  },
  title: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    textAlign: "center",
  },
  subtitle: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  form: {
    gap: spacing[4],
  },
  loginLink: {
    alignItems: "center",
    marginTop: spacing[6],
    flexDirection: "row",
    justifyContent: "center",
  },
  loginLinkText: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
  },
  successContainer: {
    alignItems: "center",
    gap: spacing[4],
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
  },
  successText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    marginBottom: spacing[6],
  },
  instructionsText: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
    textAlign: "center",
    marginBottom: spacing[6],
  },
  resendContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing[4],
  },
  resendText: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
  },
});
