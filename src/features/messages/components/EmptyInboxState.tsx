/**
 * EmptyInboxState Component
 * Estado vacío para la bandeja de mensajes — usa EmptyState unificado
 */

import React from "react";
import { MessageCircle } from "lucide-react-native";
import { colors } from "@/styles/theme";
import { EmptyState } from "@/components/ui/EmptyState";

export function EmptyInboxState() {
  return (
    <EmptyState
      iconElement={<MessageCircle size={32} color={colors.light.text.tertiary} />}
      title="No hay mensajes"
      message="Aún no tienes conversaciones. Conecta con otros jugadores desde las propuestas o reservas."
    />
  );
}
