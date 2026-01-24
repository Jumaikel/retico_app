/**
 * Month View Component
 * Vista de calendario por mes con días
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

interface MonthViewProps {
  selectedDate: Date;
  bookings: BookingEvent[];
  onDayPress: (date: Date) => void;
}

const DAYS_SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export function MonthView({
  selectedDate,
  bookings,
  onDayPress,
}: MonthViewProps) {
  const getDaysInMonth = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getBookingsForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return bookings.filter((b) => b.date === dateStr);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return colors.semantic.success.main;
      case "pending":
        return colors.semantic.warning.main;
      case "cancelled":
        return colors.semantic.error.main;
      default:
        return colors.light.border.medium;
    }
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (date: Date) => {
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  const days = getDaysInMonth();
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <Card style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header con días de la semana */}
        <View style={styles.headerRow}>
          {DAYS_SHORT.map((day) => (
            <View key={day} style={styles.headerCell}>
              <Text style={styles.headerText}>{day}</Text>
            </View>
          ))}
        </View>

        {/* Grid de días */}
        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekRow}>
            {week.map((date, dayIndex) => {
              if (!date) {
                return (
                  <View key={`empty-${dayIndex}`} style={styles.dayCell} />
                );
              }

              const dayBookings = getBookingsForDate(date);
              const today = isToday(date);
              const selected = isSelected(date);

              return (
                <TouchableOpacity
                  key={dayIndex}
                  style={[
                    styles.dayCell,
                    styles.dayButton,
                    selected && styles.selectedDay,
                    today && !selected && styles.todayDay,
                  ]}
                  onPress={() => onDayPress(date)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      (selected || today) && styles.highlightedDayText,
                    ]}
                  >
                    {date.getDate()}
                  </Text>
                  {dayBookings.length > 0 && (
                    <View style={styles.dotsContainer}>
                      {dayBookings.slice(0, 3).map((booking, i) => (
                        <View
                          key={i}
                          style={[
                            styles.dot,
                            { backgroundColor: getStatusColor(booking.status) },
                          ]}
                        />
                      ))}
                      {dayBookings.length > 3 && (
                        <Text style={styles.moreText}>
                          +{dayBookings.length - 3}
                        </Text>
                      )}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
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
  headerCell: {
    flex: 1,
    alignItems: "center",
  },
  headerText: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    fontWeight: "700",
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: spacing[2],
  },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  dayButton: {
    borderWidth: 2,
    borderColor: colors.light.border.light,
    borderRadius: 8,
    padding: spacing[1],
  },
  selectedDay: {
    borderColor: colors.brand.primary,
    backgroundColor: colors.brand.primaryLight,
  },
  todayDay: {
    borderColor: colors.brand.accent,
    backgroundColor: colors.semantic.warning.bg,
  },
  dayText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.primary,
  },
  highlightedDayText: {
    color: colors.brand.primaryDark,
    fontWeight: "700",
  },
  dotsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    marginTop: spacing[1],
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  moreText: {
    fontSize: 8,
    fontWeight: "700",
    color: colors.light.text.secondary,
    marginLeft: 2,
  },
});
