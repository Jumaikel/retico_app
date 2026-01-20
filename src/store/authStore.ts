import { create } from 'zustand';
import type { User } from '@/types/entities/user.entity';
import type { UserType } from '@/types/entities/user_type.entity';

interface AuthState {
  user: User | null;
  userType: UserType | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  setUserType: (userType: UserType | null) => void;
  setLoading: (isLoading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  userType: null,
  isAuthenticated: false,
  isLoading: false,
  
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setUserType: (userType) => set({ userType }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, userType: null, isAuthenticated: false }),
}));
