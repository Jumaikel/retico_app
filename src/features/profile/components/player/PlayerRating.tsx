/**
 * PlayerRating Component
 * Componente de rating con estrellas
 * Sin NativeWind - usa StyleSheet con design system
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Star } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface PlayerRatingProps {
  rating: number;
  maxRating?: number;
  showValue?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: 16,
  md: 20,
  lg: 24,
};

export function PlayerRating({
  rating,
  maxRating = 5,
  showValue = true,
  size = "md",
}: PlayerRatingProps) {
  const starSize = sizeMap[size];
  const filledStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;

  return (
    <View style={styles.container}>
      {[...Array(maxRating)].map((_, i) => {
        const isFilled = i < filledStars;
        const isHalf = !isFilled && hasHalfStar && i === filledStars;

        return (
          <Star
            key={i}
            size={starSize}
            fill={isFilled || isHalf ? colors.brand.primary : "transparent"}
            color={
              isFilled || isHalf
                ? colors.brand.primary
                : colors.light.border.medium
            }
          />
        );
      })}
      {showValue && <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  ratingText: {
    marginLeft: spacing[2],
    fontWeight: "600",
    fontSize: typography.fontSize.sm,
    color: colors.light.text.primary,
  },
});
