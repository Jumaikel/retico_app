/**
 * Court Comments Screen
 * Comentarios de una cancha con filtrado por fecha
 */

import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Image,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  User,
  Star,
  ChevronDown,
  Filter,
} from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import { useCourtDetail } from "@/features/courts/hooks/useCourtDetail";
import type { CommentWithUser } from "@/features/courts/hooks/useCourtDetail";

type SortOrder = "recent" | "oldest";
type RatingFilter = "all" | "5" | "4+" | "3+" | "2+" | "1+";

/**
 * Calcula el tiempo relativo desde una fecha
 */
function getRelativeTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "Fecha desconocida";

  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Hoy";
  if (diffDays === 1) return "Ayer";
  if (diffDays < 7) return `Hace ${diffDays} días`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `Hace ${weeks} ${weeks === 1 ? "semana" : "semanas"}`;
  }
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `Hace ${months} ${months === 1 ? "mes" : "meses"}`;
  }
  const years = Math.floor(diffDays / 365);
  return `Hace ${years} ${years === 1 ? "año" : "años"}`;
}

/**
 * Obtiene las iniciales de un nombre
 */
function getInitials(firstName?: string, lastName?: string | null): string {
  if (!firstName) return "AN";
  const first = firstName.charAt(0).toUpperCase();
  const last = lastName ? lastName.charAt(0).toUpperCase() : "";
  return first + last;
}

/**
 * Obtiene el rating de un comentario específico buscando por usuario y fecha
 */
function getRatingForComment(
  comment: CommentWithUser,
  ratings: Array<{
    rating: number;
    courtId: number;
    userId?: number | null;
    date?: string | null;
  }>,
): number {
  if (!comment.userId || !comment.date) return 5;

  // Buscar rating del mismo usuario con fecha similar (mismo minuto)
  const commentDate = new Date(comment.date).toISOString().substring(0, 16);
  const userRating = ratings.find(
    (r) =>
      r.userId === comment.userId &&
      r.date &&
      new Date(r.date).toISOString().substring(0, 16) === commentDate,
  );

  return userRating?.rating ?? 5;
}

export default function CourtCommentsScreen() {
  const router = useRouter();
  const { courtId } = useLocalSearchParams<{ courtId?: string }>();
  const id = courtId ? Number(courtId) : null;

  // Estados
  const [sortOrder, setSortOrder] = useState<SortOrder>("recent");
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showRatingMenu, setShowRatingMenu] = useState(false);

  // Cargar comentarios
  const { comments, court, ratings, loading, error } = useCourtDetail(id);

  // Filtrar y ordenar comentarios según la selección
  const filteredAndSortedComments = useMemo(() => {
    // Primero filtrar por rating
    let filtered = comments;

    if (ratingFilter !== "all") {
      filtered = comments.filter((comment) => {
        const commentRating = getRatingForComment(comment, ratings);

        switch (ratingFilter) {
          case "5":
            return commentRating === 5;
          case "4+":
            return commentRating >= 4;
          case "3+":
            return commentRating >= 3;
          case "2+":
            return commentRating >= 2;
          case "1+":
            return commentRating >= 1;
          default:
            return true;
        }
      });
    }

    // Luego ordenar por fecha
    const sorted = [...filtered];
    sorted.sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;

      return sortOrder === "recent" ? dateB - dateA : dateA - dateB;
    });

    return sorted;
  }, [comments, ratings, sortOrder, ratingFilter]);

  const handleBack = () => {
    router.back();
  };

  const toggleSortMenu = () => {
    setShowSortMenu((prev) => !prev);
    setShowRatingMenu(false);
  };

  const toggleRatingMenu = () => {
    setShowRatingMenu((prev) => !prev);
    setShowSortMenu(false);
  };

  const handleSelectSort = (order: SortOrder) => {
    setSortOrder(order);
    setShowSortMenu(false);
  };

  const handleSelectRating = (filter: RatingFilter) => {
    setRatingFilter(filter);
    setShowRatingMenu(false);
  };

  const getRatingFilterLabel = (filter: RatingFilter): string => {
    switch (filter) {
      case "all":
        return "Todas";
      case "5":
        return "5 estrellas";
      case "4+":
        return "4+ estrellas";
      case "3+":
        return "3+ estrellas";
      case "2+":
        return "2+ estrellas";
      case "1+":
        return "1+ estrellas";
      default:
        return "Todas";
    }
  };

  const renderComment = ({ item }: { item: CommentWithUser }) => {
    const isAnonymous = item.anonymous === "SI";
    const user = item.user;
    const displayName = isAnonymous
      ? "Usuario Anónimo"
      : user
        ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}`
        : "Usuario";
    const initials = isAnonymous
      ? "AN"
      : getInitials(user?.firstName, user?.lastName);
    const profilePicture = !isAnonymous ? user?.profilePicture : null;
    const commentRating = getRatingForComment(item, ratings);

    return (
      <Card style={styles.commentCard}>
        <View style={styles.commentContent}>
          {/* Avatar o Imagen */}
          {profilePicture ? (
            <Image
              source={{ uri: profilePicture }}
              style={styles.commentAvatarImage}
            />
          ) : (
            <View
              style={[
                styles.commentAvatar,
                {
                  backgroundColor: isAnonymous
                    ? colors.light.border.medium
                    : colors.brand.primary,
                },
              ]}
            >
              {isAnonymous ? (
                <User size={20} color={colors.light.text.secondary} />
              ) : (
                <Text style={styles.commentAvatarText}>{initials}</Text>
              )}
            </View>
          )}

          <View style={styles.commentTextContainer}>
            <View style={styles.commentHeader}>
              <Text
                style={[
                  styles.commentName,
                  isAnonymous && styles.commentNameAnonymous,
                ]}
              >
                {displayName}
              </Text>
              <View style={styles.commentStars}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={14}
                    color={
                      star <= commentRating
                        ? colors.semantic.warning.main
                        : colors.light.text.tertiary
                    }
                    fill={
                      star <= commentRating
                        ? colors.semantic.warning.main
                        : "transparent"
                    }
                  />
                ))}
              </View>
            </View>
            <Text style={styles.commentText}>{item.text}</Text>
            <Text style={styles.commentDate}>{getRelativeTime(item.date)}</Text>
          </View>
        </View>
      </Card>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>💬</Text>
      <Text style={styles.emptyTitle}>No hay comentarios</Text>
      <Text style={styles.emptyDescription}>
        Sé el primero en dejar un comentario sobre esta cancha
      </Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loadingText}>Cargando comentarios...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !court) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>
            No se pudieron cargar los comentarios
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Comentarios</Text>
          <Text style={styles.headerSubtitle}>{court.name}</Text>
        </View>
      </View>

      {/* Filter Bar */}
      <View style={styles.filterBar}>
        <Text style={styles.commentCount}>
          {filteredAndSortedComments.length} de {comments.length}{" "}
          {comments.length === 1 ? "comentario" : "comentarios"}
        </Text>
        <View style={styles.filterButtons}>
          <Pressable onPress={toggleRatingMenu} style={styles.filterButton}>
            <Filter size={14} color={colors.brand.primary} />
            <Text style={styles.filterButtonText}>
              {getRatingFilterLabel(ratingFilter)}
            </Text>
            <ChevronDown size={14} color={colors.brand.primary} />
          </Pressable>
          <Pressable onPress={toggleSortMenu} style={styles.filterButton}>
            <Text style={styles.filterButtonText}>
              {sortOrder === "recent" ? "Recientes" : "Antiguos"}
            </Text>
            <ChevronDown size={14} color={colors.brand.primary} />
          </Pressable>
        </View>
      </View>

      {/* Rating Filter Menu */}
      {showRatingMenu && (
        <View style={styles.filterMenu}>
          {(["all", "5", "4+", "3+", "2+", "1+"] as RatingFilter[]).map(
            (filter) => (
              <Pressable
                key={filter}
                onPress={() => handleSelectRating(filter)}
                style={[
                  styles.filterMenuItem,
                  ratingFilter === filter && styles.filterMenuItemActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterMenuItemText,
                    ratingFilter === filter && styles.filterMenuItemTextActive,
                  ]}
                >
                  {getRatingFilterLabel(filter)}
                </Text>
              </Pressable>
            ),
          )}
        </View>
      )}

      {/* Sort Menu */}
      {showSortMenu && (
        <View style={styles.filterMenu}>
          <Pressable
            onPress={() => handleSelectSort("recent")}
            style={[
              styles.filterMenuItem,
              sortOrder === "recent" && styles.filterMenuItemActive,
            ]}
          >
            <Text
              style={[
                styles.filterMenuItemText,
                sortOrder === "recent" && styles.filterMenuItemTextActive,
              ]}
            >
              Más recientes
            </Text>
          </Pressable>
          <Pressable
            onPress={() => handleSelectSort("oldest")}
            style={[
              styles.filterMenuItem,
              sortOrder === "oldest" && styles.filterMenuItemActive,
            ]}
          >
            <Text
              style={[
                styles.filterMenuItemText,
                sortOrder === "oldest" && styles.filterMenuItemTextActive,
              ]}
            >
              Más antiguos
            </Text>
          </Pressable>
        </View>
      )}

      {/* Comments List */}
      <FlatList
        data={filteredAndSortedComments}
        renderItem={renderComment}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  backButton: {
    marginRight: spacing[3],
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    marginTop: spacing[1],
  },
  filterBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.background.secondary,
  },
  commentCount: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.light.text.primary,
  },
  filterButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    borderRadius: 6,
    backgroundColor: colors.light.background.primary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  filterButtonText: {
    fontSize: typography.fontSize.xs,
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.medium,
  },
  filterMenu: {
    backgroundColor: colors.light.background.primary,
    marginHorizontal: spacing[4],
    marginTop: spacing[2],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    overflow: "hidden",
  },
  filterMenuItem: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  filterMenuItemActive: {
    backgroundColor: colors.brand.primary + "10",
  },
  filterMenuItemText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.primary,
  },
  filterMenuItemTextActive: {
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  sortButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.medium,
  },
  sortMenu: {
    backgroundColor: colors.light.background.primary,
    marginHorizontal: spacing[4],
    marginTop: spacing[2],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    overflow: "hidden",
  },
  sortMenuItem: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  sortMenuItemActive: {
    backgroundColor: colors.brand.primary + "10",
  },
  sortMenuItemText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.primary,
  },
  sortMenuItemTextActive: {
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  listContent: {
    padding: spacing[4],
  },
  commentCard: {
    padding: spacing[4],
    marginBottom: spacing[3],
  },
  commentContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  commentAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  commentAvatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  commentAvatarText: {
    color: colors.light.background.primary,
    fontWeight: typography.fontWeight.bold,
    fontSize: typography.fontSize.base,
  },
  commentTextContainer: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing[2],
  },
  commentName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.light.text.primary,
  },
  commentNameAnonymous: {
    fontStyle: "italic",
    color: colors.light.text.secondary,
  },
  commentStars: {
    flexDirection: "row",
    gap: 2,
  },
  commentText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },
  commentDate: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.tertiary,
    marginTop: spacing[2],
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[6],
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: spacing[4],
  },
  emptyTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    textAlign: "center",
  },
  emptyDescription: {
    fontSize: typography.fontSize.base,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[6],
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.light.text.secondary,
    marginTop: spacing[3],
  },
  errorText: {
    fontSize: typography.fontSize.base,
    color: colors.semantic.error.main,
    textAlign: "center",
  },
});
