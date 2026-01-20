import { create } from 'zustand';

interface LocationState {
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  isLoading: boolean;
  hasPermission: boolean;
  
  // Filters
  selectedProvince: string | null;
  selectedCanton: string | null;
  searchRadius: number; // in kilometers
  
  // Actions
  setLocation: (latitude: number, longitude: number, address?: string) => void;
  setPermission: (hasPermission: boolean) => void;
  setLoading: (isLoading: boolean) => void;
  setFilters: (province: string | null, canton: string | null) => void;
  setSearchRadius: (radius: number) => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  latitude: null,
  longitude: null,
  address: null,
  isLoading: false,
  hasPermission: false,
  selectedProvince: null,
  selectedCanton: null,
  searchRadius: 10, // 10km default
  
  setLocation: (latitude, longitude, address) => 
    set({ latitude, longitude, address: address || null }),
  setPermission: (hasPermission) => set({ hasPermission }),
  setLoading: (isLoading) => set({ isLoading }),
  setFilters: (selectedProvince, selectedCanton) => 
    set({ selectedProvince, selectedCanton }),
  setSearchRadius: (searchRadius) => set({ searchRadius }),
  clearLocation: () => 
    set({ 
      latitude: null, 
      longitude: null, 
      address: null,
      selectedProvince: null,
      selectedCanton: null 
    }),
}));
