/**
 * Day View Component
 * Vista de calendario por día con horarios
 */

import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Users } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import type { BookingEvent } from "@/types/entities/booking";

interface DayViewProps {
  date: Date;
  bookings: BookingEvent[];
  onBookingPress: (booking: BookingEvent) => void;
}

const HOURS = [
  "06:00",
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
];

export function DayView({ date, bookings, onBookingPress }: DayViewProps) {
  const getBookingsForHour = (hour: string) => {
    return bookings.filter((b) => b.startTime === hour);
  };

  const getStatusColors = (status: string) => {
    switch (status) {
      case "confirmed":
        return {
          bg: colors.semantic.success.bg,
          border: colors.semantic.success.main,
          text: colors.semantic.success.dark,
        };
      case "pending":
        return {
          bg: colors.semantic.warning.bg,
          border: colors.semantic.warning.main,
          text: colors.semantic.warning.dark,
        };
      default:
        return {
          bg: colors.semantic.error.bg,
          border: colors.semantic.error.main,
          text: colors.semantic.error.dark,
        };
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "confirmed":
        return "Confirmada";
      case "pending":
        return "Pendiente";
      case "cancelled":
        return "Cancelada";
      case "completed":
        return "Completada";
      case "no-show":
        return "Inasistencia";
      default:
        return status;
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.timeSlots}>
        {HOURS.map((hour) => {
          const hourBookings = getBookingsForHour(hour);
          const hourIndex = HOURS.indexOf(hour);
          const nextHour = HOURS[hourIndex + 1] || "23:00";

          return (
            <Card key={hour} style={styles.timeSlot}>
              <View style={styles.timeSlotContent}>
                <View style={styles.timeColumn}>
                  <Text style={styles.timeText}>{hour}</Text>
                  <Text style={styles.timeSubtext}>{nextHour}</Text>
                </View>

                {hourBookings.length === 0 ? (
                  <View style={styles.emptySlot}>
                    <Text style={styles.emptyText}>Sin reservas</Text>
                  </View>
                ) : (
                  <View style={styles.bookingsColumn}>
                    {hourBookings.map((booking) => {
                      const statusColors = getStatusColors(booking.status);
                      return (
                        <TouchableOpacity
                          key={booking.id}
                          style={[
                            styles.bookingCard,
                            {
                              backgroundColor: statusColors.bg,
                              borderColor: statusColors.border,
                            },
                          ]}
                          onPress={() => onBookingPress(booking)}
                        >
                          <View style={styles.bookingHeader}>
                            <View style={styles.bookingInfo}>
                              <Text
                                style={styles.bookingCourtName}
                                numberOfLines={1}
                              >
                                {booking.courtName}
                              </Text>
                              <Text
                                style={styles.bookingUserName}
                                numberOfLines={1}
                              >
                                {booking.userName}
                              </Text>
                            </View>
                            <Badge
                              variant={
                                booking.status === "confirmed"
                                  ? "success"
                                  : booking.status === "pending"
                                    ? "warning"
                                    : "error"
                              }
                            >
                              {getStatusLabel(booking.status)}
                            </Badge>
                          </View>
                          {booking.needsRival && (
                            <View style={styles.rivalBadge}>
                              <Users size={12} color={colors.semantic.warning.dark} />
                              <Text style={styles.rivalText}>
                                Busca rival
                              </Text>
                            </View>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  timeSlots: {
    gap: spacing[2],
  },
  timeSlot: {
    padding: spacing[4],
  },
  timeSlotContent: {
    flexDirection: "row",
    gap: spacing[3],
  },
  timeColumn: {
    width: 64,
    flexShrink: 0,
  },
  timeText: {
    ...typography.variants.label,
    color: colors.light.text.primary,
  },
  timeSubtext: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
  },
  emptySlot: {
    flex: 1,
    padding: spacing[3],
    backgroundColor: colors.light.background.secondary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderRadius: 12,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.tertiary,
  },
  bookingsColumn: {
    flex: 1,
    gap: spacing[2],
  },
  bookingCard: {
    padding: spacing[3],
    borderWidth: 2,
    borderRadius: 12,
  },
  bookingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing[2],
  },
  bookingInfo: {
    flex: 1,
    minWidth: 0,
  },
  bookingCourtName: {
    ...typography.variants.label,
    color: colors.light.text.primary,
  },
  bookingUserName: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
  rivalBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    marginTop: spacing[2],
  },
  rivalText: {
    ...typography.variants.caption,
    color: colors.semantic.warning.dark,
  },
});
