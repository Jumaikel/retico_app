/**
 * EditTeamScreen
 * Pantalla para editar equipo existente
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
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, Trash2 } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import { mockSports } from "../data/teams.mock";
import { usePlayerTeamDetail } from "../hooks/usePlayerTeamDetail";

const EMOJIS = ["⚽", "🏀", "🎾", "🏐", "🏓", "🏒", "🏈", "⚾", "🥎", "🎱"];

export function EditTeamScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const teamId = parseInt(id || "0", 10);
  const teamDetail = usePlayerTeamDetail(teamId);

  const [teamName, setTeamName] = useState(teamDetail?.team?.name || "");
  const [selectedEmoji, setSelectedEmoji] = useState(teamDetail?.emoji || "⚽");
  const [selectedSportId, setSelectedSportId] = useState<number | null>(
    teamDetail?.sportId || null,
  );

  if (!teamDetail) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.errorText}>Equipo no encontrado</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleSave = () => {
    if (!teamName.trim()) {
      Alert.alert("Error", "Ingresa un nombre para el equipo");
      return;
    }
    if (!selectedSportId) {
      Alert.alert("Error", "Selecciona un deporte");
      return;
    }

    // TODO: Actualizar equipo en backend
    console.log("Actualizar equipo:", {
      teamId,
      teamName,
      selectedEmoji,
      selectedSportId,
    });
    Alert.alert("Éxito", "Equipo actualizado correctamente", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  const handleDelete = () => {
    Alert.alert(
      "Eliminar equipo",
      "¿Estás seguro de que deseas eliminar este equipo? Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            // TODO: Eliminar equipo en backend
            console.log("Eliminar equipo:", teamId);
            Alert.alert("Éxito", "Equipo eliminado correctamente", [
              { text: "OK", onPress: () => router.replace("/teams") },
            ]);
          },
        },
      ],
    );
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
        <Text style={styles.headerTitle}>Editar equipo</Text>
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
                <Text
                  style={[
                    styles.sportName,
                    selectedSportId === sport.id && styles.sportNameActive,
                  ]}
                >
                  {sport.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Save Button */}
        <Pressable
          onPress={handleSave}
          style={[
            styles.saveButton,
            (!teamName.trim() || !selectedSportId) && styles.saveButtonDisabled,
          ]}
          disabled={!teamName.trim() || !selectedSportId}
        >
          <Text style={styles.saveButtonText}>Guardar cambios</Text>
        </Pressable>

        {/* Danger Zone */}
        <View style={styles.dangerZone}>
          <Text style={styles.dangerZoneTitle}>Zona de peligro</Text>
          <Pressable onPress={handleDelete} style={styles.deleteButton}>
            <Trash2 size={20} color={colors.semantic.error.dark} />
            <Text style={styles.deleteButtonText}>Eliminar equipo</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    fontSize: typography.fontSize.md,
    color: colors.semantic.error.dark,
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
  sportNameActive: {
    color: colors.light.text.onPrimary,
  },
  saveButton: {
    backgroundColor: colors.brand.primary,
    borderRadius: spacing.radius.xl,
    padding: spacing[4],
    alignItems: "center",
    marginTop: spacing[4],
    ...shadows.md,
  },
  saveButtonDisabled: {
    backgroundColor: colors.light.text.tertiary,
    ...shadows.sm,
  },
  saveButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: "700",
    color: colors.light.text.onPrimary,
  },
  dangerZone: {
    marginTop: spacing[6],
    gap: spacing[3],
  },
  dangerZoneTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: "700",
    color: colors.semantic.error.dark,
  },
  deleteButton: {
    backgroundColor: colors.semantic.error.bg,
    borderRadius: spacing.radius.xl,
    padding: spacing[4],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    ...shadows.sm,
  },
  deleteButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: "700",
    color: colors.semantic.error.dark,
  },
});
