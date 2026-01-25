/**
 * StaggeredList Animation Component
 * Componente reutilizable para animaciones escalonadas de listas
 *
 * Uso:
 * <StaggeredList staggerDelay={50}>
 *   {items.map(item => <Card key={item.id} />)}
 * </StaggeredList>
 *
 * O usar el hook para FlatList:
 * const getItemStyle = useStaggeredAnimation(items.length);
 * renderItem={({ index }) => <FadeIn delay={index * 50}>...</FadeIn>}
 */

import React from "react";
import { View, ViewStyle, StyleProp } from "react-native";
import { FadeIn } from "./FadeIn";

interface StaggeredListProps {
  children: React.ReactNode[];
  /** Delay entre cada elemento en ms (default: 50) */
  staggerDelay?: number;
  /** Duración de la animación de cada elemento en ms (default: 300) */
  duration?: number;
  /** Estilos del contenedor */
  style?: StyleProp<ViewStyle>;
}

export function StaggeredList({
  children,
  staggerDelay = 50,
  duration = 300,
  style,
}: StaggeredListProps) {
  return (
    <View style={style}>
      {React.Children.map(children, (child, index) => (
        <FadeIn key={index} delay={index * staggerDelay} duration={duration}>
          {child}
        </FadeIn>
      ))}
    </View>
  );
}

/**
 * Hook para calcular delay de animación escalonada en FlatList
 * @param index - Índice del elemento
 * @param staggerDelay - Delay entre elementos en ms
 * @param maxDelay - Delay máximo para evitar animaciones muy largas
 */
export function getStaggerDelay(
  index: number,
  staggerDelay: number = 50,
  maxDelay: number = 500,
): number {
  return Math.min(index * staggerDelay, maxDelay);
}
