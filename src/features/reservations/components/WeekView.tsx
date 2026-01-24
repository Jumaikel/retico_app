/**
 * Week View Component
 * Vista de calendario por semana con grid de horarios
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
import { colors, spacing, typography } from "@/styles/theme";
import type { BookingEvent } from "@/types/entities/booking";

interface WeekViewProps {
  weekDates: Date[];
  bookings: BookingEvent[];
  onBookingPress: (booking: BookingEvent) => void;
}

const DAYS_SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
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

export function WeekView({
  weekDates,
  bookings,
  onBookingPress,
}: WeekViewProps) {
  const getBookingsForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return bookings.filter((b) => b.date === dateStr);
  };

  const getBookingForDateAndTime = (date: Date, hour: string) => {
    const dayBookings = getBookingsForDate(date);
    return dayBookings.find((b) => b.startTime === hour);
  };

  const getStatusColors = (status: string) => {
    switch (status) {
      case "confirmed":
        return {
          bg: colors.semantic.success.bg,
          border: colors.semantic.success.main,
        };
      case "pending":
        return {
          bg: colors.semantic.warning.bg,
          border: colors.semantic.warning.main,
        };
      default:
        return {
          bg: colors.semantic.error.bg,
          border: colors.semantic.error.main,
        };
    }
  };

  return (
    <Card style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          {/* Header con días de la semana */}
          <View style={styles.headerRow}>
            <View style={styles.timeHeaderCell} />
            {weekDates.map((date, index) => (
              <View key={index} style={styles.dayHeaderCell}>
                <Text style={styles.dayHeaderText}>
                  {DAYS_SHORT[date.getDay()]}
                </Text>
                <Text style={styles.dateHeaderText}>{date.getDate()}</Text>
              </View>
            ))}
          </View>

          {/* Grid de horarios */}
          <ScrollView showsVerticalScrollIndicator={false}>
            {HOURS.map((hour) => (
              <View key={hour} style={styles.timeRow}>
                <View style={styles.timeCell}>
                  <Text style={styles.timeText}>{hour}</Text>
                </View>
                {weekDates.map((date, dayIndex) => {
                  const booking = getBookingForDateAndTime(date, hour);
                  return (
                    <View key={dayIndex} style={styles.slotCell}>
                      {booking ? (
                        <TouchableOpacity
                          style={[
                            styles.bookingSlot,
                            {
                              backgroundColor: getStatusColors(booking.status)
                                .bg,
                              borderColor: getStatusColors(booking.status)
                                .border,
                            },
                          ]}
                          onPress={() => onBookingPress(booking)}
                        >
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
                        </TouchableOpacity>
                      ) : (
                        <View style={styles.emptySlot} />
                      )}
                    </View>
                  );
                })}
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing[4],
  },
  headerRow: {
    flexDirection: "row",
    marginBottom: spacing[2],
  },
  timeHeaderCell: {
    width: 64,
  },
  dayHeaderCell: {
    width: 120,
    alignItems: "center",
    marginLeft: spacing[2],
  },
  dayHeaderText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.primary,
    fontWeight: "700",
  },
  dateHeaderText: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
  },
  timeRow: {
    flexDirection: "row",
    marginBottom: spacing[1],
  },
  timeCell: {
    width: 64,
    justifyContent: "center",
  },
  timeText: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },
  slotCell: {
    width: 120,
    height: 48,
    marginLeft: spacing[2],
  },
  bookingSlot: {
    flex: 1,
    padding: spacing[2],
    borderRadius: 8,
    borderWidth: 2,
    justifyContent: "center",
  },
  emptySlot: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderStyle: "dashed",
  },
  bookingCourtName: {
    ...typography.variants.caption,
    color: colors.light.text.primary,
    fontWeight: "700",
  },
  bookingUserName: {
    fontSize: 9,
    color: colors.light.text.secondary,
  },
});
