/**
 * Court Detail Screen
 * Pantalla de detalle de una cancha con información completa y reserva
 */

import React, { useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Alert,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MessageSquarePlus, Edit2, Trash2 } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import {
  CourtImageCarousel,
  CourtInfoBlock,
  CourtPriceCard,
  DateSelector,
  TimeSlotsGrid,
  NeedsRivalCard,
  AmenitiesGrid,
  ReviewsPreview,
  BottomReserveBar,
} from "../components/CourtsDetailComponents";
import { CommentModal, type CommentFormData } from "../components/CommentModal";
import { mockTimeSlots } from "../constants/courtDetailMocks";
import { useCourtDetail } from "../hooks/useCourtDetail";
import { useAuthStore } from "@/store/authStore";
import { toISODate } from "../utils/date";

export default function CourtDetailScreen() {
  const router = useRouter();
  const { courtId } = useLocalSearchParams<{ courtId?: string }>();
  const id = courtId ? Number(courtId) : null;
  const currentUser = useAuthStore((state) => state.user);

  // Cargar datos reales de la cancha
  const {
    court,
    images,
    ratings,
    ratingAverage,
    comments,
    userComment,
    userRating,
    loading,
    error,
    submitting,
    createComment,
    updateComment,
    deleteComment,
  } = useCourtDetail(id);

  // Calcular conteo de ratings
  const ratingCount = ratings.length;

  // State
  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));
  const [selectedTime, setSelectedTime] = useState("");
  const [needsRival, setNeedsRival] = useState(false);
  const [commentModalVisible, setCommentModalVisible] = useState(false);
  const [isEditingComment, setIsEditingComment] = useState(false);

  // Handlers
  const handleReserve = () => {
    if (!selectedTime) {
      Alert.alert(
        "Selecciona un horario",
        "Por favor selecciona un horario disponible.",
      );
      return;
    }

    // TODO: Implementar lógica de reserva
    console.log("Reservar:", {
      courtId: id,
      date: selectedDate,
      time: selectedTime,
      needsRival,
    });

    Alert.alert(
      "Reserva solicitada",
      `Cancha: ${court?.name}\nFecha: ${selectedDate}\nHora: ${selectedTime}`,
      [{ text: "OK", onPress: () => router.back() }],
    );
  };

  const handleShare = () => {
    console.log("Compartir cancha:", id);
    // TODO: Implementar lógica de compartir
  };

  const handleToggleFavorite = () => {
    console.log("Toggle favorito:", id);
    // TODO: Implementar lógica de favoritos
  };

  const handleSeeAllReviews = () => {
    if (id) {
      router.push(`/courts/${id}-comments`);
    }
  };

  const handleAddComment = () => {
    if (!currentUser) {
      Alert.alert("Inicia sesión", "Debes iniciar sesión para comentar");
      return;
    }
    setIsEditingComment(false);
    setCommentModalVisible(true);
  };

  const handleEditComment = () => {
    if (!userComment) return;
    setIsEditingComment(true);
    setCommentModalVisible(true);
  };

  const handleDeleteComment = () => {
    if (!userComment) return;
    deleteComment(userComment.id);
  };

  const handleSubmitComment = async (data: CommentFormData) => {
    if (isEditingComment && userComment) {
      await updateComment(
        userComment.id,
        data.text,
        data.anonymous,
        data.rating,
      );
    } else {
      await createComment(data.text, data.anonymous, data.rating);
    }
    setCommentModalVisible(false);
  };

  const showCommentOptions = () => {
    if (!userComment) return;

    Alert.alert("Tu comentario", "¿Qué deseas hacer?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Editar",
        onPress: handleEditComment,
      },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: handleDeleteComment,
      },
    ]);
  };

  // Loading state
  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loadingText}>Cargando cancha...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error or not found state
  if (error || !court) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundEmoji}>🏟️</Text>
          <Text style={styles.notFoundTitle}>Cancha no encontrada</Text>
          <Text style={styles.notFoundDescription}>
            La cancha que buscas no existe o ha sido eliminada
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <CourtImageCarousel
          images={images}
          onShare={handleShare}
          onToggleFavorite={handleToggleFavorite}
        />

        <View style={styles.contentContainer}>
          <CourtInfoBlock
            name={court.name}
            address={court.address}
            ratingAvg={ratingAverage || 0}
            ratingCount={ratingCount}
            showNeedsRivalBadge={false}
          />

          <CourtPriceCard pricePerHour={court.pricePerHour} />

          <DateSelector
            selectedISO={selectedDate}
            onSelect={setSelectedDate}
            daysAhead={10}
          />

          <TimeSlotsGrid
            slots={mockTimeSlots}
            selectedTime={selectedTime}
            onSelect={setSelectedTime}
          />

          <NeedsRivalCard
            value={needsRival}
            onToggle={() => setNeedsRival((p) => !p)}
          />
          <ReviewsPreview
            comments={comments}
            ratings={ratings}
            onSeeAll={handleSeeAllReviews}
          />
        </View>
      </ScrollView>

      <BottomReserveBar
        pricePerHour={court.pricePerHour}
        disabled={!selectedTime}
        onReserve={handleReserve}
      />

      {/* Floating Comment Button */}
      {currentUser && (
        <Pressable
          style={styles.floatingCommentButton}
          onPress={userComment ? showCommentOptions : handleAddComment}
        >
          {userComment ? (
            <Edit2 size={24} color={colors.light.background.primary} />
          ) : (
            <MessageSquarePlus
              size={24}
              color={colors.light.background.primary}
            />
          )}
        </Pressable>
      )}

      {/* Comment Modal */}
      <CommentModal
        visible={commentModalVisible}
        onClose={() => setCommentModalVisible(false)}
        onSubmit={handleSubmitComment}
        isEditing={isEditingComment}
        submitting={submitting}
        initialData={
          isEditingComment && userComment
            ? {
                text: userComment.text,
                anonymous: userComment.anonymous === "SI",
                rating: userRating?.rating || 5,
              }
            : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100, // Space for bottom bar
  },
  contentContainer: {
    padding: spacing[4],
    gap: spacing[4],
  },

  // Center Container (Loading/Error)
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[6],
  },
  loadingText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginTop: spacing[3],
  },

  // Not Found State
  notFoundContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[6],
  },
  notFoundEmoji: {
    fontSize: 64,
    marginBottom: spacing[4],
  },
  notFoundTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    textAlign: "center",
  },
  notFoundDescription: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },

  // Floating Comment Button
  floatingCommentButton: {
    position: "absolute",
    bottom: 120, // Above the bottom bar
    right: spacing[4],
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "***REMOVED***000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
});
