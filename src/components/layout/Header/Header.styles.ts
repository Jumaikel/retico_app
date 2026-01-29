/**
 * Header Styles
 * Estilos del componente Header usando el Design System de ReTico
 */

import { StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { getShadow } from "@/utils/shadowHelper";

export const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.surface.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
    ...getShadow("xs"),
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.screen.horizontal,
    paddingVertical: spacing[3],
    height: 56,
  },
  logoContainer: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    start: 2,
    width: 40,
    height: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  leftSpacer: {
    width: 40,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  favoritesButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  titleContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[4],
  },
  title: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    fontWeight: "700",
  },
  rightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  notificationButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  notificationBadgeContainer: {
    position: "absolute",
    top: 6,
    right: 6,
  },
  profileButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  profileIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.light.background.secondary,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  profileImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  profileGradient: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitials: {
    color: "***REMOVED***ffffff",
    fontSize: 14,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  rightSpacer: {
    width: 40,
  },
});
