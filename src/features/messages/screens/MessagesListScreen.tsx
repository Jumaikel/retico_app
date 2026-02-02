/**
 * MessagesListScreen
 * Pantalla principal de mensajes/inbox con datos reales
 */

import React, { useCallback } from "react";
import {
  View,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  Text,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { AlertCircle, RefreshCw } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";
import { ChatList } from "../components/ChatList";
import { SearchInput } from "../components/SearchInput";
import { EmptyInboxState } from "../components/EmptyInboxState";
import { useChats } from "../hooks/useChats";
import type { ChatListItem, ChatType } from "../types/chat.types";

interface MessagesListScreenProps {
  chatType?: ChatType;
}

export function MessagesListScreen({
  chatType = "proposals",
}: MessagesListScreenProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const {
    filteredChats,
    searchQuery,
    setSearchQuery,
    isLoading,
    isRefetching,
    error,
    refresh,
  } = useChats({ chatType });

  const handlePressChat = useCallback(
    (chat: ChatListItem) => {
      // Navegar al chat usando el applicationId (chatId)
      router.push(`/(app)/(player-tabs)/messages/${chat.chatId}`);
    },
    [router],
  );

  const handleRetry = useCallback(() => {
    refresh();
  }, [refresh]);

  // Estado de carga inicial
  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loadingText}>Cargando conversaciones...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Estado de error
  if (error) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerContainer}>
          <AlertCircle size={48} color={colors.semantic.error.main} />
          <Text style={styles.errorTitle}>Error al cargar mensajes</Text>
          <Text style={styles.errorMessage}>
            {error.message || "Ocurrió un error inesperado"}
          </Text>
          <Pressable style={styles.retryButton} onPress={handleRetry}>
            <RefreshCw size={18} color={colors.light.background.primary} />
            <Text style={styles.retryText}>Reintentar</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Usuario no autenticado
  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorTitle}>Inicia sesión</Text>
          <Text style={styles.errorMessage}>
            Debes iniciar sesión para ver tus mensajes
          </Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text style={styles.retryText}>Iniciar sesión</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.searchWrapper}>
          <SearchInput value={searchQuery} onChangeText={setSearchQuery} />
        </View>

        {filteredChats.length === 0 ? (
          <EmptyInboxState />
        ) : (
          <ChatList
            chats={filteredChats}
            onPressItem={handlePressChat}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={refresh}
                colors={[colors.brand.primary]}
                tintColor={colors.brand.primary}
              />
            }
          />
        )}
      </View>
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
  searchWrapper: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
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
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginTop: spacing[5],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[5],
    backgroundColor: colors.brand.primary,
    borderRadius: spacing.radius.md,
  },
  retryText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.light.background.primary,
  },
});
