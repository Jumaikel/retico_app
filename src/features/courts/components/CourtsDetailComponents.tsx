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
  TextInput,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import {
  Heart,
  Share2,
  MapPin,
  Clock,
  Star,
  User,
  ChevronDown,
  AlertTriangle,
  Phone,
  Users,
  Calendar,
  MessageCircle,
  X,
} from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { VerifiedBadge } from "./VerifiedBadge";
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
  const [modalVisible, setModalVisible] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);
  const listRef = useRef<FlatList<CourtImage>>(null);
  const modalListRef = useRef<FlatList<CourtImage>>(null);

  const hasImages = images.length > 0;
  const dots = useMemo(() => images.slice(0, 5), [images]);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndex(newIndex);
  };

  const onModalScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / width);
    setModalIndex(newIndex);
  };

  const openModal = (imageIndex: number) => {
    setModalIndex(imageIndex);
    setModalVisible(true);
  };

  if (!hasImages) {
    return (
      <View style={styles.carouselContainer}>
        <View style={styles.noImageContainer}>
          <Text style={styles.noImageEmoji}>📷</Text>
          <Text style={styles.noImageText}>Sin imágenes disponibles</Text>
        </View>

        <CourtHeaderActions
          isFavorite={isFavorite}
          onShare={onShare}
          onToggleFavorite={onToggleFavorite}
        />
      </View>
    );
  }

  return (
    <>
      <View style={styles.carouselContainer}>
        <FlatList
          ref={listRef}
          data={images}
          keyExtractor={(it) => String(it.id)}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onScrollEnd}
          renderItem={({ item, index: itemIndex }) => (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => openModal(itemIndex)}
            >
              <Image
                source={{ uri: item.url }}
                style={styles.carouselImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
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

      {/* Modal de galería */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={() => setModalVisible(false)}
          >
            <X size={28} color={colors.light.background.primary} />
          </TouchableOpacity>

          <FlatList
            ref={modalListRef}
            data={images}
            keyExtractor={(it) => String(it.id)}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onModalScrollEnd}
            initialScrollIndex={modalIndex}
            getItemLayout={(data, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            renderItem={({ item }) => (
              <View style={styles.modalImageContainer}>
                <ScrollView
                  maximumZoomScale={3}
                  minimumZoomScale={1}
                  showsVerticalScrollIndicator={false}
                  showsHorizontalScrollIndicator={false}
                >
                  <Image
                    source={{ uri: item.url }}
                    style={styles.modalImage}
                    resizeMode="contain"
                  />
                </ScrollView>
              </View>
            )}
          />

          <View style={styles.modalDotsContainer}>
            {images.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.modalDot,
                  i === modalIndex
                    ? styles.modalDotActive
                    : styles.modalDotInactive,
                ]}
              />
            ))}
          </View>

          <View style={styles.modalCounter}>
            <Text style={styles.modalCounterText}>
              {modalIndex + 1} / {images.length}
            </Text>
          </View>
        </View>
      </Modal>
    </>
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
  verified?: boolean;
  showNeedsRivalBadge?: boolean;
}

export function CourtInfoBlock({
  name,
  address,
  ratingAvg,
  ratingCount,
  verified,
  showNeedsRivalBadge,
}: CourtInfoBlockProps) {
  return (
    <View>
      <View style={styles.infoHeader}>
        <View style={styles.infoTextContainer}>
          <View style={styles.courtNameRow}>
            <Text style={styles.courtName}>{name}</Text>
            {verified && <VerifiedBadge size="md" />}
          </View>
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
// CourtContactCard Component
// ====================================
interface CourtContactCardProps {
  countryCode: string;
  phone: string;
}

export function CourtContactCard({
  countryCode,
  phone,
}: CourtContactCardProps) {
  const formattedPhone = `${countryCode} ${phone}`;

  return (
    <Card style={styles.contactCard}>
      <View style={styles.contactContent}>
        <View style={styles.contactIconContainer}>
          <Phone size={20} color={colors.brand.primary} />
        </View>
        <View style={styles.contactTextContainer}>
          <Text style={styles.contactLabel}>Teléfono</Text>
          <Text style={styles.contactValue}>{formattedPhone}</Text>
        </View>
      </View>
    </Card>
  );
}

// ====================================
// CourtScheduleCard Component
// ====================================
interface CourtScheduleCardProps {
  schedules: CourtSchedule[];
}

const WEEKDAYS = [
  { id: 1, name: "lunes" },
  { id: 2, name: "martes" },
  { id: 3, name: "miércoles" },
  { id: 4, name: "jueves" },
  { id: 5, name: "viernes" },
  { id: 6, name: "sábado" },
  { id: 7, name: "domingo" },
];

export function CourtScheduleCard({ schedules }: CourtScheduleCardProps) {
  const [expanded, setExpanded] = React.useState(false);

  // Obtener el día actual (1-7)
  const currentDay = new Date().getDay() || 7; // 0 = domingo -> 7
  const todaySchedule = schedules.find((s) => s.dayOfWeek === currentDay);

  const formatTime = (time: string) => {
    // Convertir HH:mm:ss a formato HH:mm a.m./p.m.
    const [hours] = time.split(":").map(Number);
    const period = hours >= 12 ? "p.m." : "a.m.";
    const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    return `${displayHours} ${period}`;
  };

  const getStatusText = () => {
    if (!todaySchedule || todaySchedule.active === "NO") {
      return "Cerrado";
    }

    const now = new Date();
    const currentHour = now.getHours();
    const [openHour] = todaySchedule.startTime.split(":").map(Number);
    const [closeHour] = todaySchedule.endTime.split(":").map(Number);

    if (currentHour >= openHour && currentHour < closeHour) {
      return `Abierto · Cierra ${formatTime(todaySchedule.endTime)}`;
    } else if (currentHour < openHour) {
      return `Cerrado · Abre ${formatTime(todaySchedule.startTime)}`;
    } else {
      return "Cerrado";
    }
  };

  const isOpen =
    todaySchedule &&
    todaySchedule.active === "SI" &&
    (() => {
      const now = new Date();
      const currentHour = now.getHours();
      const [openHour] = todaySchedule.startTime.split(":").map(Number);
      const [closeHour] = todaySchedule.endTime.split(":").map(Number);
      return currentHour >= openHour && currentHour < closeHour;
    })();

  return (
    <Card style={styles.scheduleCard}>
      <Pressable
        onPress={() => setExpanded(!expanded)}
        style={styles.scheduleHeader}
      >
        <View style={styles.scheduleHeaderContent}>
          <Clock size={20} color={colors.brand.primary} />
          <View style={styles.scheduleHeaderText}>
            <Text style={styles.scheduleLabel}>Horario</Text>
            <Text
              style={[
                styles.scheduleStatus,
                isOpen ? styles.scheduleOpen : styles.scheduleClosed,
              ]}
            >
              {getStatusText()}
            </Text>
          </View>
        </View>
        <ChevronDown
          size={20}
          color={colors.light.text.secondary}
          style={[styles.chevron, expanded && styles.chevronExpanded]}
        />
      </Pressable>

      {expanded && (
        <View style={styles.scheduleList}>
          {WEEKDAYS.map((day) => {
            const schedule = schedules.find((s) => s.dayOfWeek === day.id);
            const isClosed = !schedule || schedule.active === "NO";
            const isToday = day.id === currentDay;

            return (
              <View
                key={day.id}
                style={[styles.scheduleRow, isToday && styles.scheduleRowToday]}
              >
                <Text
                  style={[
                    styles.scheduleDayName,
                    isToday && styles.scheduleTextToday,
                  ]}
                >
                  {day.name}
                </Text>
                <Text
                  style={[
                    styles.scheduleTime,
                    isToday && styles.scheduleTextToday,
                  ]}
                >
                  {isClosed
                    ? "Cerrado"
                    : `${formatTime(schedule.startTime)} - ${formatTime(schedule.endTime)}`}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </Card>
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

  const formattedDate = useMemo(() => {
    const date = new Date(selectedISO);
    return date.toLocaleDateString("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [selectedISO]);

  return (
    <View style={styles.dateSelectorContainer}>
      <Text style={styles.dateSelectorLabel}>📅 Seleccionar fecha</Text>
      <View style={styles.dateSelectorCard}>
        <View style={styles.dateSelectorInfo}>
          <Text style={styles.selectedDayName}>{dayName}</Text>
          <Text style={styles.selectedDateFormatted}>{formattedDate}</Text>
        </View>
        <DatePickerField
          value={selectedISO}
          onChange={onSelect}
          placeholder="Seleccionar fecha"
          minimumDate={new Date()}
        />
      </View>
    </View>
  );
}

// ====================================
// TimeSlotsGrid Component
// ====================================
interface TimeSlotsGridProps {
  schedules: CourtSchedule[];
  selectedDate: string;
  selectedTimes: string[]; // Array de horas seleccionadas
  onSelect: (times: string[]) => void;
  getReservationsByDate: (date: string) => Promise<
    {
      id: number;
      date: string;
      startTime: string;
      endTime: string;
      status?: string | null;
    }[]
  >;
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

/**
 * Verifica si un slot está reservado por una reserva aceptada
 */
function isTimeSlotReserved(
  slotTime: string,
  reservations: {
    startTime: string;
    endTime: string;
    status?: string | null;
  }[],
): boolean {
  // Convertir el slot a formato comparable (HH:mm)
  const slotHour = parseInt(slotTime.split(":")[0]);

  return reservations.some((reservation) => {
    // Solo bloquear si la reserva está aceptada
    if (reservation.status !== "ACEPTADA") {
      return false;
    }

    const resStartHour = parseInt(reservation.startTime.split(":")[0]);
    const resEndHour = parseInt(reservation.endTime.split(":")[0]);

    // Verificar si el slot está dentro del rango de la reserva
    return slotHour >= resStartHour && slotHour < resEndHour;
  });
}

export function TimeSlotsGrid({
  schedules,
  selectedDate,
  selectedTimes,
  onSelect,
  getReservationsByDate,
}: TimeSlotsGridProps) {
  const [reservations, setReservations] = React.useState<
    { startTime: string; endTime: string; status?: string | null }[]
  >([]);

  // Cargar reservaciones cuando cambia la fecha
  React.useEffect(() => {
    const loadReservations = async () => {
      try {
        const data = await getReservationsByDate(selectedDate);
        setReservations(data);
      } catch (error) {
        console.error("Error loading reservations:", error);
        setReservations([]);
      }
    };

    loadReservations();
  }, [selectedDate, getReservationsByDate]);

  /**
   * Maneja la selección de un horario
   * Permite seleccionar múltiples horas consecutivas
   */
  const handleTimeSelect = (time: string) => {
    if (selectedTimes.length === 0) {
      // Primera selección
      onSelect([time]);
      return;
    }

    // Verificar si ya está seleccionado (deseleccionar)
    if (selectedTimes.includes(time)) {
      const newTimes = selectedTimes.filter((t) => t !== time);
      onSelect(newTimes);
      return;
    }

    // Verificar si es consecutivo
    const timeHour = parseInt(time.split(":")[0]);
    const selectedHours = selectedTimes.map((t) => parseInt(t.split(":")[0]));
    const minHour = Math.min(...selectedHours);
    const maxHour = Math.max(...selectedHours);

    // Solo permitir si es consecutivo (antes o después del rango actual)
    if (timeHour === minHour - 1 || timeHour === maxHour + 1) {
      const newTimes = [...selectedTimes, time].sort();
      onSelect(newTimes);
    } else {
      // Si no es consecutivo, empezar nueva selección
      onSelect([time]);
    }
  };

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

    // Marcar slots reservados como no disponibles
    const slotsWithAvailability = timeSlots.map((slot) => ({
      ...slot,
      available: !isTimeSlotReserved(slot.time, reservations),
    }));

    return { slots: slotsWithAvailability, isClosed: false };
  }, [schedules, selectedDate, reservations]);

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
          const isSelected = selectedTimes.includes(slot.time);
          const disabled = !slot.available;

          return (
            <Pressable
              key={slot.time}
              disabled={disabled}
              onPress={() => handleTimeSelect(slot.time)}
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
// ReservationCommentCard Component
// ====================================
interface ReservationCommentCardProps {
  value: string;
  onChange: (text: string) => void;
  disabled?: boolean;
  hasOffensive?: boolean;
  moderationLoading?: boolean;
}

export function ReservationCommentCard({
  value,
  onChange,
  disabled = false,
  hasOffensive = false,
  moderationLoading = false,
}: ReservationCommentCardProps) {
  return (
    <Card style={[styles.commentCard, disabled && styles.disabledCard]}>
      <Text style={[styles.commentLabel, disabled && styles.disabledText]}>
        Comentario (opcional)
      </Text>
      <Text
        style={[styles.commentDescription, disabled && styles.disabledText]}
      >
        {disabled
          ? "Selecciona un horario primero"
          : "Agrega un mensaje adicional para tu reserva"}
      </Text>
      
      {/* Advertencia de contenido ofensivo */}
      {hasOffensive && (
        <View style={styles.warningBanner}>
          <AlertTriangle size={16} color={colors.semantic.warning.main} />
          <Text style={styles.warningText}>
            Lenguaje inapropiado detectado. Se censurará automáticamente.
          </Text>
        </View>
      )}
      
      <View
        style={[
          styles.commentInputContainer,
          disabled && styles.disabledInput,
          hasOffensive && styles.commentInputWarning,
        ]}
      >
        <TextInput
          style={styles.commentInputText}
          value={value}
          onChangeText={onChange}
          placeholder={
            disabled
              ? "Selecciona un horario primero"
              : "Ej: Traer balón, necesito portero, etc."
          }
          placeholderTextColor={colors.light.text.tertiary}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          editable={!disabled}
        />
        {moderationLoading && (
          <ActivityIndicator
            size="small"
            color={colors.light.text.tertiary}
            style={styles.moderationLoader}
          />
        )}
      </View>
    </Card>
  );
}

// ====================================
// NeedsRivalCard Component
// ====================================
interface NeedsRivalCardProps {
  value: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export function NeedsRivalCard({
  value,
  onToggle,
  disabled = false,
}: NeedsRivalCardProps) {
  return (
    <Card style={[styles.rivalCard, disabled && styles.disabledCard]}>
      <Pressable
        onPress={disabled ? undefined : onToggle}
        style={styles.rivalContent}
        disabled={disabled}
      >
        <View
          style={[
            styles.checkbox,
            value ? styles.checkboxChecked : styles.checkboxUnchecked,
            disabled && styles.checkboxDisabled,
          ]}
        >
          {value && <Text style={styles.checkmark}>✓</Text>}
        </View>

        <View style={styles.rivalTextContainer}>
          <Text style={[styles.rivalTitle, disabled && styles.disabledText]}>
            ¿Necesitas rival?
          </Text>
          <Text
            style={[styles.rivalDescription, disabled && styles.disabledText]}
          >
            {disabled
              ? "Selecciona un horario primero"
              : "Tu reserva se publicará para que otros jugadores o equipos puedan postularse"}
          </Text>
        </View>
      </Pressable>
    </Card>
  );
}

// ====================================
// ChallengeInfoCard Component
// ====================================
interface ChallengeInfoCardProps {
  maxPlayers: number;
  message: string;
  confirmedPlayers: number;
  onMaxPlayersChange: (value: number) => void;
  onMessageChange: (text: string) => void;
  onConfirmedPlayersChange: (value: number) => void;
  userName?: string;
  userAvatar?: string;
  reservationDate?: string;
  reservationTime?: string;
  hasOffensive?: boolean;
  moderationLoading?: boolean;
}

export function ChallengeInfoCard({
  maxPlayers,
  message,
  confirmedPlayers,
  onMaxPlayersChange,
  onMessageChange,
  onConfirmedPlayersChange,
  userName = "Usuario",
  userAvatar,
  reservationDate,
  reservationTime,
  hasOffensive = false,
  moderationLoading = false,
}: ChallengeInfoCardProps) {
  const getInitials = (name: string) => {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <Card style={styles.postCard}>
      {/* Header con avatar y usuario */}
      <View style={styles.postHeader}>
        <View style={styles.postUserInfo}>
          {userAvatar ? (
            <Image source={{ uri: userAvatar }} style={styles.postAvatar} />
          ) : (
            <View style={styles.postAvatarPlaceholder}>
              <Text style={styles.postAvatarText}>{getInitials(userName)}</Text>
            </View>
          )}
          <View style={styles.postUserText}>
            <Text style={styles.postUserName}>{userName}</Text>
            <Text style={styles.postSubtitle}>Busca rival para jugar</Text>
          </View>
        </View>
        <View style={styles.postBadge}>
          <Text style={styles.postBadgeText}>🎯 RETO</Text>
        </View>
      </View>

      {/* Mensaje del reto */}
      <View style={styles.postContent}>
        {/* Advertencia de contenido ofensivo */}
        {hasOffensive && (
          <View style={styles.warningBanner}>
            <AlertTriangle size={16} color={colors.semantic.warning.main} />
            <Text style={styles.warningText}>
              Lenguaje inapropiado detectado. Se censurará automáticamente.
            </Text>
          </View>
        )}
        
        <View style={styles.postMessageContainer}>
          <TextInput
            style={[styles.postMessageInput, hasOffensive && styles.postMessageWarning]}
            value={message}
            onChangeText={onMessageChange}
            placeholder="¿Qué tipo de rival buscas? Cuéntale a la comunidad sobre tu reto..."
            placeholderTextColor={colors.light.text.tertiary}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          {moderationLoading && (
            <ActivityIndicator
              size="small"
              color={colors.light.text.tertiary}
              style={styles.moderationLoader}
            />
          )}
        </View>
      </View>

      {/* Metadata del reto */}
      <View style={styles.postMetadata}>
        {/* Fecha y hora de reserva */}
        {reservationDate && reservationTime && (
          <View style={styles.metadataItem}>
            <Calendar size={18} color={colors.brand.primary} />
            <View style={styles.metadataContent}>
              <Text style={styles.metadataLabel}>Fecha del partido</Text>
              <Text style={styles.metadataValue}>
                {new Date(reservationDate).toLocaleDateString("es-ES", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}{" "}
                • {reservationTime}
              </Text>
            </View>
          </View>
        )}

        {/* Jugadores necesarios */}
        <View style={styles.metadataItem}>
          <Users size={18} color={colors.brand.primary} />
          <View style={styles.metadataContent}>
            <Text style={styles.metadataLabel}>Jugadores necesarios</Text>
            <View style={styles.metadataCounter}>
              <Pressable
                onPress={() => onMaxPlayersChange(Math.max(1, maxPlayers - 1))}
                style={styles.counterButton}
              >
                <Text style={styles.counterButtonText}>-</Text>
              </Pressable>
              <Text style={styles.counterValue}>{maxPlayers}</Text>
              <Pressable
                onPress={() => onMaxPlayersChange(Math.min(20, maxPlayers + 1))}
                style={styles.counterButton}
              >
                <Text style={styles.counterButtonText}>+</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Jugadores confirmados */}
        <View style={styles.metadataItem}>
          <Users size={18} color={colors.semantic.success.main} />
          <View style={styles.metadataContent}>
            <Text style={styles.metadataLabel}>Jugadores confirmados</Text>
            <View style={styles.metadataCounter}>
              <Pressable
                onPress={() =>
                  onConfirmedPlayersChange(Math.max(0, confirmedPlayers - 1))
                }
                style={styles.counterButton}
                disabled={confirmedPlayers === 0}
              >
                <Text style={styles.counterButtonText}>-</Text>
              </Pressable>
              <Text style={styles.counterValue}>{confirmedPlayers}</Text>
              <Pressable
                onPress={() =>
                  onConfirmedPlayersChange(
                    Math.min(maxPlayers, confirmedPlayers + 1),
                  )
                }
                style={styles.counterButton}
                disabled={confirmedPlayers >= maxPlayers}
              >
                <Text style={styles.counterButtonText}>+</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      {/* Footer informativo */}
      <View style={styles.postFooter}>
        <MessageCircle size={16} color={colors.light.text.secondary} />
        <Text style={styles.postFooterText}>
          Tu reto se publicará en el feed para que otros jugadores se postulen
        </Text>
      </View>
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
  totalHours?: number;
  disabled: boolean;
  onReserve: () => void;
  loading?: boolean;
}

export function BottomReserveBar({
  pricePerHour,
  totalHours = 1,
  disabled,
  onReserve,
  loading = false,
}: BottomReserveBarProps) {
  const totalPrice = pricePerHour * totalHours;

  return (
    <View style={styles.bottomBar}>
      <View style={styles.bottomBarContent}>
        <View style={styles.bottomBarPriceContainer}>
          <Text style={styles.bottomBarLabel}>
            {totalHours > 1 ? `Total (${totalHours} horas)` : "Total a pagar"}
          </Text>
          <Text style={styles.bottomBarPrice}>
            ₡{totalPrice.toLocaleString()}
          </Text>
          {totalHours > 1 && (
            <Text style={styles.bottomBarPriceDetail}>
              ₡{pricePerHour.toLocaleString()} × {totalHours}
            </Text>
          )}
        </View>

        <Pressable
          onPress={onReserve}
          disabled={disabled || loading}
          style={[
            styles.reserveButton,
            (disabled || loading) && styles.reserveButtonDisabled,
          ]}
        >
          {loading ? (
            <ActivityIndicator
              size="small"
              color={colors.light.background.primary}
            />
          ) : (
            <Text style={styles.reserveButtonText}>Reservar</Text>
          )}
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
  noImageContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  noImageEmoji: {
    fontSize: 48,
    marginBottom: spacing[2],
    opacity: 0.5,
  },
  noImageText: {
    fontSize: typography.fontSize.base,
    color: colors.light.text.tertiary,
    fontWeight: "500",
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

  // Modal de galería
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.95)",
  },
  modalCloseButton: {
    position: "absolute",
    top: spacing[6],
    right: spacing[4],
    zIndex: 100,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalImageContainer: {
    width,
    height: Dimensions.get("window").height,
    alignItems: "center",
    justifyContent: "center",
  },
  modalImage: {
    width,
    height: Dimensions.get("window").height,
  },
  modalDotsContainer: {
    position: "absolute",
    bottom: spacing[8],
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing[2],
  },
  modalDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  modalDotActive: {
    backgroundColor: colors.light.background.primary,
  },
  modalDotInactive: {
    backgroundColor: "rgba(255, 255, 255, 0.4)",
  },
  modalCounter: {
    position: "absolute",
    bottom: spacing[4],
    left: 0,
    right: 0,
    alignItems: "center",
  },
  modalCounterText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.background.primary,
    fontWeight: "600",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: 12,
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
  courtNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    flexWrap: "wrap",
    marginBottom: spacing[1],
  },
  courtName: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    fontWeight: "700",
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

  // Contact Card
  contactCard: {
    padding: spacing[4],
  },
  contactContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  contactIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${colors.brand.primary}15`,
    alignItems: "center",
    justifyContent: "center",
  },
  contactTextContainer: {
    flex: 1,
  },
  contactLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
    marginBottom: spacing[1],
  },
  contactValue: {
    fontSize: typography.fontSize.base,
    fontWeight: "600",
    color: colors.light.text.primary,
  },

  // Schedule Card
  scheduleCard: {
    padding: spacing[4],
    overflow: "hidden",
  },
  scheduleHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  scheduleHeaderContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    flex: 1,
  },
  scheduleHeaderText: {
    flex: 1,
  },
  scheduleLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
    marginBottom: spacing[1],
  },
  scheduleStatus: {
    fontSize: typography.fontSize.base,
    fontWeight: "600",
  },
  scheduleOpen: {
    color: colors.semantic.success.main,
  },
  scheduleClosed: {
    color: colors.semantic.error.main,
  },
  chevron: {
    transform: [{ rotate: "0deg" }],
  },
  chevronExpanded: {
    transform: [{ rotate: "180deg" }],
  },
  scheduleList: {
    marginTop: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
    paddingTop: spacing[3],
  },
  scheduleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing[2],
  },
  scheduleRowToday: {
    backgroundColor: `${colors.brand.primary}10`,
    marginHorizontal: -spacing[2],
    paddingHorizontal: spacing[2],
    borderRadius: 8,
  },
  scheduleDayName: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.primary,
    textTransform: "capitalize",
  },
  scheduleTime: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  scheduleTextToday: {
    fontWeight: "600",
    color: colors.brand.primary,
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
  dateSelectorContainer: {
    gap: spacing[2],
  },
  dateSelectorLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  dateSelectorCard: {
    backgroundColor: colors.light.background.primary,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.brand.primary + "30",
    padding: spacing[4],
    gap: spacing[3],
  },
  dateSelectorInfo: {
    gap: spacing[1],
  },
  selectedDayName: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.brand.primary,
    textTransform: "capitalize",
  },
  selectedDateFormatted: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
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

  // Reservation Comment Card
  commentCard: {
    padding: spacing[4],
  },
  commentLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  commentDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    marginBottom: spacing[3],
  },
  commentInputContainer: {
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderRadius: spacing.radius.md,
    backgroundColor: colors.light.background.primary,
    minHeight: 80,
  },
  commentInputWarning: {
    borderColor: colors.semantic.warning.main,
    borderWidth: 2,
  },
  commentInputText: {
    fontSize: typography.fontSize.base,
    color: colors.light.text.primary,
    paddingHorizontal: spacing[3],
    paddingTop: spacing[3],
    paddingBottom: spacing[3],
    minHeight: 80,
    textAlignVertical: "top",
  },
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    backgroundColor: colors.semantic.warning.light,
    borderRadius: 8,
    marginBottom: spacing[2],
  },
  warningText: {
    flex: 1,
    fontSize: typography.fontSize.xs,
    color: colors.semantic.warning.dark,
    lineHeight: 16,
  },
  moderationLoader: {
    position: "absolute",
    right: spacing[3],
    top: spacing[3],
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

  // Disabled states
  disabledCard: {
    opacity: 0.5,
  },
  disabledText: {
    color: colors.light.text.tertiary,
  },
  disabledInput: {
    backgroundColor: colors.light.background.tertiary,
  },
  checkboxDisabled: {
    opacity: 0.4,
  },

  // Post Card (Challenge como post de feed)
  postCard: {
    padding: 0,
    overflow: "hidden",
    ...shadows.md,
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing[4],
    paddingBottom: spacing[3],
  },
  postUserInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    flex: 1,
  },
  postAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  postAvatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  postAvatarText: {
    fontSize: typography.fontSize.base,
    fontWeight: "700",
    color: colors.light.background.primary,
  },
  postUserText: {
    flex: 1,
  },
  postUserName: {
    fontSize: typography.fontSize.base,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: 2,
  },
  postSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  postBadge: {
    backgroundColor: `${colors.brand.primary}15`,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: 12,
  },
  postBadgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "700",
    color: colors.brand.primary,
  },
  postContent: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[3],
  },
  postMessageContainer: {
    position: "relative",
  },
  postMessageInput: {
    fontSize: typography.fontSize.base,
    lineHeight: 22,
    color: colors.light.text.primary,
    minHeight: 100,
    textAlignVertical: "top",
  },
  postMessageWarning: {
    borderWidth: 2,
    borderColor: colors.semantic.warning.main,
    borderRadius: 8,
    padding: spacing[3],
    backgroundColor: colors.semantic.warning.light + "20",
  },
  postMetadata: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.background.secondary,
    gap: spacing[3],
  },
  metadataItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  metadataContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metadataLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  metadataValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.brand.primary,
  },
  metadataCounter: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  counterButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  counterButtonText: {
    fontSize: typography.fontSize.lg,
    fontWeight: "600",
    color: colors.light.background.primary,
  },
  counterValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.brand.primary,
    minWidth: 30,
    textAlign: "center",
  },
  postFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: `${colors.brand.primary}05`,
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  postFooterText: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
    flex: 1,
  },

  // Legacy Challenge Card styles (deprecated)
  challengeCard: {
    padding: spacing[4],
    backgroundColor: `${colors.brand.primary}05`,
    borderWidth: 1,
    borderColor: `${colors.brand.primary}20`,
  },
  challengeHeader: {
    marginBottom: spacing[4],
  },
  challengeTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.brand.primary,
    marginBottom: spacing[1],
  },
  challengeSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  challengeField: {
    marginBottom: spacing[4],
  },
  challengeFieldLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  challengeFieldDescription: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
    marginBottom: spacing[2],
  },
  playerCountContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  playerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  playerButtonText: {
    fontSize: typography.fontSize.xl,
    fontWeight: "600",
    color: colors.light.background.primary,
  },
  playerCount: {
    fontSize: typography.fontSize["2xl"],
    fontWeight: "700",
    color: colors.brand.primary,
    minWidth: 40,
    textAlign: "center",
  },
  challengeInputContainer: {
    borderWidth: 1,
    borderColor: colors.light.border.medium,
    borderRadius: 12,
    backgroundColor: colors.light.background.primary,
    minHeight: 80,
  },
  challengeInputText: {
    fontSize: typography.fontSize.base,
    color: colors.light.text.primary,
    padding: spacing[3],
    minHeight: 80,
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
  bottomBarPriceDetail: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
    marginTop: 2,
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
