/**
 * Courts Create Route
 * Ruta para crear una nueva cancha
 */

import React from "react";
import { useRouter } from "expo-router";
import { CourtUpsertScreen } from "@/features/courts/screens/CourtUpsertScreen";
import type { CourtUpsertPayload } from "@/features/courts/utils/courtMappers";

export default function CourtsCreateScreen() {
  const router = useRouter();

  const handleSubmit = (payload: CourtUpsertPayload) => {
    console.log("Creating court:", payload);
    // TODO: Integrar con backend
    router.back();
  };

  const handleCancel = () => {
    router.back();
  };

  return <CourtUpsertScreen onSubmit={handleSubmit} onCancel={handleCancel} />;
}
