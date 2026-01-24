/**
 * SupportScreen
 * Pantalla de Ayuda y Soporte con FAQs y formulario de contacto
 * Reutilizable para Admin y Player (misma UI)
 */

import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, spacing, typography } from "@/styles/theme";
import { PageHeader } from "@/components/ui";
import { ContactForm, ContactFormData } from "@/components/forms/ContactForm";
import { FAQ_DATA, FAQ_CATEGORIES, FAQItem, FAQCategory } from "../data/faqs";
import { useCreateSupportTicket } from "../hooks/useCreateSupportTicket";

// Habilitar LayoutAnimation en Android
if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ============================================================================
// FAQ Item Component
// ============================================================================

interface FAQItemProps {
  item: FAQItem;
  isExpanded: boolean;
  onToggle: () => void;
}

function FAQItemCard({ item, isExpanded, onToggle }: FAQItemProps) {
  return (
    <TouchableOpacity
      style={styles.faqItem}
      onPress={onToggle}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ expanded: isExpanded }}
      accessibilityLabel={item.question}
    >
      <View style={styles.faqHeader}>
        <Text style={styles.faqQuestion}>{item.question}</Text>
        <Ionicons
          name={isExpanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={colors.light.text.secondary}
        />
      </View>
      {isExpanded && <Text style={styles.faqAnswer}>{item.answer}</Text>}
    </TouchableOpacity>
  );
}

// ============================================================================
// FAQ Section Component
// ============================================================================

interface FAQSectionProps {
  faqs: FAQItem[];
}

function FAQSection({ faqs }: FAQSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<FAQCategory>("all");

  const filteredFaqs = useMemo(() => {
    if (selectedCategory === "all") return faqs;
    return faqs.filter((faq) => faq.category === selectedCategory);
  }, [faqs, selectedCategory]);

  const handleToggle = useCallback((id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  const handleCategoryChange = useCallback((category: FAQCategory) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedCategory(category);
    setExpandedId(null);
  }, []);

  return (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>Preguntas Frecuentes</Text>

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryScroll}
      >
        {FAQ_CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.categoryChip,
              selectedCategory === cat.id && styles.categoryChipSelected,
            ]}
            onPress={() => handleCategoryChange(cat.id as FAQCategory)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedCategory === cat.id }}
          >
            <Text
              style={[
                styles.categoryChipText,
                selectedCategory === cat.id && styles.categoryChipTextSelected,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* FAQ List */}
      <View style={styles.faqList}>
        {filteredFaqs.map((faq) => (
          <FAQItemCard
            key={faq.id}
            item={faq}
            isExpanded={expandedId === faq.id}
            onToggle={() => handleToggle(faq.id)}
          />
        ))}
        {filteredFaqs.length === 0 && (
          <Text style={styles.emptyText}>
            No hay preguntas en esta categoría
          </Text>
        )}
      </View>
    </View>
  );
}

// ============================================================================
// Contact Section Component
// ============================================================================

interface ContactSectionProps {
  onTicketCreated?: (ticketId: number) => void;
}

function ContactSection({ onTicketCreated }: ContactSectionProps) {
  const { createTicket, isLoading, error, isSuccess, reset } =
    useCreateSupportTicket();
  const [lastTicketId, setLastTicketId] = useState<number | null>(null);

  const handleSubmit = useCallback(
    async (data: ContactFormData) => {
      const ticket = await createTicket({
        subject: data.subject,
        message: data.message,
        category: data.category,
      });
      setLastTicketId(ticket.id);
      onTicketCreated?.(ticket.id);
    },
    [createTicket, onTicketCreated],
  );

  const handleReset = useCallback(() => {
    reset();
    setLastTicketId(null);
  }, [reset]);

  // Mostrar mensaje de éxito con el ID del ticket
  if (isSuccess && lastTicketId) {
    return (
      <View style={styles.sectionContainer}>
        <View style={styles.successContainer}>
          <Ionicons
            name="checkmark-circle"
            size={64}
            color={colors.semantic.success.main}
          />
          <Text style={styles.successTitle}>¡Mensaje enviado!</Text>
          <Text style={styles.successTicketId}>
            Ticket ***REMOVED***{lastTicketId.toString().padStart(6, "0")}
          </Text>
          <Text style={styles.successDescription}>
            Te responderemos por email lo antes posible.
          </Text>
          <TouchableOpacity
            style={styles.newMessageButton}
            onPress={handleReset}
            activeOpacity={0.7}
          >
            <Text style={styles.newMessageButtonText}>Enviar otro mensaje</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>Contáctanos</Text>
      <Text style={styles.sectionDescription}>
        ¿No encontraste lo que buscabas? Envíanos un mensaje y te responderemos
        lo antes posible.
      </Text>

      <ContactForm
        onSubmit={handleSubmit}
        isLoading={isLoading}
        externalError={error?.message}
        showCategories
        submitLabel="Enviar mensaje"
        subjectPlaceholder="¿En qué podemos ayudarte?"
        messagePlaceholder="Describe tu consulta con el mayor detalle posible..."
      />
    </View>
  );
}

// ============================================================================
// Main Screen
// ============================================================================

export function SupportScreen() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <PageHeader title="Ayuda y Soporte" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroIconContainer}>
            <Ionicons name="help-buoy" size={48} color={colors.brand.primary} />
          </View>
          <Text style={styles.heroTitle}>¿Cómo podemos ayudarte?</Text>
          <Text style={styles.heroDescription}>
            Encuentra respuestas a las preguntas más comunes o envíanos un
            mensaje.
          </Text>
        </View>

        {/* FAQs */}
        <FAQSection faqs={FAQ_DATA} />

        {/* Contact Form */}
        <ContactSection />

        {/* Extra info */}
        <View style={styles.extraInfo}>
          <Ionicons
            name="mail-outline"
            size={20}
            color={colors.light.text.tertiary}
          />
          <Text style={styles.extraInfoText}>
            También puedes escribirnos a{" "}
            <Text style={styles.emailLink}>soporte@retico.app</Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.screen.horizontal,
    paddingBottom: spacing[8],
  },

  // Hero
  heroSection: {
    alignItems: "center",
    paddingVertical: spacing[6],
  },
  heroIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.brand.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[4],
  },
  heroTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    textAlign: "center",
    marginBottom: spacing[2],
  },
  heroDescription: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    maxWidth: 300,
  },

  // Section
  sectionContainer: {
    marginTop: spacing[6],
  },
  sectionTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  sectionDescription: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginBottom: spacing[4],
  },

  // Category Filter
  categoryScroll: {
    gap: spacing[2],
    paddingVertical: spacing[2],
  },
  categoryChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing.radius.full,
    backgroundColor: colors.light.background.tertiary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  categoryChipSelected: {
    backgroundColor: colors.brand.primaryLight,
    borderColor: colors.brand.primary,
  },
  categoryChipText: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },
  categoryChipTextSelected: {
    color: colors.brand.primary,
  },

  // FAQ List
  faqList: {
    marginTop: spacing[3],
    gap: spacing[2],
  },
  faqItem: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.md,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  faqHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  faqQuestion: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    flex: 1,
    fontWeight: "600",
  },
  faqAnswer: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginTop: spacing[3],
    lineHeight: 22,
  },
  emptyText: {
    ...typography.variants.body,
    color: colors.light.text.tertiary,
    textAlign: "center",
    paddingVertical: spacing[4],
  },

  // Success state
  successContainer: {
    alignItems: "center",
    paddingVertical: spacing[8],
    gap: spacing[3],
  },
  successTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    textAlign: "center",
  },
  successTicketId: {
    ...typography.variants.h3,
    color: colors.brand.primary,
    fontWeight: "700",
  },
  successDescription: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    maxWidth: 280,
  },
  newMessageButton: {
    marginTop: spacing[4],
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    backgroundColor: colors.brand.primary,
    borderRadius: spacing.radius.md,
  },
  newMessageButtonText: {
    ...typography.variants.label,
    color: colors.light.text.onPrimary,
    fontWeight: "600",
  },

  // Extra info
  extraInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    marginTop: spacing[8],
    paddingVertical: spacing[4],
  },
  extraInfoText: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
  },
  emailLink: {
    color: colors.brand.primary,
    fontWeight: "600",
  },
});

export default SupportScreen;
