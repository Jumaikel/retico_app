/**
 * LoginScreen
 * Pantalla de inicio de sesión y registro
 */

import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { Mail, Lock, User, Phone } from "lucide-react-native";
import { colors, spacing } from "@/styles/theme";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { SegmentedTabs, SegmentedTab } from "@/components/ui/SegmentedTabs";
import { GradientButton } from "@/components/ui/GradientButton";
import { AuthCard } from "../components/AuthCard";
import { AuthHeader } from "../components/AuthHeader";
import { AuthFooter } from "../components/AuthFooter";
import { TextLink } from "../components/TextLink";

type Mode = "login" | "register";

export default function LoginScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const tabs: SegmentedTab<Mode>[] = useMemo(
    () => [
      { value: "login", label: "Ingresar" },
      { value: "register", label: "Registrarse" },
    ],
    [],
  );

  const handleSubmit = () => {
    // TODO: Implementar lógica de autenticación
    console.log("Submit", { mode, email, password, fullName, phone });
  };

  const handleForgotPassword = () => {
    router.push("/(auth)/recover");
  };

  const handlePlayerHome = () => {
    router.replace("/(app)/(player-tabs)/home");
  };

  const handleAdminHome = () => {
    router.replace("/(app)/(admin-tabs)/dashboard");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <AuthHeader />

        <AuthCard>
          <SegmentedTabs tabs={tabs} value={mode} onChange={setMode} />

          <View style={styles.form}>
            {mode === "register" && (
              <>
                <Input
                  label="Nombre completo"
                  placeholder="Juan Pérez"
                  value={fullName}
                  onChangeText={setFullName}
                  left={<User size={20} color={colors.light.text.tertiary} />}
                />
                <Input
                  label="Teléfono"
                  placeholder="8888-8888"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                  left={<Phone size={20} color={colors.light.text.tertiary} />}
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

            {mode === "login" && (
              <View style={styles.forgotPassword}>
                <TextLink onPress={handleForgotPassword}>
                  ¿Olvidaste tu contraseña?
                </TextLink>
              </View>
            )}

            <GradientButton size="lg" onPress={handleSubmit}>
              {mode === "login" ? "Ingresar" : "Crear cuenta"}
            </GradientButton>
          </View>
        </AuthCard>

        {/* Botones temporales de desarrollo */}
        <View style={styles.devButtons}>
          <Button variant="outline" onPress={handlePlayerHome}>
            Entrar como invitado (Player)
          </Button>
          <Button variant="outline" onPress={handleAdminHome}>
            Entrar como administrador
          </Button>
        </View>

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
    paddingHorizontal: spacing.screen.horizontal,
    paddingTop: spacing[12],
    paddingBottom: spacing[10],
  },
  form: {
    gap: spacing[4],
    marginTop: spacing[6],
  },
  forgotPassword: {
    alignItems: "flex-end",
  },
  devButtons: {
    gap: spacing[3],
    marginTop: spacing[6],
  },
});
