/**
 * useChats Hook
 * Gestiona la lista de chats/conversaciones
 */

import { useEffect, useMemo, useState } from "react";
import type { Chat } from "../types";
import { mockChats } from "../data/messages.mock";

export function useChats() {
  const [isLoading, setIsLoading] = useState(true);
  const [chats, setChats] = useState<Chat[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const load = () => {
    // TODO: Conectar con API real - GET /api/chats
    setIsLoading(true);
    setTimeout(() => {
      setChats(mockChats);
      setIsLoading(false);
    }, 300);
  };

  useEffect(() => {
    load();
  }, []);

  const filteredChats = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return chats.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.lastMessage.toLowerCase().includes(q),
    );
  }, [chats, searchQuery]);

  return {
    chats,
    isLoading,
    searchQuery,
    setSearchQuery,
    filteredChats,
    refresh: load,
  };
}
