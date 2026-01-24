/**
 * ContactForm Component
 * Formulario de contacto reutilizable para soporte y otras funcionalidades
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { contactFormSchema, ContactFormData } from "./contactForm.schema";
import { styles } from "./ContactForm.styles";
import { colors } from "@/styles/theme";

// Categorías predefinidas para tickets de soporte
export const SUPPORT_CATEGORIES = [
  { id: "general", label: "General" },
  { id: "technical", label: "Problema técnico" },
  { id: "billing", label: "Facturación" },
  { id: "suggestion", label: "Sugerencia" },
  { id: "other", label: "Otro" },
] as const;

export type SupportCategory = (typeof SUPPORT_CATEGORIES)[number]["id"];

export interface ContactFormProps {
  /** Callback cuando se envía el formulario */
  onSubmit: (data: ContactFormData) => Promise<void> | void;
  /** Callback opcional para cancelar */
  onCancel?: () => void;
  /** Mostrar selector de categoría */
  showCategories?: boolean;
  /** Categorías disponibles (si showCategories es true) */
  categories?: typeof SUPPORT_CATEGORIES;
  /** Estado de carga externa */
  isLoading?: boolean;
  /** Mensaje de error externo */
  externalError?: string | null;
  /** Mostrar botón de cancelar */
  showCancel?: boolean;
  /** Texto del botón de enviar */
  submitLabel?: string;
  /** Placeholder para el asunto */
  subjectPlaceholder?: string;
  /** Placeholder para el mensaje */
  messagePlaceholder?: string;
  /** Callback cuando el envío es exitoso (para mostrar mensaje de éxito) */
  onSuccess?: () => void;
}

export function ContactForm({
  onSubmit,
  onCancel,
  showCategories = false,
  categories = SUPPORT_CATEGORIES,
  isLoading = false,
  externalError = null,
  showCancel = false,
  submitLabel = "Enviar",
  subjectPlaceholder = "¿En qué podemos ayudarte?",
  messagePlaceholder = "Describe tu consulta con el mayor detalle posible...",
  onSuccess,
}: ContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    undefined,
  );

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    mode: "onChange",
    defaultValues: {
      subject: "",
      message: "",
      category: undefined,
    },
  });

  const messageValue = watch("message");
  const subjectValue = watch("subject");

  const handleFormSubmit = useCallback(
    async (data: ContactFormData) => {
      Keyboard.dismiss();
      setIsSubmitting(true);
      setSubmitError(null);

      try {
        const formData: ContactFormData = {
          ...data,
          category: showCategories ? selectedCategory : undefined,
        };

        await onSubmit(formData);
        setSubmitSuccess(true);
        reset();
        setSelectedCategory(undefined);
        onSuccess?.();
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Error al enviar el formulario. Intenta nuevamente.";
        setSubmitError(errorMessage);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSubmit, onSuccess, reset, selectedCategory, showCategories],
  );

  const handleCategorySelect = useCallback((categoryId: string) => {
    setSelectedCategory((prev) =>
      prev === categoryId ? undefined : categoryId,
    );
  }, []);

  const handleResetSuccess = useCallback(() => {
    setSubmitSuccess(false);
  }, []);

  const loading = isLoading || isSubmitting;
  const error = externalError || submitError;

  // Mostrar mensaje de éxito
  if (submitSuccess) {
    return (
      <View style={styles.successContainer}>
        <Ionicons
          name="checkmark-circle"
          size={48}
          color={colors.semantic.success.main}
        />
        <Text style={styles.successText}>¡Mensaje enviado correctamente!</Text>
        <Text style={styles.successSubtext}>
          Te responderemos lo antes posible.
        </Text>
        <TouchableOpacity
          style={[styles.submitButton, { marginTop: 16 }]}
          onPress={handleResetSuccess}
        >
          <Text style={styles.submitButtonText}>Enviar otro mensaje</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Categorías (opcional) */}
      {showCategories && (
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Categoría</Text>
          <View style={styles.categoryContainer}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryChip,
                  selectedCategory === category.id &&
                    styles.categoryChipSelected,
                ]}
                onPress={() => handleCategorySelect(category.id)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    selectedCategory === category.id &&
                      styles.categoryChipTextSelected,
                  ]}
                >
                  {category.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Campo Asunto */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Asunto *</Text>
        <Controller
          control={control}
          name="subject"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, errors.subject && styles.inputError]}
              placeholder={subjectPlaceholder}
              placeholderTextColor={colors.light.text.tertiary}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              maxLength={120}
              editable={!loading}
              returnKeyType="next"
            />
          )}
        />
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          {errors.subject ? (
            <Text style={styles.errorText}>{errors.subject.message}</Text>
          ) : (
            <View />
          )}
          <Text style={styles.charCount}>{subjectValue?.length || 0}/120</Text>
        </View>
      </View>

      {/* Campo Mensaje */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Mensaje *</Text>
        <Controller
          control={control}
          name="message"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                errors.message && styles.inputError,
              ]}
              placeholder={messagePlaceholder}
              placeholderTextColor={colors.light.text.tertiary}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              maxLength={2000}
              multiline
              numberOfLines={6}
              editable={!loading}
            />
          )}
        />
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          {errors.message ? (
            <Text style={styles.errorText}>{errors.message.message}</Text>
          ) : (
            <View />
          )}
          <Text style={styles.charCount}>{messageValue?.length || 0}/2000</Text>
        </View>
      </View>

      {/* Error message */}
      {error && (
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle"
            size={20}
            color={colors.semantic.error.main}
          />
          <Text style={styles.errorMessage}>{error}</Text>
        </View>
      )}

      {/* Botones */}
      <View style={styles.buttonsContainer}>
        {showCancel && onCancel && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onCancel}
            disabled={loading}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[
            styles.submitButton,
            (!isValid || loading) && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit(handleFormSubmit)}
          disabled={!isValid || loading}
          activeOpacity={0.7}
        >
          {loading ? (
            <ActivityIndicator
              size="small"
              color={colors.light.text.onPrimary}
            />
          ) : (
            <>
              <Ionicons
                name="send"
                size={18}
                color={colors.light.text.onPrimary}
              />
              <Text style={styles.submitButtonText}>{submitLabel}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default ContactForm;
