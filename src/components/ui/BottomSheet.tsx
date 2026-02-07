/**
 * BottomSheet Component
 * Modal tipo bottom sheet — estilo Instagram/minimalista
 * Soporta: título, cierre con X, swipe-down handle, contenido personalizado
 */

import React, { useCallback } from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography, shadows } from "@/styles/theme";

interface BottomSheetProps {
  /** Whether the bottom sheet is visible */
  visible: boolean;
  /** Callback when the sheet is dismissed */
  onClose: () => void;
  /** Optional title in the header */
  title?: string;
  /** Whether content should be scrollable */
  scrollable?: boolean;
  /** Maximum height as percentage of screen (0-1), default 0.7 */
  maxHeightRatio?: number;
  /** Whether to show the drag handle indicator */
  showHandle?: boolean;
  /** Whether to show close button */
  showClose?: boolean;
  /** Custom header right element */
  headerRight?: React.ReactNode;
  /** Container style for the content area */
  contentStyle?: ViewStyle;
  /** Sheet content */
  children: React.ReactNode;
}

export function BottomSheet({
  visible,
  onClose,
  title,
  scrollable = false,
  maxHeightRatio = 0.7,
  showHandle = true,
  showClose = true,
  headerRight,
  contentStyle,
  children,
}: BottomSheetProps) {
  const handleBackdropPress = useCallback(() => {
    onClose();
  }, [onClose]);

  const ContentWrapper = scrollable ? ScrollView : View;
  const contentWrapperProps = scrollable
    ? {
        showsVerticalScrollIndicator: false,
        bounces: false,
        contentContainerStyle: [styles.scrollContent, contentStyle],
      }
    : { style: [styles.content, contentStyle] };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback onPress={handleBackdropPress}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.keyboardView}
        pointerEvents="box-none"
      >
        <View
          style={[styles.sheet, { maxHeight: `${maxHeightRatio * 100}%` }]}
        >
          {/* Drag Handle */}
          {showHandle && (
            <View style={styles.handleContainer}>
              <View style={styles.handle} />
            </View>
          )}

          {/* Header */}
          {(title || showClose) && (
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                {showClose && (
                  <TouchableOpacity
                    onPress={onClose}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  >
                    <Ionicons
                      name="close"
                      size={24}
                      color={colors.light.text.primary}
                    />
                  </TouchableOpacity>
                )}
              </View>
              {title && <Text style={styles.title}>{title}</Text>}
              <View style={styles.headerRight}>
                {headerRight || <View style={{ width: 24 }} />}
              </View>
            </View>
          )}

          {/* Content */}
          <ContentWrapper {...(contentWrapperProps as any)}>
            {children}
          </ContentWrapper>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.light.surface.overlay,
  },
  keyboardView: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.light.surface.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    ...shadows.lg,
    overflow: "hidden",
  },
  handleContainer: {
    alignItems: "center",
    paddingTop: spacing[2],
    paddingBottom: spacing[1],
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.light.border.medium,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.light.border.light,
  },
  headerLeft: {
    width: 32,
    alignItems: "flex-start",
  },
  headerRight: {
    width: 32,
    alignItems: "flex-end",
  },
  title: {
    ...typography.variants.h4,
    color: colors.light.text.primary,
    flex: 1,
    textAlign: "center",
  },
  content: {
    padding: spacing[4],
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[8],
  },
});
