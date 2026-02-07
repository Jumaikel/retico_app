import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface AuthHeaderProps {
  subtitle?: string;
}

export function AuthHeader({
  subtitle = "Tu cancha, tu partido",
}: AuthHeaderProps) {
  return (
    <View style={styles.container}>
      <Image
        source={require("../../../../assets/icono_completo.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: spacing[8],
  },
  logo: {
    width: 175,
    height: 175,
  },
  title: {
    ...typography.variants.h1,
    color: colors.brand.primary,
    fontWeight: "800",
  },
  subtitle: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginTop: spacing[2],
  },
});
