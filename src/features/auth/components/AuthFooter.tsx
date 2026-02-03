/**
 * AuthFooter Component
 * Footer con términos y condiciones
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { colors, spacing, typography } from "@/styles/theme";
import { TextLink } from "./TextLink";

interface AuthFooterProps {
  onPressTerms?: () => void;
}

export function AuthFooter({ onPressTerms }: AuthFooterProps) {
  const handlePressTerms = () => {
    if (onPressTerms) {
      onPressTerms();
    } else {
      router.push("/legal/terms");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Al continuar, aceptas los{" "}
        <TextLink onPress={handlePressTerms} inline>
          Términos y Condiciones
        </TextLink>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginTop: spacing[6],
  },
  text: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
});
