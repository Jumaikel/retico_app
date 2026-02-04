/**
 * CommentModal
 * Modal para agregar o editar un comentario
 */

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  Switch,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { X, Star, AlertTriangle } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Button } from "@/components/ui/Button";
import { YesNo } from "@/types/enums/UserRole";
import { useCensorText } from "@/hooks/useCensorText";

interface CommentModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: CommentFormData) => void;
  initialData?: {
    text: string;
    anonymous: boolean;
    rating: number;
  };
  isEditing?: boolean;
  submitting?: boolean;
}

export interface CommentFormData {
  text: string;
  anonymous: YesNo;
  rating: number;
}

export function CommentModal({
  visible,
  onClose,
  onSubmit,
  initialData,
  isEditing = false,
  submitting = false,
}: CommentModalProps) {
  const [text, setText] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [rating, setRating] = useState(5);

  // Sistema de moderación de texto
  const { censor, containsOffensive, ready, loading } = useCensorText({
    autoLoad: true,
    languages: ["es", "en"],
  });

  // Inicializar con datos si es edición
  useEffect(() => {
    if (initialData) {
      setText(initialData.text);
      setAnonymous(initialData.anonymous);
      setRating(initialData.rating);
    } else {
      // Resetear cuando se abre para nuevo comentario
      setText("");
      setAnonymous(false);
      setRating(5);
    }
  }, [initialData, visible]);

  const handleSubmit = () => {
    if (!text.trim()) {
      Alert.alert("Error", "Por favor escribe un comentario");
      return;
    }

    // Verificar si hay sistema de moderación listo
    if (!ready) {
      Alert.alert(
        "Procesando",
        "El sistema de moderación está inicializando. Intenta en un momento.",
      );
      return;
    }

    // Censurar el texto antes de enviar
    const { censored, matches } = censor(text);

    // Si hay palabras ofensivas, mostrar confirmación
    if (matches.length > 0) {
      Alert.alert(
        "Contenido Moderado",
        `Se detectaron ${matches.length} palabra(s) inapropiada(s) que serán censuradas automáticamente.\n\n¿Deseas continuar?`,
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Enviar de todas formas",
            onPress: () => {
              onSubmit({
                text: censored.trim(),
                anonymous: anonymous ? YesNo.YES : YesNo.NO,
                rating,
              });
            },
          },
        ],
      );
    } else {
      // Sin contenido ofensivo, enviar normalmente
      onSubmit({
        text: censored.trim(),
        anonymous: anonymous ? YesNo.YES : YesNo.NO,
        rating,
      });
    }
  };

  const handleCancel = () => {
    if (text.trim() && !isEditing) {
      Alert.alert(
        "¿Descartar comentario?",
        "Se perderá el texto que has escrito",
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Descartar",
            style: "destructive",
            onPress: onClose,
          },
        ],
      );
    } else {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleCancel}
    >
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable style={styles.backdrop} onPress={handleCancel} />

        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {isEditing ? "Editar comentario" : "Agregar comentario"}
            </Text>
            <Pressable onPress={handleCancel} style={styles.closeButton}>
              <X size={24} color={colors.light.text.primary} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.modalBody}
            showsVerticalScrollIndicator={false}
          >
            {/* Rating */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Calificación</Text>
              <View style={styles.ratingContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Pressable
                    key={star}
                    onPress={() => setRating(star)}
                    style={styles.starButton}
                  >
                    <Star
                      size={32}
                      color={
                        star <= rating
                          ? colors.semantic.warning.main
                          : colors.light.text.tertiary
                      }
                      fill={
                        star <= rating
                          ? colors.semantic.warning.main
                          : "transparent"
                      }
                    />
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Comment Text */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Comentario</Text>
              <TextInput
                style={[
                  styles.textInput,
                  ready && containsOffensive(text) && styles.textInputWarning,
                ]}
                value={text}
                onChangeText={setText}
                placeholder="Escribe tu comentario aquí..."
                placeholderTextColor={colors.light.text.tertiary}
                multiline
                numberOfLines={6}
                maxLength={500}
                textAlignVertical="top"
              />
              <View style={styles.inputFooter}>
                <Text style={styles.charCount}>
                  {text.length}/500 caracteres
                </Text>
                {loading && (
                  <View style={styles.loadingIndicator}>
                    <ActivityIndicator
                      size="small"
                      color={colors.brand.primary}
                    />
                    <Text style={styles.loadingText}>
                      Cargando moderación...
                    </Text>
                  </View>
                )}
              </View>

              {/* Advertencia de contenido ofensivo */}
              {ready && text.trim() && containsOffensive(text) && (
                <View style={styles.warningBox}>
                  <AlertTriangle
                    size={20}
                    color={colors.semantic.warning.main}
                  />
                  <Text style={styles.warningText}>
                    Se detectó lenguaje inapropiado. Las palabras ofensivas
                    serán censuradas automáticamente al publicar.
                  </Text>
                </View>
              )}
            </View>

            {/* Anonymous Toggle */}
            <View style={styles.section}>
              <View style={styles.toggleRow}>
                <View style={styles.toggleTextContainer}>
                  <Text style={styles.toggleLabel}>Comentario anónimo</Text>
                  <Text style={styles.toggleDescription}>
                    Tu nombre no será visible en el comentario
                  </Text>
                </View>
                <Switch
                  value={anonymous}
                  onValueChange={setAnonymous}
                  trackColor={{
                    false: colors.light.border.medium,
                    true: colors.brand.primary,
                  }}
                  thumbColor={colors.light.background.primary}
                />
              </View>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.modalFooter}>
            <View style={styles.buttonContainer}>
              <Button
                onPress={handleCancel}
                variant="outline"
                disabled={submitting}
              >
                Cancelar
              </Button>
            </View>
            <View style={styles.buttonContainer}>
              <Button onPress={handleSubmit} disabled={submitting || !ready}>
                {submitting
                  ? "Guardando..."
                  : !ready
                    ? "Cargando..."
                    : isEditing
                      ? "Actualizar"
                      : "Publicar"}
              </Button>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: colors.light.background.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  modalTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
  },
  closeButton: {
    padding: spacing[1],
  },
  modalBody: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  ratingContainer: {
    flexDirection: "row",
    gap: spacing[2],
  },
  starButton: {
    padding: spacing[1],
  },
  textInput: {
    backgroundColor: colors.light.background.secondary,
    borderWidth: 1,
    borderColor: colors.light.border.medium,
    borderRadius: 8,
    padding: spacing[3],
    fontSize: typography.fontSize.base,
    color: colors.light.text.primary,
    minHeight: 120,
  },
  textInputWarning: {
    borderColor: colors.semantic.warning.main,
    borderWidth: 2,
  },
  inputFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing[1],
  },
  charCount: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.tertiary,
  },
  loadingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  loadingText: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
  },
  warningBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: colors.semantic.warning.light,
    borderWidth: 1,
    borderColor: colors.semantic.warning.main,
    borderRadius: 8,
    padding: spacing[3],
    marginTop: spacing[2],
    gap: spacing[2],
  },
  warningText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.semantic.warning.dark,
    lineHeight: 18,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  toggleTextContainer: {
    flex: 1,
    marginRight: spacing[3],
  },
  toggleLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  toggleDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  modalFooter: {
    flexDirection: "row",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
    gap: spacing[3],
  },
  buttonContainer: {
    flex: 1,
  },
});
