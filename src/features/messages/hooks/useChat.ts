/**
 * useChat Hook
 * Gestiona una conversación individual
 */

import { useEffect, useState } from "react";
import type { Attachment, Message, ChatHeader } from "../types";
import { mockMessagesByChatId, mockChats } from "../data/messages.mock";

export function useChat(chatId: string) {
  const [isLoading, setIsLoading] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [header, setHeader] = useState<ChatHeader | null>(null);
  const currentUserId = "9999"; // Mock current user

  useEffect(() => {
    // TODO: Conectar con API real - GET /api/chats/:id/messages
    // TODO: Suscribirse a tiempo real para nuevos mensajes
    setTimeout(() => {
      setMessages(mockMessagesByChatId[chatId] ?? []);
      const chat = mockChats.find((c) => c.id === chatId);
      if (chat) {
        setHeader({
          title: chat.title,
          subtitle: chat.isOnline ? "En línea" : undefined,
          online: chat.isOnline,
          avatarInitials: chat.avatarInitials,
        });
      }
      setIsLoading(false);
    }, 300);
  }, [chatId]);

  const sendTextMessage = (text: string) => {
    const msg: Message = {
      id: Date.now().toString(),
      chatId,
      text,
      type: "text",
      senderId: currentUserId,
      senderName: "Yo",
      createdAt: new Date().toISOString(),
      status: "sent",
    };
    setMessages((prev) => [...prev, msg]);
    // TODO: Enviar a API real - POST /api/messages
  };

  const sendAttachment = (attachment: Attachment) => {
    const msg: Message = {
      id: Date.now().toString(),
      chatId,
      type: attachment.type,
      attachments: [attachment],
      senderId: currentUserId,
      senderName: "Yo",
      createdAt: new Date().toISOString(),
      status: "sent",
    };
    setMessages((prev) => [...prev, msg]);
    // TODO: Subir archivo y enviar mensaje - POST /api/messages/upload
  };

  const loadMore = () => {
    // TODO: Implementar paginación
    console.log("loadMore messages");
  };

  return {
    messages,
    isLoading,
    currentUserId,
    sendTextMessage,
    sendAttachment,
    loadMore,
    chatHeader: header,
  };
}
