/**
 * ReservationDetailScreen
 * Pantalla unificada de detalles de reservación para admin y jugador
 */

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  RefreshControl,
  Alert,
  Modal,
  TextInput,
  TouchableOpacity,
  Share,
  Platform,
  Linking,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Share2 } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { useReservationFullDetail } from "../hooks/useReservationFullDetail";
import { usePlayerRatingByReservation } from "../hooks/usePlayerRatingByReservation";
import { ReservationsRepositoryImpl } from "@/datasources/repositories/reservations.repository.impl";
import { ReservationStatus } from "@/types/enums/ReservationStatus";
import { useAuthStore } from "@/store/authStore";
import {
  ReservationStatusBadge,
  DateTimeInfoCard,
  CourtInfoCard,
  UserInfoCard,
  PriceInfoCard,
  CommentInfoCard,
  ChallengeInfoCard,
  ActionButtons,
  NeedsRivalBadge,
} from "../components/ReservationDetailComponents";

const reservationsRepo = new ReservationsRepositoryImpl();

export default function ReservationDetailScreen() {
  const router = useRouter();
  const { reservationId, id } = useLocalSearchParams<{
    reservationId?: string;
    id?: string;
  }>();
  const user = useAuthStore((state) => state.user);

  // Normalizar el ID (puede venir como 'id' o 'reservationId')
  const normalizedId = id || reservationId;
  const { data, isLoading, error, refresh } =
    useReservationFullDetail(normalizedId);

  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedStatus, setSelectedStatus] =
    useState<ReservationStatus | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");

  // Determinar el rol del usuario (admin si roleId es 2 o 3, player si es 1)
  const userRole: "admin" | "player" =
    user?.roleId === 2 || user?.roleId === 3 ? "admin" : "player";

  // Hook para calificación del jugador (solo para admins)
  const { createRating } = usePlayerRatingByReservation({
    userId: data?.booker.id,
    reservationId: data?.reservation.id,
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handleAccept = async () => {
    if (!data?.reservation.id) return;

    try {
      setActionLoading(true);
      await reservationsRepo.updateStatus(
        data.reservation.id,
        ReservationStatus.ACCEPTED,
      );
      await refresh();
      Alert.alert("Éxito", "Reserva aceptada correctamente");
    } catch (err) {
      console.error("Error accepting reservation:", err);
      Alert.alert("Error", "No se pudo aceptar la reserva");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!data?.reservation.id) return;

    Alert.alert(
      "Rechazar Reserva",
      "¿Estás seguro de que deseas rechazar esta reserva?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Rechazar",
          style: "destructive",
          onPress: async () => {
            try {
              setActionLoading(true);
              await reservationsRepo.updateStatus(
                data.reservation.id,
                ReservationStatus.REJECTED,
              );
              await refresh();
              Alert.alert("Éxito", "Reserva rechazada");
            } catch (err) {
              console.error("Error rejecting reservation:", err);
              Alert.alert("Error", "No se pudo rechazar la reserva");
            } finally {
              setActionLoading(false);
            }
          },
        },
      ],
    );
  };

  const handleCancel = async () => {
    if (!data?.reservation.id) return;

    Alert.alert(
      "Cancelar Reserva",
      "¿Estás seguro de que deseas cancelar esta reserva? Esta acción no se puede deshacer.",
      [
        { text: "No", style: "cancel" },
        {
          text: "Sí, cancelar",
          style: "destructive",
          onPress: async () => {
            try {
              setActionLoading(true);
              await reservationsRepo.updateStatus(
                data.reservation.id,
                ReservationStatus.CANCELLED,
              );
              await refresh();
              Alert.alert("Éxito", "Reserva cancelada exitosamente", [
                { text: "OK", onPress: () => router.back() },
              ]);
            } catch (err) {
              console.error("Error canceling reservation:", err);
              Alert.alert("Error", "No se pudo cancelar la reserva");
            } finally {
              setActionLoading(false);
            }
          },
        },
      ],
    );
  };

  const handleChangeStatus = () => {
    if (!data?.reservation) return;
    setSelectedStatus(data.reservation.status || null);
    setShowStatusModal(true);
  };

  const handleConfirmStatusChange = async () => {
    if (!data?.reservation.id || !selectedStatus) return;

    try {
      setActionLoading(true);
      await reservationsRepo.updateStatus(data.reservation.id, selectedStatus);
      setShowStatusModal(false);
      await refresh();
      Alert.alert("Éxito", "Estado actualizado correctamente");
    } catch (err) {
      console.error("Error updating status:", err);
      Alert.alert("Error", "No se pudo actualizar el estado");
    } finally {
      setActionLoading(false);
    }
  };

  const handleChangePayment = () => {
    if (!data?.reservation) return;
    setPaymentAmount(data.reservation.payment?.toString() || "");
    setShowPaymentModal(true);
  };

  const handleConfirmPaymentChange = async () => {
    if (!data?.reservation.id) return;

    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount < 0) {
      Alert.alert("Error", "Por favor ingrese un monto válido");
      return;
    }

    try {
      setActionLoading(true);
      await reservationsRepo.updatePayment(data.reservation.id, amount);
      setShowPaymentModal(false);
      await refresh();
      Alert.alert("Éxito", "Pago actualizado correctamente");
    } catch (err) {
      console.error("Error updating payment:", err);
      Alert.alert("Error", "No se pudo actualizar el pago");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSendMessage = () => {
    if (!data?.reservation.id) return;

    // Determinar la ruta según el rol del usuario
    const messageRoute =
      userRole === "admin"
        ? "/(app)/(admin-tabs)/messages"
        : "/(app)/(player-tabs)/messages";

    // Navegar a la pantalla de chat de reserva
    router.push(`${messageRoute}/${data.reservation.id}?type=reservation`);
  };

  const handleShare = async () => {
    if (!data) return;

    try {
      const { reservation, court, sport } = data;

      // Formatear fecha y hora
      const date = new Date(reservation.date);
      const formattedDate = date.toLocaleDateString("es-CR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      const timeRange = `${reservation.startTime.substring(0, 5)} - ${reservation.endTime.substring(0, 5)}`;

      // Crear link de Google Maps si hay coordenadas
      let mapLink = "";
      if (court.latitude && court.longitude) {
        mapLink = `https://www.google.com/maps/search/?api=1&query=${court.latitude},${court.longitude}`;
      }

      // Mensaje completo
      const message = `🏟️ Reservación en ${court.name}

📅 Fecha: ${formattedDate}
⏰ Horario: ${timeRange}
🏀 Deporte: ${sport.name}
📍 Dirección: ${court.address || "No especificada"}
💰 Precio: ₡${reservation.pricePerHour.toLocaleString()} por hora${mapLink ? `\n\n🗺️ Ver ubicación:\n${mapLink}` : ""}

¡Nos vemos ahí!`;

      await Share.share(
        {
          message,
          title: `Reservación: ${court.name}`,
          ...(Platform.OS === "ios" && { url: mapLink || undefined }),
        },
        {
          dialogTitle: "Compartir reservación",
        },
      );
    } catch (error) {
      console.error("Error al compartir:", error);
      Alert.alert("Error", "No se pudo compartir la reservación");
    }
  };

  const handleOpenMap = () => {
    if (!data?.court.latitude || !data?.court.longitude) {
      Alert.alert("Error", "No hay coordenadas disponibles para esta cancha");
      return;
    }

    const { latitude, longitude } = data.court;
    const label = encodeURIComponent(data.court.name);

    // URL para diferentes plataformas
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${latitude},${longitude}`,
      android: `geo:0,0?q=${latitude},${longitude}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
    });

    Linking.openURL(url!).catch(() => {
      // Si falla, intentar con Google Maps en navegador
      const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
      Linking.openURL(fallbackUrl).catch(() => {
        Alert.alert("Error", "No se pudo abrir el mapa");
      });
    });
  };

  const handleRatePlayer = async (rating: number) => {
    try {
      setActionLoading(true);
      const success = await createRating(rating);

      if (success) {
        await refresh();
        Alert.alert("Éxito", "Calificación enviada correctamente");
      } else {
        Alert.alert("Error", "No se pudo guardar la calificación");
      }
    } catch (err) {
      console.error("Error rating player:", err);
      Alert.alert("Error", "No se pudo calificar al jugador");
    } finally {
      setActionLoading(false);
    }
  };

  if (isLoading && !data) {
    return (
      <View style={styles.safeArea}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loaderText}>Cargando reservación...</Text>
        </View>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Error</Text>
          <Text style={styles.errorText}>
            {error || "No se pudo cargar la reservación"}
          </Text>
          <Pressable onPress={() => router.back()} style={styles.errorButton}>
            <Text style={styles.errorButtonText}>Volver</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const { reservation, court, booker, sport, challenge } = data;

  return (
    <View style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Detalle de Reservación</Text>
        <Pressable onPress={handleShare} style={styles.shareButton}>
          <Share2 size={22} color={colors.brand.primary} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }
      >
        {/* Estado */}
        {reservation.status && (
          <View style={{ alignItems: "center" }}>
            <ReservationStatusBadge status={reservation.status} />
          </View>
        )}

        {/* Busca rival badge */}
        <NeedsRivalBadge needsRival={reservation.needsOpponent} />

        {/* Challenge si existe */}
        {challenge && (
          <ChallengeInfoCard
            challenge={challenge}
            creatorName={`${booker.firstName} ${booker.lastName || ""}`.trim()}
          />
        )}

        {/* Fecha y Hora */}
        <DateTimeInfoCard
          date={reservation.date}
          startTime={reservation.startTime}
          endTime={reservation.endTime}
        />

        {/* Cancha */}
        <CourtInfoCard
          court={court}
          sport={sport}
          rating={data.courtRating}
          onOpenMap={handleOpenMap}
        />

        {/* Usuario */}
        <UserInfoCard
          user={booker}
          title={userRole === "admin" ? "Cliente" : "Reservado por"}
          rating={data.playerRating}
          isAdmin={userRole === "admin"}
          onRate={handleRatePlayer}
          ratingLoading={actionLoading}
        />

        {/* Precio */}
        <PriceInfoCard
          pricePerHour={reservation.pricePerHour}
          paymentMethod={
            reservation.payment ? String(reservation.payment) : null
          }
        />

        {/* Comentario */}
        <CommentInfoCard comment={reservation.comment} />

        {/* Botones de Acción */}
        {reservation.status && (
          <ActionButtons
            userRole={userRole}
            status={reservation.status}
            onAccept={handleAccept}
            onReject={handleReject}
            onCancel={handleCancel}
            onMessage={handleSendMessage}
            onChangeStatus={handleChangeStatus}
            onChangePayment={handleChangePayment}
            loading={actionLoading}
          />
        )}
      </ScrollView>

      {/* Modal de Cambio de Estado */}
      <Modal
        visible={showStatusModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowStatusModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Cambiar Estado</Text>
            <Text style={styles.modalSubtitle}>
              Seleccione el nuevo estado de la reserva
            </Text>

            <View style={styles.statusOptions}>
              {[
                ReservationStatus.ACCEPTED,
                ReservationStatus.REJECTED,
                ReservationStatus.CANCELLED,
                ReservationStatus.NO_SHOW,
                ReservationStatus.PAID,
              ].map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusOption,
                    selectedStatus === status && styles.statusOptionSelected,
                  ]}
                  onPress={() => setSelectedStatus(status)}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      selectedStatus === status &&
                        styles.statusOptionTextSelected,
                    ]}
                  >
                    {status}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowStatusModal(false)}
                disabled={actionLoading}
              >
                <Text style={styles.modalButtonTextCancel}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleConfirmStatusChange}
                disabled={actionLoading || !selectedStatus}
              >
                {actionLoading ? (
                  <ActivityIndicator color="***REMOVED***fff" size="small" />
                ) : (
                  <Text style={styles.modalButtonText}>Confirmar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Cambio de Pago */}
      <Modal
        visible={showPaymentModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Actualizar Pago</Text>
            <Text style={styles.modalSubtitle}>Ingrese el monto del pago</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Monto (₡)</Text>
              <TextInput
                style={styles.input}
                value={paymentAmount}
                onChangeText={setPaymentAmount}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={colors.light.text.tertiary}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowPaymentModal(false)}
                disabled={actionLoading}
              >
                <Text style={styles.modalButtonTextCancel}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleConfirmPaymentChange}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <ActivityIndicator color="***REMOVED***fff" size="small" />
                ) : (
                  <Text style={styles.modalButtonText}>Guardar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light.surface.primary,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.surface.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
    elevation: 2,
    shadowColor: "***REMOVED***000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  backButton: {
    padding: spacing[2],
    marginLeft: -spacing[2],
  },
  headerTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
    flex: 1,
    textAlign: "center",
  },
  shareButton: {
    padding: spacing[2],
    marginRight: -spacing[2],
  },
  headerSpacer: {
    width: 40,
  },

  // ScrollView
  scrollView: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  scrollContent: {
    padding: spacing[4],
    gap: spacing[4],
    paddingBottom: spacing[8],
  },

  // Loading
  loaderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[3],
  },
  loaderText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },

  // Error
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[6],
    gap: spacing[3],
  },
  errorTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  errorText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  errorButton: {
    marginTop: spacing[4],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[6],
    backgroundColor: colors.brand.primary,
    borderRadius: spacing.radius.lg,
  },
  errorButtonText: {
    ...typography.variants.label,
    color: colors.light.surface.primary,
    fontWeight: typography.fontWeight.semibold,
  },

  // Modales
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing[4],
  },
  modalContent: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.xl,
    padding: spacing[6],
    width: "100%",
    maxWidth: 400,
    gap: spacing[4],
  },
  modalTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.bold,
    textAlign: "center",
  },
  modalSubtitle: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  statusOptions: {
    gap: spacing[2],
  },
  statusOption: {
    padding: spacing[3],
    borderRadius: spacing.radius.md,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    backgroundColor: colors.light.surface.primary,
  },
  statusOptionSelected: {
    borderColor: colors.brand.primary,
    backgroundColor: colors.brand.primaryLight,
  },
  statusOptionText: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    textAlign: "center",
    fontWeight: typography.fontWeight.medium,
  },
  statusOptionTextSelected: {
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.bold,
  },
  inputContainer: {
    gap: spacing[2],
  },
  inputLabel: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  input: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    backgroundColor: colors.light.surface.secondary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderRadius: spacing.radius.md,
    padding: spacing[3],
  },
  modalButtons: {
    flexDirection: "row",
    gap: spacing[3],
    marginTop: spacing[2],
  },
  modalButton: {
    flex: 1,
    padding: spacing[3],
    borderRadius: spacing.radius.md,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  modalButtonCancel: {
    backgroundColor: colors.light.surface.secondary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  modalButtonConfirm: {
    backgroundColor: colors.brand.primary,
  },
  modalButtonText: {
    ...typography.variants.label,
    color: colors.light.surface.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  modalButtonTextCancel: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
});
