/**
 * useSubscriptionManagement Hook
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  cancelSubscription,
  reactivateSubscription,
  changePlan,
} from "../services";
import { Alert } from "react-native";

export function useSubscriptionManagement() {
  const queryClient = useQueryClient();

  const cancelMutation = useMutation({
    mutationFn: cancelSubscription,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["active-subscription"] });
      Alert.alert(
        "Suscripción cancelada",
        "Tu suscripción se canceló correctamente. Tendrás acceso hasta la fecha de vencimiento.",
      );
    },
    onError: (error: any) => {
      Alert.alert(
        "Error",
        error.message || "No se pudo cancelar la suscripción",
      );
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: reactivateSubscription,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["active-subscription"] });
      Alert.alert(
        "Suscripción reactivada",
        "Tu suscripción se reactivó correctamente.",
      );
    },
    onError: (error: any) => {
      Alert.alert(
        "Error",
        error.message || "No se pudo reactivar la suscripción",
      );
    },
  });

  const changePlanMutation = useMutation({
    mutationFn: ({
      currentSubId,
      newPlanId,
    }: {
      currentSubId: number;
      newPlanId: number;
    }) => changePlan(currentSubId, newPlanId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["active-subscription"] });
    },
    onError: (error: any) => {
      Alert.alert("Error", error.message || "No se pudo cambiar el plan");
    },
  });

  return {
    cancelSubscription: cancelMutation.mutate,
    reactivateSubscription: reactivateMutation.mutate,
    changePlan: changePlanMutation.mutate,
    isCancelling: cancelMutation.isPending,
    isReactivating: reactivateMutation.isPending,
    isChangingPlan: changePlanMutation.isPending,
  };
}
