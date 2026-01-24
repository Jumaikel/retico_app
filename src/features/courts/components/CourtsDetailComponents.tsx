/**
 * Court Detail Components
 * Componentes para la vista de detalle de canchas
 */

import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
} from "react-native";
import { Heart, Share2, MapPin, Clock, Star, User } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DatePickerField } from "@/components/ui/DatePickerField";
import type { CourtImage, Amenity } from "../types/courtDetail";
import type { CourtSchedule } from "@/types/entities/court_schedule.entity";
import type { CommentWithUser } from "../hooks/useCourtDetail";

const { width } = Dimensions.get("window");

// ====================================
// CourtHeaderActions Component
// ====================================
interface CourtHeaderActionsProps {
  isFavorite: boolean;
  onShare: () => void;
  onToggleFavorite: () => void;
}

export function CourtHeaderActions({
  isFavorite,
  onShare,
  onToggleFavorite,
}: CourtHeaderActionsProps) {
  return (
    <View style={styles.headerActions}>
      <Pressable onPress={onShare} style={styles.headerActionButton}>
        <Share2 size={20} color={colors.light.text.primary} />
      </Pressable>
      <Pressable onPress={onToggleFavorite} style={styles.headerActionButton}>
        <Heart
          size={20}
          color={
            isFavorite ? colors.semantic.error.main : colors.light.text.primary
          }
          fill={isFavorite ? colors.semantic.error.main : "transparent"}
        />
      </Pressable>
    </View>
  );
}

// ====================================
// CourtImageCarousel Component
// ====================================
interface CourtImageCarouselProps {
  images: CourtImage[];
  isFavorite: boolean;
  onShare: () => void;
  onToggleFavorite: () => void;
}

export function CourtImageCarousel({
  images,
  isFavorite,
  onShare,
  onToggleFavorite,
}: CourtImageCarouselProps) {
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<CourtImage>>(null);

  const dots = useMemo(() => images.slice(0, 5), [images]);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndex(newIndex);
  };

  return (
    <View style={styles.carouselContainer}>
      <FlatList
        ref={listRef}
        data={images}
        keyExtractor={(it) => String(it.id)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        renderItem={({ item }) => (
          <Image
            source={{ uri: item.url }}
            style={styles.carouselImage}
            resizeMode="cover"
          />
        )}
      />

      <CourtHeaderActions
        isFavorite={isFavorite}
        onShare={onShare}
        onToggleFavorite={onToggleFavorite}
      />

      <View style={styles.dotsContainer}>
        {dots.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === index ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

// ====================================
// CourtInfoBlock Component
// ====================================
interface CourtInfoBlockProps {
  name: string;
  address: string;
  ratingAvg: number;
  ratingCount: number;
  showNeedsRivalBadge?: boolean;
}

export function CourtInfoBlock({
  name,
  address,
  ratingAvg,
  ratingCount,
  showNeedsRivalBadge,
}: CourtInfoBlockProps) {
  return (
    <View>
      <View style={styles.infoHeader}>
        <View style={styles.infoTextContainer}>
          <Text style={styles.courtName}>{name}</Text>
          <View style={styles.addressRow}>
            <MapPin size={16} color={colors.light.text.secondary} />
            <Text style={styles.address}>{address}</Text>
          </View>
        </View>

        {showNeedsRivalBadge && (
          <Badge variant="warning" size="sm">
            🔍 Busca rival
          </Badge>
        )}
      </View>

      <View style={styles.ratingRow}>
        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={18}
              color={
                star <= ratingAvg
                  ? colors.semantic.warning.main
                  : colors.light.text.tertiary
              }
              fill={
                star <= ratingAvg ? colors.semantic.warning.main : "transparent"
              }
            />
          ))}
        </View>
        <Text style={styles.ratingText}>
          {ratingAvg.toFixed(1)} ({ratingCount} reseñas)
        </Text>
      </View>
    </View>
  );
}

// ====================================
// CourtPriceCard Component
// ====================================
interface CourtPriceCardProps {
  pricePerHour: number;
}

export function CourtPriceCard({ pricePerHour }: CourtPriceCardProps) {
  return (
    <Card style={styles.priceCard}>
      <View style={styles.priceContent}>
        <View>
          <Text style={styles.priceLabel}>Precio por hora</Text>
          <Text style={styles.priceValue}>
            ₡{pricePerHour.toLocaleString()}
          </Text>
        </View>
        <Text style={styles.priceEmoji}>💰</Text>
      </View>
    </Card>
  );
}

// ====================================
// DateSelector Component
// ====================================
interface DateSelectorProps {
  selectedISO: string;
  onSelect: (iso: string) => void;
}

export function DateSelector({ selectedISO, onSelect }: DateSelectorProps) {
  const dayName = useMemo(() => {
    const date = new Date(selectedISO);
    return date.toLocaleDateString("es-ES", { weekday: "long" });
  }, [selectedISO]);

  return (
    <View>
      <DatePickerField
        label="Fecha de reserva"
        value={selectedISO}
        onChange={onSelect}
        placeholder="Seleccionar fecha"
        minimumDate={new Date()}
      />
      <Text style={styles.selectedDayName}>{dayName}</Text>
    </View>
  );
}

// ====================================
// TimeSlotsGrid Component
// ====================================
interface TimeSlotsGridProps {
  schedules: CourtSchedule[];
  selectedDate: string;
  selectedTime: string;
  onSelect: (time: string) => void;
}

/**
 * Genera slots de tiempo de 1 hora desde startTime hasta endTime
 */
function generateTimeSlots(
  startTime: string,
  endTime: string,
): { time: string; available: boolean }[] {
  const slots: { time: string; available: boolean }[] = [];

  // Parse start and end times (formato HH:mm:ss)
  const [startHour] = startTime.split(":").map(Number);
  const [endHour] = endTime.split(":").map(Number);

  // Generar slots de 1 hora
  for (let hour = startHour; hour < endHour; hour++) {
    const timeStr = `${hour.toString().padStart(2, "0")}:00`;
    slots.push({ time: timeStr, available: true });
  }

  return slots;
}

export function TimeSlotsGrid({
  schedules,
  selectedDate,
  selectedTime,
  onSelect,
}: TimeSlotsGridProps) {
  const { slots, isClosed } = useMemo(() => {
    // Obtener el día de la semana (1-7, donde 1 = Lunes)
    const date = new Date(selectedDate);
    const dayOfWeek = date.getDay(); // 0 = Domingo, 1 = Lunes, ...
    const adjustedDay = dayOfWeek === 0 ? 7 : dayOfWeek; // Convertir 0 a 7

    // Buscar el schedule para ese día
    const daySchedule = schedules.find((s) => s.dayOfWeek === adjustedDay);

    // Si no hay schedule o está inactivo, la cancha está cerrada
    if (!daySchedule || daySchedule.active === "NO") {
      return { slots: [], isClosed: true };
    }

    // Generar slots de tiempo
    const timeSlots = generateTimeSlots(
      daySchedule.startTime,
      daySchedule.endTime,
    );

    return { slots: timeSlots, isClosed: false };
  }, [schedules, selectedDate]);

  if (isClosed) {
    return (
      <View>
        <View style={styles.sectionHeader}>
          <Clock size={18} color={colors.brand.primary} />
          <Text style={styles.sectionTitle}>Horarios disponibles</Text>
        </View>
        <Card style={styles.closedCard}>
          <Text style={styles.closedEmoji}>🚫</Text>
          <Text style={styles.closedTitle}>Cancha cerrada</Text>
          <Text style={styles.closedDescription}>
            La cancha no está disponible este día. Por favor selecciona otra
            fecha.
          </Text>
        </Card>
      </View>
    );
  }

  return (
    <View>
      <View style={styles.sectionHeader}>
        <Clock size={18} color={colors.brand.primary} />
        <Text style={styles.sectionTitle}>Horarios disponibles</Text>
      </View>

      <View style={styles.timeSlotsGrid}>
        {slots.map((slot) => {
          const isSelected = selectedTime === slot.time;
          const disabled = !slot.available;

          return (
            <Pressable
              key={slot.time}
              disabled={disabled}
              onPress={() => onSelect(slot.time)}
              style={[
                styles.timeSlotButton,
                disabled
                  ? styles.timeSlotDisabled
                  : isSelected
                    ? styles.timeSlotSelected
                    : styles.timeSlotDefault,
              ]}
            >
              <Text
                style={[
                  styles.timeSlotText,
                  disabled
                    ? styles.timeSlotTextDisabled
                    : isSelected
                      ? styles.timeSlotTextSelected
                      : styles.timeSlotTextDefault,
                ]}
              >
                {slot.time}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ====================================
// NeedsRivalCard Component
// ====================================
interface NeedsRivalCardProps {
  value: boolean;
  onToggle: () => void;
}

export function NeedsRivalCard({ value, onToggle }: NeedsRivalCardProps) {
  return (
    <Card style={styles.rivalCard}>
      <Pressable onPress={onToggle} style={styles.rivalContent}>
        <View
          style={[
            styles.checkbox,
            value ? styles.checkboxChecked : styles.checkboxUnchecked,
          ]}
        >
          {value && <Text style={styles.checkmark}>✓</Text>}
        </View>

        <View style={styles.rivalTextContainer}>
          <Text style={styles.rivalTitle}>¿Necesitas rival?</Text>
          <Text style={styles.rivalDescription}>
            Tu reserva se publicará para que otros jugadores o equipos puedan
            postularse
          </Text>
        </View>
      </Pressable>
    </Card>
  );
}

// ====================================
// AmenitiesGrid Component
// ====================================
const DEFAULT_AMENITIES: Amenity[] = [
  { icon: "🅿️", label: "Estacionamiento" },
  { icon: "🚿", label: "Vestidores" },
  { icon: "💡", label: "Iluminación" },
  { icon: "🥤", label: "Cafetería" },
];

interface AmenitiesGridProps {
  amenities?: Amenity[];
}

export function AmenitiesGrid({ amenities }: AmenitiesGridProps) {
  const items = amenities ?? DEFAULT_AMENITIES;

  return (
    <View>
      <Text style={styles.amenitiesTitle}>Servicios</Text>
      <View style={styles.amenitiesGrid}>
        {items.map((it) => (
          <View key={it.label} style={styles.amenityItem}>
            <Text style={styles.amenityIcon}>{it.icon}</Text>
            <Text style={styles.amenityLabel}>{it.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ====================================
// ReviewsPreview Component
// ====================================
interface ReviewsPreviewProps {
  comments: CommentWithUser[];
  ratings: {
    rating: number;
    courtId: number;
    userId?: number | null;
    date?: string | null;
  }[];
  onSeeAll: () => void;
}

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
  ratings: {
    rating: number;
    courtId: number;
    userId?: number | null;
    date?: string | null;
  }[],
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

export function ReviewsPreview({
  comments,
  ratings,
  onSeeAll,
}: ReviewsPreviewProps) {
  // Mostrar solo los últimos 2 comentarios
  const recentComments = comments.slice(0, 2);

  if (recentComments.length === 0) {
    return (
      <View>
        <View style={styles.reviewsHeader}>
          <Text style={styles.reviewsTitle}>Reseñas recientes</Text>
        </View>
        <Card style={styles.emptyReviewsCard}>
          <Text style={styles.emptyReviewsText}>
            No hay comentarios aún. ¡Sé el primero en comentar!
          </Text>
        </Card>
      </View>
    );
  }

  return (
    <View>
      <View style={styles.reviewsHeader}>
        <Text style={styles.reviewsTitle}>Reseñas recientes</Text>
        <Pressable onPress={onSeeAll}>
          <Text style={styles.reviewsSeeAll}>Ver todas</Text>
        </Pressable>
      </View>

      <View style={styles.reviewsList}>
        {recentComments.map((comment) => {
          const isAnonymous = comment.anonymous === "SI";
          const user = comment.user;
          const displayName = isAnonymous
            ? "Usuario Anónimo"
            : user
              ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}`
              : "Usuario";
          const initials = isAnonymous
            ? "AN"
            : getInitials(user?.firstName, user?.lastName);
          const profilePicture = !isAnonymous ? user?.profilePicture : null;
          const commentRating = getRatingForComment(comment, ratings);

          return (
            <Card key={comment.id} style={styles.reviewCard}>
              <View style={styles.reviewContent}>
                {/* Avatar o Imagen */}
                {profilePicture ? (
                  <Image
                    source={{ uri: profilePicture }}
                    style={styles.reviewAvatarImage}
                  />
                ) : (
                  <View
                    style={[
                      styles.reviewAvatar,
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
                      <Text style={styles.reviewAvatarText}>{initials}</Text>
                    )}
                  </View>
                )}

                <View style={styles.reviewTextContainer}>
                  <View style={styles.reviewHeader}>
                    <Text
                      style={[
                        styles.reviewName,
                        isAnonymous && styles.reviewNameAnonymous,
                      ]}
                    >
                      {displayName}
                    </Text>
                    <View style={styles.reviewStars}>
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
                  <Text style={styles.reviewText}>{comment.text}</Text>
                  <Text style={styles.reviewDate}>
                    {getRelativeTime(comment.date)}
                  </Text>
                </View>
              </View>
            </Card>
          );
        })}
      </View>
    </View>
  );
}

// ====================================
// BottomReserveBar Component
// ====================================
interface BottomReserveBarProps {
  pricePerHour: number;
  disabled: boolean;
  onReserve: () => void;
}

export function BottomReserveBar({
  pricePerHour,
  disabled,
  onReserve,
}: BottomReserveBarProps) {
  return (
    <View style={styles.bottomBar}>
      <View style={styles.bottomBarContent}>
        <View style={styles.bottomBarPriceContainer}>
          <Text style={styles.bottomBarLabel}>Total a pagar</Text>
          <Text style={styles.bottomBarPrice}>
            ₡{pricePerHour.toLocaleString()}
          </Text>
        </View>

        <Pressable
          onPress={onReserve}
          disabled={disabled}
          style={[
            styles.reserveButton,
            disabled && styles.reserveButtonDisabled,
          ]}
        >
          <Text style={styles.reserveButtonText}>Reservar</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ====================================
// Styles
// ====================================
const styles = StyleSheet.create({
  // Header Actions
  headerActions: {
    position: "absolute",
    top: spacing[4],
    right: spacing[4],
    flexDirection: "row",
    gap: spacing[2],
    zIndex: 10,
  },
  headerActionButton: {
    width: 40,
    height: 40,
    backgroundColor: colors.light.background.primary,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.md,
  },

  // Carousel
  carouselContainer: {
    position: "relative",
    height: 256,
    backgroundColor: colors.light.background.secondary,
  },
  carouselImage: {
    width,
    height: 256,
  },
  dotsContainer: {
    position: "absolute",
    bottom: spacing[4],
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing[2],
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    backgroundColor: colors.light.background.primary,
  },
  dotInactive: {
    backgroundColor: "rgba(255, 255, 255, 0.5)",
  },

  // Court Info
  infoHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: spacing[2],
  },
  infoTextContainer: {
    flex: 1,
    paddingRight: spacing[3],
  },
  courtName: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    fontWeight: "700",
    marginBottom: spacing[1],
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  address: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    marginTop: spacing[3],
  },
  starsContainer: {
    flexDirection: "row",
    gap: 2,
  },
  ratingText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },

  // Price Card
  priceCard: {
    padding: spacing[4],
  },
  priceContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  priceLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    marginBottom: spacing[1],
  },
  priceValue: {
    fontSize: typography.fontSize["2xl"],
    fontWeight: "700",
    color: colors.brand.primary,
  },
  priceEmoji: {
    fontSize: 40,
  },

  // Section Headers
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  sectionTitle: {
    ...typography.variants.button,
    color: colors.light.text.primary,
    fontWeight: "700",
  },

  // Date Selector
  selectedDayName: {
    fontSize: typography.fontSize.base,
    fontWeight: "600",
    color: colors.brand.primary,
    textTransform: "capitalize",
    marginTop: spacing[2],
  },

  // Time Slots
  timeSlotsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
  },
  closedCard: {
    padding: spacing[6],
    alignItems: "center",
  },
  closedEmoji: {
    fontSize: 48,
    marginBottom: spacing[3],
  },
  closedTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  closedDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  timeSlotButton: {
    width: "23%",
    paddingVertical: spacing[3],
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  timeSlotDefault: {
    backgroundColor: colors.light.background.primary,
    borderColor: colors.light.border.light,
  },
  timeSlotSelected: {
    backgroundColor: colors.semantic.success.main,
    borderColor: colors.semantic.success.main,
  },
  timeSlotDisabled: {
    backgroundColor: colors.light.background.secondary,
    borderColor: colors.light.background.secondary,
  },
  timeSlotText: {
    fontWeight: "600",
  },
  timeSlotTextDefault: {
    color: colors.light.text.primary,
  },
  timeSlotTextSelected: {
    color: colors.light.background.primary,
  },
  timeSlotTextDisabled: {
    color: colors.light.text.tertiary,
  },

  // Needs Rival Card
  rivalCard: {
    padding: spacing[4],
  },
  rivalContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxUnchecked: {
    backgroundColor: colors.light.background.primary,
    borderColor: colors.light.border.medium,
  },
  checkboxChecked: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  checkmark: {
    color: colors.light.background.primary,
    fontWeight: "700",
  },
  rivalTextContainer: {
    flex: 1,
  },
  rivalTitle: {
    ...typography.variants.button,
    color: colors.light.text.primary,
    fontWeight: "600",
    marginBottom: spacing[1],
  },
  rivalDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },

  // Amenities
  amenitiesTitle: {
    ...typography.variants.button,
    color: colors.light.text.primary,
    fontWeight: "700",
    marginBottom: spacing[3],
  },
  amenitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[3],
  },
  amenityItem: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  amenityIcon: {
    fontSize: 24,
  },
  amenityLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.primary,
  },

  // Reviews
  reviewsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing[3],
  },
  reviewsTitle: {
    ...typography.variants.button,
    color: colors.light.text.primary,
    fontWeight: "700",
  },
  reviewsSeeAll: {
    fontSize: typography.fontSize.sm,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  reviewsList: {
    gap: spacing[3],
  },
  reviewCard: {
    padding: spacing[4],
  },
  reviewContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewAvatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  reviewAvatarText: {
    color: colors.light.background.primary,
    fontWeight: "700",
  },
  reviewTextContainer: {
    flex: 1,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing[1],
  },
  reviewName: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  reviewNameAnonymous: {
    fontStyle: "italic",
    color: colors.light.text.secondary,
  },
  reviewStars: {
    flexDirection: "row",
    gap: 2,
  },
  reviewText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  reviewDate: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
    marginTop: spacing[2],
  },
  emptyReviewsCard: {
    padding: spacing[6],
    alignItems: "center",
  },
  emptyReviewsText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    textAlign: "center",
  },

  // Bottom Bar
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.light.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
    padding: spacing[4],
  },
  bottomBarContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  bottomBarPriceContainer: {
    flex: 1,
  },
  bottomBarLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
  },
  bottomBarPrice: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.brand.primary,
  },
  reserveButton: {
    backgroundColor: colors.brand.primary,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[6],
    borderRadius: 8,
  },
  reserveButtonDisabled: {
    backgroundColor: colors.light.text.tertiary,
  },
  reserveButtonText: {
    ...typography.variants.button,
    color: colors.light.background.primary,
    fontWeight: "600",
  },
});
