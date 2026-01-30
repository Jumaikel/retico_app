import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { colors, spacing } from "@/styles/theme";
import { GradientButton } from "@/components/ui/GradientButton";
import { AuthCard } from "../components/AuthCard";
import { AuthHeader } from "../components/AuthHeader";
import { useAuthStore } from "@/store/authStore";

export default function RoleSelectionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ userId?: string }>();
  const { user, setAuth } = useAuthStore();
  const [selectedRole, setSelectedRole] = useState<1 | 2>(1);
  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = async () => {
    if (!params.userId) {
      Alert.alert("Error", "No se pudo obtener el usuario");
      return;
    }

    setIsLoading(true);

    try {
      // Actualizar el rol del usuario
      const { updateUserRole } = await import("@/features/auth/services");
      const updatedUser = await updateUserRole(
        parseInt(params.userId),
        selectedRole,
      );

      // Actualizar el store con el usuario actualizado
      if (user) {
        setAuth(updatedUser, {
          authUid: user.authUid || "",
          email: updatedUser.email,
          provider: user.authProvider || "GOOGLE",
          metadata: null,
        });
      }

      // Redirigir a selección de planes
      router.replace("/plans/select");
    } catch (error) {
      console.error("Error actualizando rol:", error);
      Alert.alert(
        "Error",
        "No se pudo actualizar el tipo de cuenta. Por favor intenta nuevamente.",
      );
    } finally {
      setIsLoading(false);
    }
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
          <View style={styles.header}>
            <Text style={styles.title}>¡Bienvenido! 👋</Text>
            <Text style={styles.subtitle}>
              Para comenzar, cuéntanos qué tipo de cuenta necesitas
            </Text>
          </View>

          <View style={styles.userTypeContainer}>
            <Text style={styles.userTypeLabel}>Tipo de cuenta</Text>
            <View style={styles.userTypeButtons}>
              <Pressable
                style={[
                  styles.userTypeButton,
                  selectedRole === 1 && styles.userTypeButtonActive,
                ]}
                onPress={() => setSelectedRole(1)}
              >
                <Text style={styles.userTypeEmoji}>👤</Text>
                <Text style={styles.userTypeText}>Jugador</Text>
                <Text style={styles.userTypeDescription}>
                  Reserva canchas y únete a partidos
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.userTypeButton,
                  selectedRole === 2 && styles.userTypeButtonActive,
                ]}
                onPress={() => setSelectedRole(2)}
              >
                <Text style={styles.userTypeEmoji}>🏟️</Text>
                <Text style={styles.userTypeText}>
                  Administrador de canchas
                </Text>
                <Text style={styles.userTypeDescription}>
                  Gestiona tus canchas y reservas
                </Text>
              </Pressable>
            </View>
          </View>

          <GradientButton
            size="lg"
            onPress={handleContinue}
            disabled={isLoading}
          >
            {isLoading ? "Guardando..." : "Continuar"}
          </GradientButton>
        </AuthCard>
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
  header: {
    marginBottom: spacing[6],
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: colors.light.text.secondary,
    textAlign: "center",
    lineHeight: 24,
  },
  userTypeContainer: {
    marginBottom: spacing[6],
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
    borderColor: colors.light.border.strong,
    backgroundColor: "***REMOVED***e0f2fe",
  },
  userTypeEmoji: {
    fontSize: 48,
    marginBottom: spacing[3],
  },
  userTypeText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.light.text.primary,
    textAlign: "center",
    marginBottom: spacing[1],
  },
  userTypeDescription: {
    fontSize: 12,
    color: colors.light.text.tertiary,
    textAlign: "center",
  },
});
