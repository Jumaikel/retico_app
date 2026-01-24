/**
 * Header Component
 * Header global reutilizable para toda la aplicación
 *
 * Funcionalidad:
 * - Logo clickeable que navega al home según contexto
 * - Botón de back opcional para flujos de navegación
 * - Título dinámico del módulo actual
 * - Acceso al perfil del usuario
 */

import React, { useState, useEffect } from "react";
import { View, Text, Pressable, Image } from "react-native";
import { useRouter } from "expo-router";
import { User, ArrowLeft } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { styles } from "./Header.styles";
import { colors, gradients } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";

export interface HeaderProps {
  title: string;
  showLogo?: boolean;
  showProfile?: boolean;
  showBack?: boolean;
  onPressLogo?: () => void;
  onPressBack?: () => void;
  context?: "player" | "admin";
  rightElement?: React.ReactNode;
}

export function Header({
  title,
  showLogo = true,
  showProfile = true,
  showBack = false,
  onPressLogo,
  onPressBack,
  context = "player",
  rightElement,
}: HeaderProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [imageError, setImageError] = useState(false);
  const [imageKey, setImageKey] = useState(0);

  // Force re-render when profile picture changes
  useEffect(() => {
    setImageError(false);
    setImageKey((prev) => prev + 1);
  }, [user?.profilePicture]);

  // Calcular iniciales del usuario
  const initials = user
    ? user.firstName
        .split(" ")
        .map((w) => w[0])
        .join("") + (user.lastName ? user.lastName[0] : "")
    : "U";

  const showImage = user?.profilePicture && !imageError;

  const handleLogoPress = () => {
    if (onPressLogo) {
      onPressLogo();
    } else {
      // Navegación por defecto según contexto
      const homeRoute =
        context === "admin"
          ? "/(app)/(admin-tabs)/dashboard"
          : "/(app)/(player-tabs)/home";
      router.push(homeRoute);
    }
  };

  const handleBackPress = () => {
    if (onPressBack) {
      onPressBack();
    } else {
      router.back();
    }
  };

  const handleProfilePress = () => {
    if (context === "admin") {
      router.push("/(app)/profile/admin_profile");
    } else {
      router.push("/(app)/profile/player_profile");
    }
  };

  return (
    <View style={[styles.container]}>
      <View style={styles.content}>
        {/* Zona Izquierda - Logo o Back */}
        {showBack ? (
          <Pressable onPress={handleBackPress} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.light.text.primary} />
          </Pressable>
        ) : showLogo ? (
          <Pressable onPress={handleLogoPress} style={styles.logoContainer}>
            <Image
              source={require("../../../../assets/icono_completo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </Pressable>
        ) : (
          <View style={styles.leftSpacer} />
        )}

        {/* Título - Zona Centro */}
        <View style={styles.titleContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        </View>

        {/* Profile - Zona Derecha */}
        {rightElement ? (
          rightElement
        ) : showProfile ? (
          <Pressable onPress={handleProfilePress} style={styles.profileButton}>
            <View style={styles.profileIconContainer}>
              {showImage ? (
                <Image
                  key={imageKey}
                  source={{ uri: user.profilePicture! }}
                  style={styles.profileImage}
                  onError={() => setImageError(true)}
                />
              ) : user ? (
                <LinearGradient
                  colors={[
                    gradients.primary.colors[0],
                    gradients.primary.colors[1],
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.profileGradient}
                >
                  <Text style={styles.profileInitials}>{initials}</Text>
                </LinearGradient>
              ) : (
                <User
                  size={24}
                  color={colors.light.text.primary}
                  strokeWidth={2}
                />
              )}
            </View>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
