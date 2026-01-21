/**
 * Chat Thread Screen
 * Conversación de mensajes
 */

import { View, Text, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { colors, spacing, typography } from "@/styles/theme";

export default function ChatThreadScreen() {
  const { threadId } = useLocalSearchParams();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chat</Text>
      <Text style={styles.description}>
        Thread ID: {threadId} - Por implementar
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    paddingHorizontal: spacing.screen.horizontal,
    paddingTop: spacing[8],
  },
  title: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[4],
  },
  description: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
});
