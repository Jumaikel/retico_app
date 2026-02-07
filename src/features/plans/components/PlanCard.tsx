import React from "react";
import { View, Text, StyleSheet, Pressable, ViewProps } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { CheckCircle, Crown, Zap, Star } from "lucide-react-native";
import { spacing } from "@/styles/theme";
import { getShadow } from "@/utils/shadowHelper";
import { Card } from "@/components/ui/Card";
import { PlanType } from "@/types/enums/SubscriptionStatus";

type PlanTier = "basic" | "pro" | "premium";
export type PlanCardVariant = "admin" | "player";

interface PlanCardProps {
  planName: string;
  description?: string;
  price: number;
  planType?: PlanType | null;
  features: string[];
  isSelected?: boolean;
  isRecommended?: boolean;
  onSelect: () => void;
  variant?: PlanCardVariant;
  style?: ViewProps["style"];
}

// Colores para admin (naranja) y player (azul) - idénticos a SubscriptionCard
const VARIANT_COLORS = {
  admin: {
    premium: { gradient: ["***REMOVED***f97316", "***REMOVED***ea580c"], badge: "***REMOVED***f97316" },
    pro: { gradient: ["***REMOVED***94a3b8", "***REMOVED***64748b"], badge: "***REMOVED***64748b" },
    basic: { gradient: ["***REMOVED***64748b", "***REMOVED***475569"], badge: "***REMOVED***475569" },
  },
  player: {
    premium: { gradient: ["***REMOVED***59a5d8", "***REMOVED***386fa4"], badge: "***REMOVED***386fa4" },
    pro: { gradient: ["***REMOVED***84d2f6", "***REMOVED***59a5d8"], badge: "***REMOVED***59a5d8" },
    basic: { gradient: ["***REMOVED***64748b", "***REMOVED***475569"], badge: "***REMOVED***475569" },
  },
} as const;

export function PlanCard({
  planName,
  description,
  price,
  planType,
  features,
  isSelected = false,
  isRecommended = false,
  onSelect,
  variant = "admin",
  style,
}: PlanCardProps) {
  // Determinar el tier del plan
  const getPlanTier = (): PlanTier => {
    const planLower = planName.toLowerCase();
    if (planLower.includes("premium")) return "premium";
    if (planLower.includes("pro") || planLower.includes("sin anuncios"))
      return "pro";
    return "basic";
  };

  const planTier = getPlanTier();

  // Obtener colores según variant y tier
  const variantColors = VARIANT_COLORS[variant][planTier];
  const gradientColors = variantColors.gradient as [string, string];
  const badgeColor = variantColors.badge;

  // Icono según tier
  const getTierIcon = () => {
    switch (planTier) {
      case "premium":
        return <Crown size={32} color="***REMOVED***ffffff" strokeWidth={2} />;
      case "pro":
        return <Zap size={32} color="***REMOVED***ffffff" strokeWidth={2} />;
      default:
        return <Star size={32} color="***REMOVED***ffffff" strokeWidth={2} />;
    }
  };

  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.containerPressed,
        style,
      ]}
    >
      <Card
        style={[
          styles.planCard,
          isSelected && styles.planCardSelected,
          isRecommended && styles.planCardRecommended,
        ]}
      >
        {isRecommended && (
          <View style={styles.recommendedBadge}>
            <Star size={14} color="***REMOVED***f59e0b" fill="***REMOVED***f59e0b" />
            <Text style={styles.recommendedText}>Recomendado</Text>
          </View>
        )}

        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.planGradient}
        >
          {/* Crown background icon for Premium */}
          {planTier === "premium" && (
            <Crown size={120} color="***REMOVED***ffffff" style={styles.planCrownIcon} />
          )}

          {/* Header */}
          <View style={styles.planHeader}>
            <View style={styles.planHeaderLeft}>
              <View style={styles.iconContainer}>{getTierIcon()}</View>
              <View>
                <Text style={styles.planName}>{planName}</Text>
              </View>
            </View>
          </View>

          {/* Price */}
          <View style={styles.priceContainer}>
            {price === 0 ? (
              <Text style={styles.priceText}>Gratis</Text>
            ) : (
              <View style={styles.priceRow}>
                <Text style={styles.currencySymbol}>₡</Text>
                <Text style={styles.priceText}>
                  {price.toLocaleString("es-CR")}
                </Text>
                <Text style={styles.pricePeriod}>
                  {planType === PlanType.MONTHLY ? "/mes" : "/año"}
                </Text>
              </View>
            )}
          </View>

          {/* Features */}
          <View style={styles.featuresContainer}>
            {features.map((feature, idx) => (
              <View key={idx} style={styles.featureItem}>
                <CheckCircle size={16} color="***REMOVED***ffffff" strokeWidth={2.5} />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          {/* Select indicator */}
          {isSelected && (
            <View style={styles.selectedIndicator}>
              <CheckCircle size={24} color="***REMOVED***10b981" fill="***REMOVED***10b981" />
              <Text style={styles.selectedText}>Plan seleccionado</Text>
            </View>
          )}
        </LinearGradient>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing[4],
  },
  containerPressed: {
    opacity: 0.9,
  },
  planCard: {
    overflow: "hidden",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "transparent",
  },
  planCardSelected: {
    borderColor: "***REMOVED***10b981",
    ...getShadow("lg"),
  },
  planCardRecommended: {
    borderColor: "***REMOVED***f59e0b",
  },
  recommendedBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "***REMOVED***f59e0b",
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: 20,
    zIndex: 10,
    ...getShadow("sm"),
  },
  recommendedText: {
    color: "***REMOVED***ffffff",
    fontSize: 12,
    fontWeight: "700",
  },
  planGradient: {
    padding: spacing[5],
    position: "relative",
  },
  planCrownIcon: {
    position: "absolute",
    opacity: 0.1,
    right: -20,
    bottom: -20,
  },
  planHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing[4],
  },
  planHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  planName: {
    fontSize: 22,
    fontWeight: "700",
    color: "***REMOVED***ffffff",
    marginBottom: spacing[1],
  },
  planDescription: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "500",
  },
  priceContainer: {
    marginBottom: spacing[4],
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: "700",
    color: "***REMOVED***ffffff",
    marginTop: 4,
    marginRight: 2,
  },
  priceText: {
    fontSize: 40,
    fontWeight: "800",
    color: "***REMOVED***ffffff",
    letterSpacing: -1,
  },
  pricePeriod: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "600",
    marginTop: 16,
    marginLeft: 4,
  },
  featuresContainer: {
    gap: spacing[2],
    marginBottom: spacing[2],
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  featureText: {
    fontSize: 14,
    color: "***REMOVED***ffffff",
    fontWeight: "500",
    flex: 1,
  },
  selectedIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginTop: spacing[3],
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.3)",
  },
  selectedText: {
    fontSize: 14,
    fontWeight: "700",
    color: "***REMOVED***ffffff",
  },
});
