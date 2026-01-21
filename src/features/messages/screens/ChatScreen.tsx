/**
 * ChatScreen
 * Pantalla de chat individual con mensajes y compositor
 */

import React, { useState } from "react";
import {
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { colors } from "@/styles/theme";
import { ChatHeader } from "../components/ChatHeader";
import { MessageList } from "../components/MessageList";
import { ChatComposer } from "../components/ChatComposer";
import { AttachmentPickerSheet } from "../components/AttachmentPickerSheet";
import { useChat } from "../hooks/useChat";
import type { Attachment } from "../types";

interface ChatScreenProps {
  chatId: string;
}

export function ChatScreen({ chatId }: ChatScreenProps) {
  const {
    messages,
    currentUserId,
    chatHeader,
    sendTextMessage,
    sendAttachment,
  } = useChat(chatId);

  const [messageText, setMessageText] = useState("");
  const [attachmentSheetOpen, setAttachmentSheetOpen] = useState(false);

  const handleSend = () => {
    if (messageText.trim()) {
      sendTextMessage(messageText.trim());
      setMessageText("");
    }
  };

  const handleAttachment = (attachment: Attachment) => {
    sendAttachment(attachment);
  };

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
            online={chatHeader.online}
            onPressBack={() => {
              // Router ya maneja el back
            }}
          />
        )}

        <MessageList messages={messages} currentUserId={currentUserId} />

        <ChatComposer
          value={messageText}
          onChangeText={setMessageText}
          onSend={handleSend}
          onAttach={() => setAttachmentSheetOpen(true)}
        />

        <AttachmentPickerSheet
          visible={attachmentSheetOpen}
          onClose={() => setAttachmentSheetOpen(false)}
          onPick={handleAttachment}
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
});
