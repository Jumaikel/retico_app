/**
 * Court Detail Screen
 * Pantalla de detalle de una cancha con información completa y reserva
 */

import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Alert,
  ActivityIndicator,
  Pressable,
  Share,
  Platform,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MessageSquarePlus, Edit2 } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import {
  CourtImageCarousel,
  CourtInfoBlock,
  CourtContactCard,
  CourtScheduleCard,
  CourtPriceCard,
  DateSelector,
  TimeSlotsGrid,
  ReservationCommentCard,
  NeedsRivalCard,
  ChallengeInfoCard,
  ReviewsPreview,
  BottomReserveBar,
} from "../components/CourtsDetailComponents";
import { CommentModal, type CommentFormData } from "../components/CommentModal";
import { useCourtDetail } from "../hooks/useCourtDetail";
import { useCourtFavorite } from "../hooks/useCourtFavorite";
import { useCreateReservation } from "../hooks/useCreateReservation";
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
    schedules,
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
    getReservationsByDate,
  } = useCourtDetail(id);

  // Calcular conteo de ratings
  const ratingCount = ratings.length;

  // Hook de favoritos
  const { isFavorite, likesCount, toggleFavorite } = useCourtFavorite(
    currentUser?.id,
    id,
  );

  // Hook para crear reservas
  const { createReservation, creating: creatingReservation } =
    useCreateReservation();

  // State
  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));
  const [selectedTime, setSelectedTime] = useState("");
  const [reservationComment, setReservationComment] = useState("");
  const [needsRival, setNeedsRival] = useState(false);
  const [challengeData, setChallengeData] = useState({
    maxPlayers: 2,
    message: "",
    confirmedPlayers: 0,
  });
  const [commentModalVisible, setCommentModalVisible] = useState(false);
  const [isEditingComment, setIsEditingComment] = useState(false);

  // Limpiar horario seleccionado cuando cambia la fecha
  useEffect(() => {
    setSelectedTime("");
  }, [selectedDate]);

  // Handlers
  const handleReserve = async () => {
    if (!selectedTime) {
      Alert.alert(
        "Selecciona un horario",
        "Por favor selecciona un horario disponible.",
      );
      return;
    }

    if (needsRival && !challengeData.message) {
      Alert.alert(
        "Completa el reto",
        "Por favor agrega un mensaje para tu reto.",
      );
      return;
    }

    if (!currentUser) {
      Alert.alert(
        "Inicia sesión",
        "Debes iniciar sesión para realizar una reserva.",
      );
      return;
    }

    if (!court) {
      Alert.alert("Error", "No se encontró la información de la cancha.");
      return;
    }

    // Crear la reserva
    const result = await createReservation({
      courtId: court.id,
      bookerId: currentUser.id,
      date: selectedDate,
      startTime: selectedTime,
      endTime: selectedTime, // Se calculará automáticamente en el hook
      pricePerHour: court.pricePerHour,
      comment: reservationComment || undefined,
      needsRival,
      challengeData: needsRival ? challengeData : undefined,
    });

    if (result) {
      const message = needsRival
        ? `✅ Reserva y reto creados exitosamente\n\n🏟️ Cancha: ${court.name}\n📅 Fecha: ${selectedDate}\n⏰ Hora: ${selectedTime}\n🎯 Reto: ${challengeData.maxPlayers} jugadores`
        : `✅ Reserva creada exitosamente\n\n🏟️ Cancha: ${court.name}\n📅 Fecha: ${selectedDate}\n⏰ Hora: ${selectedTime}`;

      Alert.alert(
        "¡Reserva creada!",
        message +
          "\n\nTu reserva está pendiente de confirmación por el administrador de la cancha.",
        [
          {
            text: "Ver mis reservas",
            onPress: () => router.push("/(app)/(player-tabs)/reservations"),
          },
          { text: "OK", onPress: () => router.back() },
        ],
      );
    }
  };

  const handleShare = async () => {
    if (!court) return;

    try {
      const rating = ratingAverage || 0;
      const message = `🏟️ ${court.name}\n\n📍 ${court.address}\n💰 ₡${court.pricePerHour.toLocaleString()} por hora\n⭐ ${rating.toFixed(1)} (${ratingCount} reseñas)\n\n¡Reserva ahora!`;

      await Share.share(
        {
          message,
          title: `Cancha: ${court.name}`,
          ...(Platform.OS === "ios" && { url: undefined }),
        },
        {
          dialogTitle: "Compartir cancha",
        },
      );
    } catch (error) {
      console.error("Error al compartir:", error);
    }
  };

  const handleToggleFavorite = async () => {
    if (!currentUser) {
      Alert.alert(
        "Inicia sesión",
        "Debes iniciar sesión para agregar favoritos",
      );
      return;
    }

    await toggleFavorite();
  };

  const handleSeeAllReviews = () => {
    if (id) {
      router.push(`/courts/${id}/comments`);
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
          isFavorite={isFavorite}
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

          {/* Likes Count */}
          <View style={styles.likesContainer}>
            <Text style={styles.likesEmoji}>❤️</Text>
            <Text style={styles.likesText}>
              {likesCount} {likesCount === 1 ? "persona" : "personas"} les gusta
              esta cancha
            </Text>
          </View>

          {/* Descripción */}
          {court.description && (
            <View>
              <Text style={styles.descriptionText}>{court.description}</Text>
            </View>
          )}

          {/* Contact and Schedule */}
          <CourtContactCard
            countryCode={court.countryCode}
            phone={court.phone}
          />

          <CourtScheduleCard schedules={schedules} />

          <CourtPriceCard pricePerHour={court.pricePerHour} />

          <DateSelector selectedISO={selectedDate} onSelect={setSelectedDate} />

          <TimeSlotsGrid
            schedules={schedules}
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            onSelect={setSelectedTime}
            getReservationsByDate={getReservationsByDate}
          />

          <ReservationCommentCard
            value={reservationComment}
            onChange={setReservationComment}
            disabled={!selectedTime}
          />

          <NeedsRivalCard
            value={needsRival}
            onToggle={() => setNeedsRival((p) => !p)}
            disabled={!selectedTime}
          />

          {needsRival && selectedTime && (
            <ChallengeInfoCard
              maxPlayers={challengeData.maxPlayers}
              message={challengeData.message}
              confirmedPlayers={challengeData.confirmedPlayers}
              onMaxPlayersChange={(value) =>
                setChallengeData((prev) => ({ ...prev, maxPlayers: value }))
              }
              onMessageChange={(text) =>
                setChallengeData((prev) => ({ ...prev, message: text }))
              }
              onConfirmedPlayersChange={(value) =>
                setChallengeData((prev) => ({
                  ...prev,
                  confirmedPlayers: value,
                }))
              }
              userName={
                currentUser
                  ? `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim() ||
                    "Usuario"
                  : "Usuario"
              }
              userAvatar={currentUser?.profilePicture || undefined}
              reservationDate={selectedDate}
              reservationTime={selectedTime}
            />
          )}

          <ReviewsPreview
            comments={comments}
            ratings={ratings}
            onSeeAll={handleSeeAllReviews}
          />
        </View>
      </ScrollView>

      <BottomReserveBar
        pricePerHour={court.pricePerHour}
        disabled={!selectedTime || creatingReservation}
        onReserve={handleReserve}
        loading={creatingReservation}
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
  descriptionText: {
    fontSize: typography.fontSize.base,
    lineHeight: 24,
    color: colors.light.text.secondary,
  },

  // Likes
  likesContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  likesEmoji: {
    fontSize: 20,
  },
  likesText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    fontWeight: "500",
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
