/**
 * CreateTeamScreen
 * Pantalla para crear nuevo equipo
 */

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  SafeAreaView,
  Pressable,
  TextInput,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import { mockSports } from "../data/teams.mock";

const EMOJIS = ["⚽", "🏀", "🎾", "🏐", "🏓", "🏒", "🏈", "⚾", "🥎", "🎱"];

export function CreateTeamScreen() {
  const router = useRouter();
  const [teamName, setTeamName] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState("⚽");
  const [selectedSportId, setSelectedSportId] = useState<number | null>(null);

  const handleCreate = () => {
    if (!teamName.trim()) {
      Alert.alert("Error", "Ingresa un nombre para el equipo");
      return;
    }
    if (!selectedSportId) {
      Alert.alert("Error", "Selecciona un deporte");
      return;
    }

    // TODO: Crear equipo en backend
    console.log("Crear equipo:", { teamName, selectedEmoji, selectedSportId });
    Alert.alert("Éxito", "Equipo creado correctamente", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.light.background.secondary}
      />

      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Crear equipo</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Emoji Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Selecciona un ícono</Text>
          <View style={styles.emojiGrid}>
            {EMOJIS.map((emoji) => (
              <Pressable
                key={emoji}
                onPress={() => setSelectedEmoji(emoji)}
                style={[
                  styles.emojiButton,
                  selectedEmoji === emoji && styles.emojiButtonActive,
                ]}
              >
                <Text style={styles.emojiText}>{emoji}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Team Name */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nombre del equipo</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: Los Campeones"
            placeholderTextColor={colors.light.text.tertiary}
            value={teamName}
            onChangeText={setTeamName}
            maxLength={30}
          />
        </View>

        {/* Sport Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Selecciona un deporte</Text>
          <View style={styles.sportsGrid}>
            {mockSports.map((sport) => (
              <Pressable
                key={sport.id}
                onPress={() => setSelectedSportId(sport.id)}
                style={[
                  styles.sportButton,
                  selectedSportId === sport.id && styles.sportButtonActive,
                ]}
              >
                <Text style={styles.sportName}>{sport.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Create Button */}
        <Pressable
          onPress={handleCreate}
          style={[
            styles.createButton,
            (!teamName.trim() || !selectedSportId) &&
              styles.createButtonDisabled,
          ]}
          disabled={!teamName.trim() || !selectedSportId}
        >
          <Text style={styles.createButtonText}>Crear equipo</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  header: {
    backgroundColor: colors.light.background.secondary,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  backButton: {
    padding: spacing[2],
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    gap: spacing[6],
  },
  section: {
    gap: spacing[3],
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  emojiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[3],
  },
  emojiButton: {
    width: 56,
    height: 56,
    borderRadius: spacing.radius.lg,
    backgroundColor: colors.light.background.primary,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.sm,
  },
  emojiButtonActive: {
    backgroundColor: colors.brand.primary,
    ...shadows.md,
  },
  emojiText: {
    fontSize: 28,
  },
  input: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.xl,
    padding: spacing[4],
    fontSize: typography.fontSize.md,
    color: colors.light.text.primary,
    ...shadows.sm,
  },
  sportsGrid: {
    gap: spacing[3],
  },
  sportButton: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.xl,
    padding: spacing[4],
    alignItems: "center",
    ...shadows.sm,
  },
  sportButtonActive: {
    backgroundColor: colors.brand.primary,
    ...shadows.md,
  },
  sportName: {
    fontSize: typography.fontSize.md,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  createButton: {
    backgroundColor: colors.brand.primary,
    borderRadius: spacing.radius.xl,
    padding: spacing[4],
    alignItems: "center",
    marginTop: spacing[4],
    ...shadows.md,
  },
  createButtonDisabled: {
    backgroundColor: colors.light.text.tertiary,
    ...shadows.sm,
  },
  createButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: "700",
    color: colors.light.text.onPrimary,
  },
});
