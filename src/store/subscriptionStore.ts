import { create } from "zustand";
import type { Subscription } from "@/types/entities/subscription.entity";
import { SubscriptionStatus } from "@/types/enums/SubscriptionStatus";

interface SubscriptionState {
  subscription: Subscription | null;
  isActive: boolean;
  maxTeams: number;
  maxCourts: number | null;
  showsAds: boolean;
  isLoading: boolean;

  // Actions
  setSubscription: (subscription: Subscription | null) => void;
  setLimits: (
    maxTeams: number,
    maxCourts: number | null,
    showsAds: boolean,
  ) => void;
  setLoading: (isLoading: boolean) => void;
  clearSubscription: () => void;
}

export const useSubscriptionStore = create<SubscriptionState>((set) => ({
  subscription: null,
  isActive: false,
  maxTeams: 0,
  maxCourts: null,
  showsAds: true,
  isLoading: false,

  setSubscription: (subscription) =>
    set({
      subscription,
      isActive: subscription?.status === SubscriptionStatus.ACTIVE,
    }),
  setLimits: (maxTeams, maxCourts, showsAds) =>
    set({ maxTeams, maxCourts, showsAds }),
  setLoading: (isLoading) => set({ isLoading }),
  clearSubscription: () =>
    set({
      subscription: null,
      isActive: false,
      maxTeams: 0,
      maxCourts: null,
      showsAds: true,
    }),
}));
