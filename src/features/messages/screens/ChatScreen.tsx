import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Text,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { AlertCircle } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { ChatHeader } from "../components/ChatHeader";
import { MessageList } from "../components/MessageList";
import { ChatComposerSimple } from "../components/ChatComposerSimple";
import { ChallengeContextCard } from "../components/ChallengeContextCard";
import { ReservationContextCard } from "../components/ReservationContextCard";
import { useChat } from "../hooks/useChat";
import type { ChatType } from "../types/chat.types";

interface ChatScreenProps {
  chatId: string;
  chatType?: ChatType;
  context?: "admin" | "player";
}

export function ChatScreen({
  chatId,
  chatType = "proposals",
  context = "player",
}: ChatScreenProps) {
  const router = useRouter();
  const [messageText, setMessageText] = useState("");
  const [hasCheckedInitialMessage, setHasCheckedInitialMessage] =
    useState(false);

  console.log("ChatScreen props:", { chatId, chatType, context });

  const {
    messages,
    isLoading,
    isSending,
    error,
    sendError,
    currentUserId,
    chatHeader,
    challengeContext,
    reservationContext,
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

  console.log("Contexts:", { challengeContext, reservationContext });
  // Estado de carga inicial
  if (isLoading) {
    return (
      <View style={styles.safe}>
        {chatHeader && (
          <ChatHeader
            title={chatHeader.title}
            subtitle={chatHeader.subtitle}
            avatarInitials={chatHeader.avatarInitials}
            avatarUrl={chatHeader.avatarUrl}
            rating={chatHeader.rating}
            onPressBack={() => router.back()}
          />
        )}
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loadingText}>Cargando mensajes...</Text>
        </View>
      </View>
    );
  }

  // Estado de error
  if (error) {
    return (
      <View style={styles.safe}>
        {chatHeader && (
          <ChatHeader
            title={chatHeader.title}
            subtitle={chatHeader.subtitle}
            avatarInitials={chatHeader.avatarInitials}
            avatarUrl={chatHeader.avatarUrl}
            rating={chatHeader.rating}
            onPressBack={() => router.back()}
          />
        )}
        <View style={styles.centerContainer}>
          <AlertCircle size={48} color={colors.semantic.error.main} />
          <Text style={styles.errorTitle}>Error al cargar mensajes</Text>
          <Text style={styles.errorMessage}>
            {error.message || "Ocurrió un error inesperado"}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.safe}>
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
            avatarUrl={chatHeader.avatarUrl}
            rating={chatHeader.rating}
            onPressBack={() => router.back()}
          />
        )}

        {/* Card de contexto del reto al inicio del chat */}
        {chatType === "proposals" && challengeContext && (
          <ChallengeContextCard
            challengeId={challengeContext.challengeId}
            courtName={challengeContext.courtName}
            date={challengeContext.date}
            sportName={challengeContext.sportName}
            applicationStatus={chatHeader?.applicationStatus}
          />
        )}

        {/* Card de contexto de la reserva al inicio del chat */}
        {chatType === "reservations" && reservationContext && (
          <ReservationContextCard
            reservationId={reservationContext.reservationId}
            courtName={reservationContext.courtName}
            date={reservationContext.date}
            startTime={reservationContext.startTime}
            endTime={reservationContext.endTime}
            sportName={reservationContext.sportName}
            reservationStatus={reservationContext.reservationStatus}
            context={context}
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
    </View>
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
