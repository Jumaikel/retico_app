/**
 * Admin Profile Components
 * Componentes específicos para el perfil de administrador
 */

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ViewProps,
  Image,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  Settings,
  Crown,
  CheckCircle,
  LucideIcon,
  Camera,
  ChevronLeft,
  Calendar,
} from "lucide-react-native";
import { colors, spacing, typography, gradients } from "@/styles/theme";
import { getShadow } from "@/utils/shadowHelper";
import { Card } from "@/components/ui/Card";
import {
  ProfileSection,
  ProfileMenuItem,
  BadgeTag,
} from "./ProfileSharedComponents";

// HeaderBar Component
interface HeaderBarProps {
  title?: string;
  onPressLeft?: () => void;
  onPressSettings?: () => void;
  onPressRight?: () => void;
  rightIcon?: LucideIcon;
  style?: ViewProps["style"];
}

export function HeaderBar({
  title = "",
  onPressLeft,
  onPressSettings,
  onPressRight,
  rightIcon: RightIcon,
  style,
}: HeaderBarProps) {
  return (
    <View style={[styles.headerBar, style]}>
      <View style={styles.headerContent}>
        {onPressLeft ? (
          <Pressable
            accessibilityLabel="Volver"
            onPress={onPressLeft}
            style={({ pressed }) => [
              styles.headerButton,
              pressed && styles.headerButtonPressed,
            ]}
          >
            <ChevronLeft size={24} color={colors.light.text.primary} />
          </Pressable>
        ) : (
          <View style={styles.headerButton} />
        )}
        <Text style={styles.headerTitle}>{title}</Text>
        {onPressRight && RightIcon ? (
          <Pressable
            accessibilityLabel="Abrir opciones"
            onPress={onPressRight}
            style={({ pressed }) => [
              styles.headerButton,
              pressed && styles.headerButtonPressed,
            ]}
          >
            <RightIcon size={22} color={colors.light.text.tertiary} />
          </Pressable>
        ) : onPressSettings ? (
          <Pressable
            accessibilityLabel="Abrir configuración"
            onPress={onPressSettings}
            style={({ pressed }) => [
              styles.headerButton,
              pressed && styles.headerButtonPressed,
            ]}
          >
            <Settings size={22} color={colors.light.text.tertiary} />
          </Pressable>
        ) : (
          <View style={styles.headerButton} />
        )}
      </View>
    </View>
  );
}

// AdminIdentityCard Component
interface AdminIdentityCardProps {
  initials: string;
  fullName: string;
  badgeLabel?: string;
  memberSince?: string;
  profilePicture?: string | null;
  isLocalUser?: boolean;
  onChangePhoto?: () => void;
  style?: ViewProps["style"];
}

export function AdminIdentityCard({
  initials,
  fullName,
  badgeLabel = "Administrador Verificado",
  memberSince = "Miembro desde Enero 2025",
  profilePicture,
  isLocalUser = false,
  onChangePhoto,
  style,
}: AdminIdentityCardProps) {
  const [imageError, setImageError] = useState(false);

  const showImage = profilePicture && !imageError;

  return (
    <Card style={[styles.identityCard, style]}>
      <View style={styles.identityContent}>
        <View style={styles.avatarWrapper}>
          {showImage ? (
            <Image
              source={{ uri: profilePicture }}
              style={styles.avatarImage}
              onError={() => setImageError(true)}
            />
          ) : (
            <LinearGradient
              colors={[
                gradients.primary.colors[0],
                gradients.primary.colors[1],
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{initials}</Text>
            </LinearGradient>
          )}

          {isLocalUser && onChangePhoto && (
            <TouchableOpacity
              style={styles.avatarCameraButton}
              onPress={onChangePhoto}
              activeOpacity={0.7}
            >
              <Camera size={18} color="***REMOVED***ffffff" />
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.fullName}>{fullName}</Text>

        {badgeLabel && <BadgeTag label={badgeLabel} variant="success" />}

        {memberSince && <Text style={styles.memberSince}>{memberSince}</Text>}
      </View>
    </Card>
  );
}

// AdminPlanCard Component
interface AdminPlanCardProps {
  planName: string;
  statusLabel?: string;
  features: string[];
  validUntil?: string;
  manageLabel?: string;
  onManagePlan?: () => void;
  style?: ViewProps["style"];
}

export function AdminPlanCard({
  planName,
  statusLabel = "Activo",
  features,
  validUntil,
  manageLabel = "Administrar plan",
  onManagePlan,
  style,
}: AdminPlanCardProps) {
  return (
    <Card style={[styles.planCard, style]}>
      <LinearGradient
        colors={["***REMOVED***f97316", "***REMOVED***ea580c"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.planGradient}
      >
        <View style={styles.planHeader}>
          <View>
            <Text style={styles.planLabel}>Plan actual</Text>
            <Text style={styles.planName}>{planName}</Text>
          </View>
          <Crown size={26} color="***REMOVED***fff" />
        </View>

        {statusLabel && (
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>{statusLabel}</Text>
          </View>
        )}

        <View style={styles.featuresContainer}>
          {features.map((feature, idx) => (
            <View key={idx} style={styles.featureItem}>
              <CheckCircle size={18} color="***REMOVED***fff" />
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        {validUntil && (
          <View style={styles.validityContainer}>
            <Text style={styles.validityLabel}>Válido hasta</Text>
            <Text style={styles.validityDate}>{validUntil}</Text>
          </View>
        )}

        <Pressable
          onPress={onManagePlan}
          style={({ pressed }) => [
            styles.manageButton,
            pressed && styles.manageButtonPressed,
          ]}
        >
          <Text style={styles.manageButtonText}>{manageLabel}</Text>
        </Pressable>
      </LinearGradient>
    </Card>
  );
}

// StatMiniCard Component
type StatTone = "blue" | "green" | "purple" | "neutral";

interface StatMiniCardProps {
  value: string | number;
  label: string;
  tone?: StatTone;
  style?: ViewProps["style"];
}

const statToneColors: Record<StatTone, string> = {
  blue: colors.semantic.info.main,
  green: colors.semantic.success.main,
  purple: "***REMOVED***a855f7",
  neutral: colors.light.text.secondary,
};

export function StatMiniCard({
  value,
  label,
  tone = "neutral",
  style,
}: StatMiniCardProps) {
  const toneColor = statToneColors[tone];

  return (
    <Card style={[styles.statCard, style]}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={[styles.statLabel, { color: toneColor }]}>{label}</Text>
    </Card>
  );
}

// SettingsMenuSection Component
interface SettingsMenuItem {
  icon: LucideIcon;
  label: string;
  onPress?: () => void;
  badge?: React.ReactNode;
}

interface SettingsMenuSectionProps {
  title?: string;
  items: SettingsMenuItem[];
  style?: ViewProps["style"];
}

export function SettingsMenuSection({
  title,
  items,
  style,
}: SettingsMenuSectionProps) {
  return (
    <ProfileSection title={title} style={style}>
      <View style={styles.menuSection}>
        {items.map((item, idx) => (
          <ProfileMenuItem
            key={`${item.label}-${idx}`}
            icon={item.icon}
            label={item.label}
            onPress={item.onPress}
            badge={item.badge}
          />
        ))}
      </View>
    </ProfileSection>
  );
}

// DangerOutlineButton Component
interface DangerOutlineButtonProps {
  label: string;
  onPress?: () => void;
  style?: ViewProps["style"];
}

export function DangerOutlineButton({
  label,
  onPress,
  style,
}: DangerOutlineButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.dangerButton,
        pressed && styles.dangerButtonPressed,
        style,
      ]}
    >
      <Text style={styles.dangerButtonText}>{label}</Text>
    </Pressable>
  );
}

// SubscriptionCard Component
export type SubscriptionCardVariant = "admin" | "player";

interface SubscriptionCardProps {
  planName: string;
  price: number;
  statusLabel?: string;
  features: string[];
  endDate?: string | null;
  onManagePlan?: () => void;
  variant?: SubscriptionCardVariant;
  style?: ViewProps["style"];
}

type PlanTier = "premium" | "pro" | "basic";

// Colores para admin (naranja) y player (azul)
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

export function SubscriptionCard({
  planName,
  price,
  statusLabel = "Activo",
  features,
  endDate,
  onManagePlan,
  variant = "admin",
  style,
}: SubscriptionCardProps) {
  const formatEndDate = () => {
    if (!endDate) return "Indefinido";

    const date = new Date(endDate);
    return date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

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

  return (
    <Card style={[styles.subscriptionCard, style]}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.subscriptionGradient}
      >
        {/* Emoji de corona gigante en el fondo para Premium */}
        {planTier === "premium" && (
          <Text style={styles.subscriptionCrownEmoji}>👑</Text>
        )}

        {/* Contenido */}
        <View style={styles.subscriptionContent}>
          {/* Header */}
          <View style={styles.subscriptionHeader}>
            <View style={styles.subscriptionHeaderLeft}>
              <Text style={styles.subscriptionLabel}>Plan actual</Text>
              <Text style={styles.subscriptionPlanName}>{planName}</Text>
              {statusLabel && (
                <View
                  style={[
                    styles.subscriptionStatusBadge,
                    { backgroundColor: "rgba(255, 255, 255, 0.95)" },
                  ]}
                >
                  <Text
                    style={[
                      styles.subscriptionStatusText,
                      { color: badgeColor },
                    ]}
                  >
                    {statusLabel}
                  </Text>
                </View>
              )}
            </View>
            <Crown
              size={48}
              color="***REMOVED***ffffff"
              strokeWidth={2}
              style={{ opacity: 0.8 }}
            />
          </View>

          {/* Features */}
          <View style={styles.subscriptionFeaturesContainer}>
            {features.map((feature, idx) => (
              <View key={idx} style={styles.subscriptionFeatureItem}>
                <CheckCircle size={16} color="***REMOVED***ffffff" strokeWidth={2.5} />
                <Text style={styles.subscriptionFeatureText}>{feature}</Text>
              </View>
            ))}
          </View>

          {/* Validity Date */}
          <View style={styles.subscriptionValidityContainer}>
            <Calendar size={20} color="***REMOVED***ffffff" />
            <View style={{ flex: 1 }}>
              <Text style={styles.subscriptionValidityLabel}>Válido hasta</Text>
              <Text style={styles.subscriptionValidityDate}>
                {formatEndDate()}
              </Text>
            </View>
          </View>

          {/* Manage Button */}
          {onManagePlan && (
            <Pressable
              onPress={onManagePlan}
              style={({ pressed }) => [
                styles.subscriptionManageButton,
                pressed && styles.subscriptionManageButtonPressed,
              ]}
            >
              <Text
                style={[
                  styles.subscriptionManageButtonText,
                  { color: badgeColor },
                ]}
              >
                Gestionar suscripción
              </Text>
            </Pressable>
          )}
        </View>
      </LinearGradient>
    </Card>
  );
}

const styles = StyleSheet.create({
  // AdminProfileHeaderBar
  headerBar: {
    backgroundColor: colors.light.surface.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
    ...getShadow("xs"),
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.screen.horizontal,
    paddingVertical: spacing[3],
    height: 56,
  },
  headerTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    fontWeight: "700",
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerButtonPressed: {
    opacity: 0.6,
  },

  // AdminIdentityCard
  identityCard: {
    marginHorizontal: spacing[3],
    marginTop: spacing[3],
  },
  identityContent: {
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[6],
    paddingHorizontal: spacing[4],
  },
  avatarWrapper: {
    position: "relative",
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.light.background.secondary,
  },
  avatarText: {
    color: "***REMOVED***ffffff",
    fontSize: typography.fontSize["3xl"],
    fontWeight: typography.fontWeight.extrabold,
  },
  avatarCameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: colors.brand.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: colors.light.background.primary,
  },
  fullName: {
    ...typography.variants.h4,
    color: colors.light.text.primary,
  },
  memberSince: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },

  // AdminPlanCard
  planCard: {
    marginHorizontal: spacing[3],
    marginTop: spacing[3],
  },
  planGradient: {
    borderRadius: spacing.radius.lg,
    padding: spacing[4],
  },
  planHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  planLabel: {
    color: "***REMOVED***ffffff",
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  planName: {
    color: "***REMOVED***ffffff",
    fontSize: typography.fontSize["2xl"],
    fontWeight: typography.fontWeight.extrabold,
    marginTop: spacing[1],
  },
  statusBadge: {
    alignSelf: "flex-start",
    marginTop: spacing[3],
    borderRadius: spacing.radius.full,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
  },
  statusText: {
    color: "***REMOVED***ea580c",
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },
  featuresContainer: {
    marginTop: spacing[4],
    gap: spacing[2],
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  featureText: {
    color: "***REMOVED***ffffff",
    fontSize: typography.fontSize.sm,
  },
  validityContainer: {
    marginTop: spacing[4],
    borderRadius: spacing.radius.lg,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  validityLabel: {
    color: "***REMOVED***ffffff",
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  validityDate: {
    color: "***REMOVED***ffffff",
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    marginTop: spacing[1],
  },
  manageButton: {
    marginTop: spacing[4],
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: spacing.radius.lg,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[3],
  },
  manageButtonPressed: {
    opacity: 0.8,
  },
  manageButtonText: {
    color: "***REMOVED***ea580c",
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
  },

  // StatMiniCard
  statCard: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[4],
  },
  statValue: {
    fontSize: typography.fontSize["2xl"],
    fontWeight: typography.fontWeight.extrabold,
    color: colors.light.text.primary,
  },
  statLabel: {
    fontSize: typography.fontSize.xs,
    marginTop: spacing[1],
  },

  // SettingsMenuSection
  menuSection: {
    overflow: "hidden",
  },

  // DangerOutlineButton
  dangerButton: {
    borderWidth: 1,
    borderColor: colors.semantic.error.main,
    borderRadius: spacing.radius.lg,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[3],
  },
  dangerButtonPressed: {
    backgroundColor: colors.semantic.error.bg,
  },
  dangerButtonText: {
    color: colors.semantic.error.main,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
  },

  // SubscriptionCard
  subscriptionCard: {
    marginHorizontal: spacing[3],
    marginTop: spacing[3],
  },
  subscriptionGradient: {
    borderRadius: spacing.radius.lg,
    padding: spacing[4],
    position: "relative",
    overflow: "hidden",
  },
  subscriptionCrownEmoji: {
    position: "absolute",
    top: -20,
    right: -20,
    fontSize: 140,
    opacity: 0.1,
  },
  subscriptionContent: {
    position: "relative",
    zIndex: 1,
  },
  subscriptionHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: spacing[4],
  },
  subscriptionHeaderLeft: {
    flex: 1,
    gap: spacing[2],
  },
  subscriptionLabel: {
    color: "***REMOVED***ffffff",
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    opacity: 0.9,
  },
  subscriptionPlanName: {
    color: "***REMOVED***ffffff",
    fontSize: typography.fontSize["2xl"],
    fontWeight: typography.fontWeight.extrabold,
  },
  subscriptionStatusBadge: {
    alignSelf: "flex-start",
    borderRadius: spacing.radius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
  },
  subscriptionStatusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },
  subscriptionFeaturesContainer: {
    gap: spacing[2],
    marginBottom: spacing[4],
  },
  subscriptionFeatureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  subscriptionFeatureText: {
    color: "***REMOVED***ffffff",
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  subscriptionValidityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    borderRadius: spacing.radius.xl,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    marginBottom: spacing[4],
  },
  subscriptionValidityLabel: {
    color: "***REMOVED***ffffff",
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    opacity: 0.8,
  },
  subscriptionValidityDate: {
    color: "***REMOVED***ffffff",
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    marginTop: spacing[1],
  },
  subscriptionManageButton: {
    backgroundColor: "***REMOVED***ffffff",
    borderRadius: spacing.radius.lg,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[3],
  },
  subscriptionManageButtonPressed: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },
  subscriptionManageButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
  },
});
