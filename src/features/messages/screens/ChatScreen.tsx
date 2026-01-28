/**
 * ChatScreen
 * Pantalla de chat individual con datos reales (sin adjuntos)
 */

import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Text,
  ActivityIndicator,
  Pressable,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { AlertCircle, ShieldAlert } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { ChatHeader } from "../components/ChatHeader";
import { MessageList } from "../components/MessageList";
import { ChatComposerSimple } from "../components/ChatComposerSimple";
import { ChallengeContextCard } from "../components/ChallengeContextCard";
import { useChat } from "../hooks/useChat";
import type { ChatType } from "../types/chat.types";

interface ChatScreenProps {
  chatId: string;
  chatType?: ChatType;
}

export function ChatScreen({ chatId, chatType = "proposals" }: ChatScreenProps) {
  const router = useRouter();
  const [messageText, setMessageText] = useState("");
  const [hasCheckedInitialMessage, setHasCheckedInitialMessage] = useState(false);

  const {
    messages,
    isLoading,
    isSending,
    error,
    sendError,
    currentUserId,
    chatHeader,
    challengeContext,
    hasAccess,
    isCheckingAccess,
    sendTextMessage,
    sendInitialMessage,
    clearSendError,
  } = useChat(chatId, chatType);

  // Mostrar alerta de error de envío
  useEffect(() => {
    if (sendError) {
      Alert.alert("Error", sendError, [
        { text: "OK", onPress: clearSendError },
      ]);
    }
  }, [sendError, clearSendError]);

  // Enviar mensaje inicial automático si el chat está vacío
  useEffect(() => {
    if (
      hasAccess &&
      !isLoading &&
      !hasCheckedInitialMessage &&
      messages.length === 0 &&
      challengeContext
    ) {
      setHasCheckedInitialMessage(true);
      // Enviar mensaje inicial automático con contexto del reto
      sendInitialMessage();
    }
  }, [
    hasAccess,
    isLoading,
    hasCheckedInitialMessage,
    messages.length,
    challengeContext,
    sendInitialMessage,
  ]);

  const handleSend = useCallback(async () => {
    const text = messageText.trim();
    if (!text || isSending) return;

    const result = await sendTextMessage(text);
    if (result.success) {
      setMessageText("");
    }
  }, [messageText, isSending, sendTextMessage]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  // Verificando acceso
  if (isCheckingAccess) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loadingText}>Verificando acceso...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Sin acceso al chat
  if (!hasAccess && !isCheckingAccess) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerContainer}>
          <ShieldAlert size={64} color={colors.semantic.error.main} />
          <Text style={styles.errorTitle}>Sin autorización</Text>
          <Text style={styles.errorMessage}>
            No tienes permiso para ver esta conversación
          </Text>
          <Pressable style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backButtonText}>Volver</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Estado de carga inicial
  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        {chatHeader && (
          <ChatHeader
            title={chatHeader.title}
            subtitle={chatHeader.subtitle}
            avatarInitials={chatHeader.avatarInitials}
            onPressBack={handleBack}
          />
        )}
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loadingText}>Cargando mensajes...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Estado de error
  if (error) {
    return (
      <SafeAreaView style={styles.safe}>
        {chatHeader && (
          <ChatHeader
            title={chatHeader.title}
            subtitle={chatHeader.subtitle}
            avatarInitials={chatHeader.avatarInitials}
            onPressBack={handleBack}
          />
        )}
        <View style={styles.centerContainer}>
          <AlertCircle size={48} color={colors.semantic.error.main} />
          <Text style={styles.errorTitle}>Error al cargar mensajes</Text>
          <Text style={styles.errorMessage}>
            {error.message || "Ocurrió un error inesperado"}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        {chatHeader && (
          <ChatHeader
            title={chatHeader.title}
            subtitle={chatHeader.subtitle}
            avatarInitials={chatHeader.avatarInitials}
            onPressBack={handleBack}
          />
        )}

        {/* Card de contexto del reto al inicio del chat */}
        {challengeContext && (
          <ChallengeContextCard
            challengeId={challengeContext.challengeId}
            courtName={challengeContext.courtName}
            date={challengeContext.date}
            sportName={challengeContext.sportName}
            applicationStatus={chatHeader?.applicationStatus}
          />
        )}

        <MessageList messages={messages} currentUserId={currentUserId ?? 0} />

        <ChatComposerSimple
          value={messageText}
          onChangeText={setMessageText}
          onSend={handleSend}
          isSending={isSending}
          placeholder="Escribe un mensaje..."
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing[6],
  },
  loadingText: {
    marginTop: spacing[4],
    fontSize: typography.fontSize.md,
    color: colors.light.text.secondary,
  },
  errorTitle: {
    marginTop: spacing[4],
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
    textAlign: "center",
  },
  errorMessage: {
    marginTop: spacing[2],
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    textAlign: "center",
    maxWidth: 280,
  },
  backButton: {
    marginTop: spacing[5],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[5],
    backgroundColor: colors.brand.primary,
    borderRadius: spacing.radius.md,
  },
  backButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.light.background.primary,
  },
});
