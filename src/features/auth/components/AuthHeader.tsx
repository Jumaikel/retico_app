import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { AnimatedLogo } from "./AnimatedLogo";

interface AuthHeaderProps {
  subtitle?: string;
  mode?: "login" | "register";
}

export function AuthHeader({
  subtitle = "Tu cancha, tu partido",
  mode = "login",
}: AuthHeaderProps) {
  return (
    <View
      style={[
        styles.container,
        mode === "register" && styles.containerRegister,
      ]}
    >
      <View style={styles.logoContainer}>
        <AnimatedLogo width={120} height={120} />
        <Image
          source={require("../../../../assets/icono_letras.png")}
          style={styles.logoText}
          resizeMode="contain"
        />
      </View>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: spacing[8],
  },
  containerRegister: {
    marginTop: spacing[6],
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    width: 175,
    height: 55,
    marginTop: spacing[2],
  },
  subtitle: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginTop: spacing[2],
  },
});
