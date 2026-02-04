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
    borderBottomWidth: 0.5,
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
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    start: 2,
    width: 44,
    height: 44,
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
    minWidth: 100,
    zIndex: 2,
  },
  favoritesButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    backgroundColor: "transparent",
  },
  rightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minWidth: 120,
    justifyContent: "flex-end",
  },
  notificationButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    borderRadius: 20,
    backgroundColor: "transparent",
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
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.light.background.secondary,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  profileImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  profileGradient: {
    width: 32,
    height: 32,
    borderRadius: 16,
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
