/**
 * useCreateSupportTicket Hook
 * Hook para crear tickets de soporte usando React Query
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  SupportTicketsDatasource,
  CreateSupportTicketDTO,
  SupportTicket,
} from "@/datasources/supabase/support_tickets.datasource";
import { useAuthStore } from "@/store/authStore";

interface CreateTicketParams {
  subject: string;
  message: string;
  category?: string;
}

interface UseCreateSupportTicketReturn {
  createTicket: (params: CreateTicketParams) => Promise<SupportTicket>;
  isLoading: boolean;
  error: Error | null;
  isSuccess: boolean;
  reset: () => void;
}

export function useCreateSupportTicket(): UseCreateSupportTicketReturn {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  const mutation = useMutation({
    mutationFn: async (params: CreateTicketParams): Promise<SupportTicket> => {
      if (!user?.id) {
        throw new Error("Usuario no autenticado");
      }

      const dto: CreateSupportTicketDTO = {
        userId: user.id,
        subject: params.subject,
        message: params.message,
        category: params.category,
      };

      return SupportTicketsDatasource.create(dto);
    },
    onSuccess: () => {
      // Invalidar cache de tickets del usuario
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] });
    },
  });

  return {
    createTicket: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
}
