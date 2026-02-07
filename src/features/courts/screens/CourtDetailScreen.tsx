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
import { CourtDetailSkeleton } from "@/components/ui";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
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
import { useCensorText } from "@/hooks/useCensorText";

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

  // Sistema de moderación de texto
  const {
    censor,
    containsOffensive,
    ready: moderationReady,
    loading: moderationLoading,
  } = useCensorText({
    autoLoad: true,
    languages: ["es", "en"],
  });

  // State
  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));
  const [selectedTimes, setSelectedTimes] = useState<string[]>([]);
  const [reservationComment, setReservationComment] = useState("");
  const [needsRival, setNeedsRival] = useState(false);
  const [challengeData, setChallengeData] = useState({
    maxPlayers: 2,
    message: "",
    confirmedPlayers: 0,
  });
  const [commentModalVisible, setCommentModalVisible] = useState(false);
  const [isEditingComment, setIsEditingComment] = useState(false);

  // Limpiar horarios seleccionados cuando cambia la fecha
  useEffect(() => {
    setSelectedTimes([]);
  }, [selectedDate]);

  // Handlers
  const handleReserve = async () => {
    if (selectedTimes.length === 0) {
      Alert.alert(
        "Selecciona un horario",
        "Por favor selecciona al menos un horario disponible.",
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

    // Verificar si el sistema de moderación está listo
    if (!moderationReady) {
      Alert.alert(
        "Procesando",
        "El sistema de moderación está inicializando. Intenta en un momento.",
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

    // Censurar textos antes de enviar
    let censoredComment = reservationComment;
    let censoredChallengeMessage = challengeData.message;
    const offensiveWords: string[] = [];

    // Censurar comentario de reserva si existe
    if (reservationComment.trim()) {
      const commentResult = censor(reservationComment);
      censoredComment = commentResult.censored;
      if (commentResult.matches.length > 0) {
        offensiveWords.push(...commentResult.matches.map((m) => m.word));
      }
    }

    // Censurar mensaje del reto si existe
    if (needsRival && challengeData.message.trim()) {
      const messageResult = censor(challengeData.message);
      censoredChallengeMessage = messageResult.censored;
      if (messageResult.matches.length > 0) {
        offensiveWords.push(...messageResult.matches.map((m) => m.word));
      }
    }

    // Si hay palabras ofensivas, mostrar confirmación
    if (offensiveWords.length > 0) {
      Alert.alert(
        "Contenido Moderado",
        `Se detectaron ${offensiveWords.length} palabra(s) inapropiada(s) que serán censuradas automáticamente.\n\n¿Deseas continuar con la reserva?`,
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Continuar",
            onPress: async () => {
              await proceedWithReservation(
                censoredComment,
                censoredChallengeMessage,
              );
            },
          },
        ],
      );
      return;
    }

    // Sin contenido ofensivo, proceder normalmente
    await proceedWithReservation(censoredComment, censoredChallengeMessage);
  };

  const proceedWithReservation = async (
    censoredComment: string,
    censoredChallengeMessage: string,
  ) => {
    if (!currentUser || !court) return;

    // Calcular hora de inicio y fin
    const sortedTimes = [...selectedTimes].sort();
    const startTime = sortedTimes[0];
    const lastHour = parseInt(
      sortedTimes[sortedTimes.length - 1].split(":")[0],
    );
    const endTime = `${(lastHour + 1).toString().padStart(2, "0")}:00`;
    const totalHours = sortedTimes.length;

    // Crear la reserva con textos censurados
    const result = await createReservation({
      courtId: court.id,
      bookerId: currentUser.id,
      date: selectedDate,
      startTime,
      endTime,
      pricePerHour: court.pricePerHour,
      comment: censoredComment || undefined,
      needsRival,
      challengeData: needsRival
        ? { ...challengeData, message: censoredChallengeMessage }
        : undefined,
    });

    if (result) {
      const timeRange = `${startTime} - ${endTime}`;
      const totalPrice = court.pricePerHour * totalHours;
      const message = needsRival
        ? `✅ Reserva y reto creados exitosamente\n\n🏟️ Cancha: ${court.name}\n📅 Fecha: ${selectedDate}\n⏰ Horario: ${timeRange}\n🕒 Duración: ${totalHours} ${totalHours === 1 ? "hora" : "horas"}\n💰 Total: ₡${totalPrice.toLocaleString()}\n🎯 Reto: ${challengeData.maxPlayers} jugadores`
        : `✅ Reserva creada exitosamente\n\n🏟️ Cancha: ${court.name}\n📅 Fecha: ${selectedDate}\n⏰ Horario: ${timeRange}\n🕒 Duración: ${totalHours} ${totalHours === 1 ? "hora" : "horas"}\n💰 Total: ₡${totalPrice.toLocaleString()}`;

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
        <ScreenHeader title="Detalle de cancha" onBack={() => router.back()} />
        <CourtDetailSkeleton />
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
            verified={court.verified === "SI"}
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

          {/* Mostrar elementos de reserva solo si no están bloqueadas */}
          {court.blockReservations !== "SI" && (
            <View style={styles.reservationCard}>
              <View style={styles.reservationHeader}>
                <Text style={styles.reservationTitle}>Reservar cancha</Text>
                <Text style={styles.reservationSubtitle}>
                  Selecciona fecha y horarios disponibles
                </Text>
              </View>

              <View style={styles.reservationContent}>
                <DateSelector
                  selectedISO={selectedDate}
                  onSelect={setSelectedDate}
                />

                <TimeSlotsGrid
                  schedules={schedules}
                  selectedDate={selectedDate}
                  selectedTimes={selectedTimes}
                  onSelect={setSelectedTimes}
                  getReservationsByDate={getReservationsByDate}
                />

                <ReservationCommentCard
                  value={reservationComment}
                  onChange={setReservationComment}
                  disabled={selectedTimes.length === 0}
                  hasOffensive={
                    moderationReady &&
                    reservationComment.trim() !== "" &&
                    containsOffensive(reservationComment)
                  }
                  moderationLoading={moderationLoading}
                />

                <NeedsRivalCard
                  value={needsRival}
                  onToggle={() => setNeedsRival((p) => !p)}
                  disabled={selectedTimes.length === 0}
                />
              </View>
            </View>
          )}

          {needsRival && selectedTimes.length > 0 && (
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
              hasOffensive={
                moderationReady &&
                challengeData.message.trim() !== "" &&
                containsOffensive(challengeData.message)
              }
              moderationLoading={moderationLoading}
              userName={
                currentUser
                  ? `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim() ||
                    "Usuario"
                  : "Usuario"
              }
              userAvatar={currentUser?.profilePicture || undefined}
              reservationDate={selectedDate}
              reservationTime={
                selectedTimes.length > 0
                  ? `${selectedTimes[0]} - ${(() => {
                      const lastHour = parseInt(
                        selectedTimes[selectedTimes.length - 1].split(":")[0],
                      );
                      return `${(lastHour + 1).toString().padStart(2, "0")}:00`;
                    })()}`
                  : ""
              }
            />
          )}

          <ReviewsPreview
            comments={comments}
            ratings={ratings}
            onSeeAll={handleSeeAllReviews}
          />
        </View>
      </ScrollView>

      {/* Mostrar barra de reserva solo si no están bloqueadas */}
      {court.blockReservations !== "SI" && (
        <BottomReserveBar
          pricePerHour={court.pricePerHour}
          totalHours={selectedTimes.length}
          disabled={selectedTimes.length === 0 || creatingReservation}
          onReserve={handleReserve}
          loading={creatingReservation}
        />
      )}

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

  // Reservation Card
  reservationCard: {
    backgroundColor: colors.light.background.secondary,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: colors.brand.primary + "20",
  },
  reservationHeader: {
    backgroundColor: colors.brand.primary + "10",
    padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.brand.primary + "20",
  },
  reservationTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.brand.primary,
    marginBottom: spacing[1],
    textAlign: "center",
  },
  reservationSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  reservationContent: {
    padding: spacing[4],
    gap: spacing[4],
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
