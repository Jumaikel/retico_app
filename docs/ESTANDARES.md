***REMOVED*** Guía de Estándares y Arquitectura - ReTico App

**Aplicación de reserva de canchas deportivas**  
React Native + Expo Router + TypeScript + Supabase + Zustand

---

***REMOVED******REMOVED*** 📋 Tabla de Contenidos

1. [Arquitectura General](***REMOVED***arquitectura-general)
2. [Sistema de Navegación](***REMOVED***sistema-de-navegación)
3. [Sistema de Diseño](***REMOVED***sistema-de-diseño)
4. [Gestión de Estado](***REMOVED***gestión-de-estado)
5. [Autenticación y Autorización](***REMOVED***autenticación-y-autorización)
6. [Servicios y APIs](***REMOVED***servicios-y-apis)
7. [Componentes UI](***REMOVED***componentes-ui)
8. [Estándares de Código](***REMOVED***estándares-de-código)
9. [Base de Datos](***REMOVED***base-de-datos)
10. [Testing](***REMOVED***testing)

---

***REMOVED******REMOVED*** 1. Arquitectura General

***REMOVED******REMOVED******REMOVED*** Estructura de Carpetas

```
retico_app/
├── app/                           ***REMOVED*** Expo Router (file-based routing)
│   ├── _layout.tsx               ***REMOVED*** Root layout con providers
│   ├── index.tsx                 ***REMOVED*** Entry point
│   ├── (onboarding)/             ***REMOVED*** Primera vez
│   ├── (auth)/                   ***REMOVED*** Autenticación
│   ├── (app)/                    ***REMOVED*** App principal
│   │   ├── (player-tabs)/        ***REMOVED*** 5 tabs jugador
│   │   ├── (admin-tabs)/         ***REMOVED*** 5 tabs admin
│   │   ├── profile/
│   │   ├── settings/
│   │   ├── support/
│   │   ├── paywall/
│   │   └── logout/
│   ├── courts/                   ***REMOVED*** Stack canchas
│   ├── proposals/                ***REMOVED*** Stack propuestas
│   ├── reservations/             ***REMOVED*** Stack reservas
│   ├── messages/                 ***REMOVED*** Stack mensajes
│   └── teams/                    ***REMOVED*** Stack equipos
│
├── src/
│   ├── components/               ***REMOVED*** Componentes compartidos
│   │   └── ui/                   ***REMOVED*** Componentes de interfaz
│   │
│   ├── features/                 ***REMOVED*** Features por módulo
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── services/
│   │   ├── courts/
│   │   ├── reservations/
│   │   ├── proposals/
│   │   ├── teams/
│   │   ├── messages/
│   │   ├── payments/
│   │   └── reports/
│   │
│   ├── store/                    ***REMOVED*** Zustand stores
│   │   ├── authStore.ts
│   │   ├── themeStore.ts
│   │   ├── locationStore.ts
│   │   └── subscriptionStore.ts
│   │
│   ├── lib/                      ***REMOVED*** Librerías y configuraciones
│   │   ├── supabase/
│   │   │   └── client.ts
│   │   └── react-query/
│   │       └── queryClient.ts
│   │
│   ├── types/                    ***REMOVED*** TypeScript types
│   │   ├── entities/
│   │   ├── enums/
│   │   └── repositories/
│   │
│   ├── styles/                   ***REMOVED*** Sistema de diseño
│   │   └── theme/
│   │       ├── colors.ts
│   │       ├── typography.ts
│   │       ├── spacing.ts
│   │       ├── shadows.ts
│   │       ├── gradients.ts
│   │       └── index.ts
│   │
│   └── utils/                    ***REMOVED*** Utilidades
│       ├── dateHelpers.ts
│       ├── priceHelpers.ts
│       ├── validationHelpers.ts
│       └── shadowHelper.ts
│
├── assets/                       ***REMOVED*** Recursos estáticos
└── docs/                         ***REMOVED*** Documentación
```

***REMOVED******REMOVED******REMOVED*** Principios Arquitectónicos

1. **Feature-First**: Organizar por features/módulos, no por tipo de archivo
2. **Colocación**: Mantener archivos relacionados cerca
3. **Separation of Concerns**: Separar lógica de presentación
4. **Type Safety**: TypeScript estricto en todo el proyecto
5. **Immutability**: Estado inmutable con Zustand

---

***REMOVED******REMOVED*** 2. Sistema de Navegación

***REMOVED******REMOVED******REMOVED*** Estructura de Rutas

***REMOVED******REMOVED******REMOVED******REMOVED*** Entry Point Flow

```typescript
app/index.tsx decide:
  
  if (isFirstTime) 
    → /(onboarding)/first-splash
  
  else if (!authenticated)
    → /(app)/(player-tabs)/home (como guest)
  
  else if (isAdmin)
    → /(app)/(admin-tabs)/dashboard
  
  else
    → /(app)/(player-tabs)/home
```

***REMOVED******REMOVED******REMOVED******REMOVED*** Grupos de Rutas

**Onboarding** - Solo primera vez
- `(onboarding)/first-splash.tsx`

**Auth** - Autenticación
- `(auth)/login.tsx`
- `(auth)/register.tsx`
- `(auth)/recover.tsx`
- `(auth)/reset-password.tsx`

**Player Tabs** - Jugadores y Guests
- `(player-tabs)/home.tsx` - Explorar canchas
- `(player-tabs)/proposals.tsx` - Propuestas
- `(player-tabs)/messages.tsx` - Mensajes
- `(player-tabs)/reservations.tsx` - Mis reservas
- `(player-tabs)/teams.tsx` - Equipos

**Admin Tabs** - Administradores
- `(admin-tabs)/dashboard.tsx` - Panel
- `(admin-tabs)/courts.tsx` - Gestión de canchas
- `(admin-tabs)/reservations.tsx` - Gestión de reservas
- `(admin-tabs)/reports.tsx` - Reportes
- `(admin-tabs)/profile.tsx` - Perfil

**Stacks Compartidos**
- `courts/[courtId].tsx` - Detalle
- `courts/[courtId]-reserve.tsx` - Reservar
- `proposals/create.tsx`
- `proposals/[proposalId].tsx`
- `reservations/[reservationId].tsx`
- `messages/[threadId].tsx`
- `teams/create.tsx`
- `teams/[teamId].tsx`

***REMOVED******REMOVED******REMOVED*** Convenciones de Navegación

***REMOVED******REMOVED******REMOVED******REMOVED*** Naming
- **Tabs**: Nombres descriptivos en singular (`home.tsx`, `proposals.tsx`)
- **Dynamic Routes**: Parámetros con corchetes (`[courtId].tsx`)
- **Actions**: Sufijo con guión (`[courtId]-reserve.tsx`)

***REMOVED******REMOVED******REMOVED******REMOVED*** Layouts

Cada grupo debe tener su `_layout.tsx`:

```typescript
// app/(player-tabs)/_layout.tsx
import { Tabs } from 'expo-router';

export default function PlayerTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand.primary,
        tabBarInactiveTintColor: colors.light.text.tertiary,
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Explorar' }} />
      {/* ... más tabs */}
    </Tabs>
  );
}
```

***REMOVED******REMOVED******REMOVED******REMOVED*** Navegación Programática

```typescript
import { useRouter } from 'expo-router';

const router = useRouter();

// Navegar
router.push('/courts/123');

// Reemplazar (sin volver)
router.replace('/(app)/(player-tabs)/home');

// Volver
router.back();
```

***REMOVED******REMOVED******REMOVED******REMOVED*** Parámetros

```typescript
import { useLocalSearchParams } from 'expo-router';

export default function CourtDetailScreen() {
  const { courtId } = useLocalSearchParams();
  // ...
}
```

***REMOVED******REMOVED******REMOVED*** Guards de Autenticación

Implementar en `_layout.tsx` de grupos protegidos:

```typescript
const { user } = useAuthStore();
const router = useRouter();

useEffect(() => {
  if (!user || !isAdmin(user)) {
    router.replace('/(app)/(player-tabs)/home');
  }
}, [user]);
```

---

***REMOVED******REMOVED*** 3. Sistema de Diseño

***REMOVED******REMOVED******REMOVED*** Paleta de Colores

```typescript
// src/styles/theme/colors.ts

export const colors = {
  brand: {
    primary: '***REMOVED***59a5d8',      // Azul océano principal
    secondary: '***REMOVED***447ba1',
    light: '***REMOVED***7fc3ec',
    dark: '***REMOVED***2c5f7c',
  },
  
  light: {
    background: {
      primary: '***REMOVED***ffffff',
      secondary: '***REMOVED***f8fafc',
    },
    surface: {
      primary: '***REMOVED***ffffff',
      secondary: '***REMOVED***f1f5f9',
    },
    text: {
      primary: '***REMOVED***0f172a',
      secondary: '***REMOVED***475569',
      tertiary: '***REMOVED***94a3b8',
      disabled: '***REMOVED***cbd5e1',
    },
    border: {
      light: '***REMOVED***e2e8f0',
      medium: '***REMOVED***cbd5e1',
      dark: '***REMOVED***94a3b8',
    },
  },
  
  dark: {
    // Similar structure
  },
  
  semantic: {
    success: '***REMOVED***10b981',
    error: '***REMOVED***ef4444',
    warning: '***REMOVED***f59e0b',
    info: '***REMOVED***3b82f6',
  },
  
  sport: {
    football: '***REMOVED***10b981',
    basketball: '***REMOVED***f97316',
    tennis: '***REMOVED***eab308',
    volleyball: '***REMOVED***8b5cf6',
    paddle: '***REMOVED***ec4899',
  },
};
```

***REMOVED******REMOVED******REMOVED*** Tipografía

```typescript
// src/styles/theme/typography.ts

export const typography = {
  // Escala de tamaños
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    lg: 17,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },
  
  // Variantes predefinidas
  variants: {
    h1: {
      fontSize: 30,
      fontWeight: '700',
      lineHeight: 38,
    },
    h2: {
      fontSize: 24,
      fontWeight: '700',
      lineHeight: 32,
    },
    h3: {
      fontSize: 20,
      fontWeight: '600',
      lineHeight: 28,
    },
    body: {
      fontSize: 15,
      fontWeight: '400',
      lineHeight: 24,
    },
    label: {
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    caption: {
      fontSize: 11,
      fontWeight: '400',
      lineHeight: 16,
    },
    button: {
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
  },
};
```

***REMOVED******REMOVED******REMOVED*** Espaciado

```typescript
// src/styles/theme/spacing.ts

export const spacing = {
  // Escala base (múltiplos de 4)
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
  
  // Tokens semánticos
  screen: {
    horizontal: 16,
    vertical: 24,
  },
  card: {
    padding: 16,
    gap: 12,
  },
  section: {
    gap: 24,
  },
  
  // Border radius
  radius: {
    none: 0,
    xs: 6,
    sm: 10,
    md: 14,
    lg: 18,
    xl: 24,
    full: 9999,
  },
};
```

***REMOVED******REMOVED******REMOVED*** Sombras

```typescript
// src/styles/theme/shadows.ts

export const shadows = {
  none: {
    shadowColor: '***REMOVED***000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  xs: {
    shadowColor: '***REMOVED***000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  sm: {
    shadowColor: '***REMOVED***000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '***REMOVED***000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  // ... lg, xl, 2xl
};
```

***REMOVED******REMOVED******REMOVED*** Uso del Sistema de Diseño

```typescript
import { StyleSheet } from 'react-native';
import { colors, spacing, typography, shadows } from '@/styles/theme';

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.background.primary,
    padding: spacing.screen.horizontal,
  },
  title: {
    ...typography.variants.h1,
    color: colors.light.text.primary,
    marginBottom: spacing[4],
  },
  card: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.lg,
    padding: spacing.card.padding,
    ...shadows.md,
  },
});
```

---

***REMOVED******REMOVED*** 4. Gestión de Estado

***REMOVED******REMOVED******REMOVED*** Zustand Stores

Crear stores con esta estructura:

```typescript
// src/store/exampleStore.ts
import { create } from 'zustand';

interface ExampleState {
  // Estado
  data: DataType | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setData: (data: DataType) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useExampleStore = create<ExampleState>((set) => ({
  // Estado inicial
  data: null,
  isLoading: false,
  error: null,
  
  // Implementación de actions
  setData: (data) => set({ data, error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set({ data: null, isLoading: false, error: null }),
}));
```

***REMOVED******REMOVED******REMOVED*** Uso en Componentes

```typescript
import { useExampleStore } from '@/store/exampleStore';

export default function Component() {
  const { data, isLoading, setData } = useExampleStore();
  
  // Usar estado y actions
}
```

***REMOVED******REMOVED******REMOVED*** React Query para Server State

```typescript
// src/features/courts/hooks/useCourts.ts
import { useQuery } from '@tanstack/react-query';
import { courtsService } from '../services/courts.service';

export function useCourts() {
  return useQuery({
    queryKey: ['courts'],
    queryFn: () => courtsService.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

export function useCourtMutation() {
  return useMutation({
    mutationFn: (data: CreateCourtDto) => courtsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courts'] });
    },
  });
}
```

---

***REMOVED******REMOVED*** 5. Autenticación y Autorización

***REMOVED******REMOVED******REMOVED*** Flujo de Autenticación

```typescript
// src/features/auth/services/auth.service.ts
import { supabase } from '@/lib/supabase/client';

export const authService = {
  async login(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  },
  
  async register(email: string, password: string, metadata: any) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: metadata },
    });
    if (error) throw error;
    return data;
  },
  
  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },
  
  async getCurrentUser() {
    const { data } = await supabase.auth.getUser();
    return data.user;
  },
};
```

***REMOVED******REMOVED******REMOVED*** Hook de Autenticación

```typescript
// src/features/auth/hooks/useAuth.ts
import { useAuthStore } from '@/store/authStore';
import { authService } from '../services/auth.service';

export function useAuth() {
  const { setUser, logout: logoutStore } = useAuthStore();
  
  const login = async (email: string, password: string) => {
    const { user } = await authService.login(email, password);
    setUser(user);
  };
  
  const logout = async () => {
    await authService.logout();
    logoutStore();
  };
  
  return { login, logout };
}
```

***REMOVED******REMOVED******REMOVED*** Roles y Permisos

```typescript
// src/utils/permissions.ts

export enum UserRole {
  GUEST = 'GUEST',
  PLAYER = 'PLAYER',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export const PERMISSIONS = {
  RESERVE_COURT: [UserRole.PLAYER, UserRole.ADMIN],
  CREATE_COURT: [UserRole.ADMIN, UserRole.SUPER_ADMIN],
  DELETE_COURT: [UserRole.SUPER_ADMIN],
  VIEW_REPORTS: [UserRole.ADMIN, UserRole.SUPER_ADMIN],
};

export function hasPermission(userRole: UserRole, permission: string) {
  return PERMISSIONS[permission]?.includes(userRole) ?? false;
}
```

---

***REMOVED******REMOVED*** 6. Servicios y APIs

***REMOVED******REMOVED******REMOVED*** Estructura de Servicios

```typescript
// src/features/courts/services/courts.service.ts
import { supabase } from '@/lib/supabase/client';
import type { Court } from '@/types/entities/court.entity';

export const courtsService = {
  async getAll(): Promise<Court[]> {
    const { data, error } = await supabase
      .from('courts')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },
  
  async getById(id: string): Promise<Court> {
    const { data, error } = await supabase
      .from('courts')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },
  
  async create(court: Partial<Court>): Promise<Court> {
    const { data, error } = await supabase
      .from('courts')
      .insert(court)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
  
  async update(id: string, updates: Partial<Court>): Promise<Court> {
    const { data, error } = await supabase
      .from('courts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
  
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('courts')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },
};
```

***REMOVED******REMOVED******REMOVED*** Configuración de Supabase

```typescript
// src/lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl;
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

***REMOVED******REMOVED******REMOVED*** React Query Client

```typescript
// src/lib/react-query/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      retry: 2,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});
```

---

***REMOVED******REMOVED*** 7. Componentes UI

***REMOVED******REMOVED******REMOVED*** Estructura de Componentes

```typescript
// src/components/ui/Button.tsx
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, spacing, typography } from '@/styles/theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  disabled?: boolean;
}

export function Button({ 
  label, 
  onPress, 
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false 
}: ButtonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        styles[`${variant}Button`],
        styles[`${size}Button`],
        (disabled || isLoading) && styles.disabledButton,
      ]}
      onPress={onPress}
      disabled={disabled || isLoading}
    >
      {isLoading ? (
        <ActivityIndicator color={getTextColor(variant)} />
      ) : (
        <Text style={[styles.label, styles[`${variant}Label`]]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: spacing.radius.md,
  },
  mdButton: {
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[6],
    minHeight: 48,
  },
  primaryButton: {
    backgroundColor: colors.brand.primary,
  },
  label: {
    ...typography.variants.button,
  },
  // ... más estilos
});
```

***REMOVED******REMOVED******REMOVED*** Componentes Básicos Requeridos

- **Button**: Botón con variantes (primary, outline, ghost)
- **Input**: Campo de texto con validación
- **Card**: Contenedor con sombra
- **Badge**: Etiqueta de estado
- **Avatar**: Imagen de perfil
- **Modal**: Diálogo modal
- **Loading**: Indicador de carga
- **Screen**: Layout base para pantallas
- **Header**: Encabezado de navegación

---

***REMOVED******REMOVED*** 8. Estándares de Código

***REMOVED******REMOVED******REMOVED*** TypeScript

```typescript
// Siempre usar tipos explícitos en interfaces públicas
interface UserProps {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

// Usar enums para valores fijos
enum CourtStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  MAINTENANCE = 'MAINTENANCE',
}

// Usar tipos genéricos cuando sea apropiado
function parseEntity<T>(data: unknown): T {
  // validation logic
  return data as T;
}
```

***REMOVED******REMOVED******REMOVED*** Naming Conventions

**Archivos**
- Componentes: `PascalCase.tsx` → `UserProfile.tsx`
- Hooks: `camelCase.ts` → `useAuth.ts`
- Servicios: `camelCase.service.ts` → `courts.service.ts`
- Types: `camelCase.entity.ts` → `user.entity.ts`
- Stores: `camelCase.ts` → `authStore.ts`

**Variables y Funciones**
- Variables: `camelCase` → `const userId = '123'`
- Funciones: `camelCase` → `function getUserById()`
- Componentes: `PascalCase` → `function UserCard()`
- Constantes: `UPPER_SNAKE_CASE` → `const MAX_RETRIES = 3`

**Booleans**
- Prefijo `is`, `has`, `should` → `isLoading`, `hasPermission`, `shouldRedirect`

***REMOVED******REMOVED******REMOVED*** Imports

```typescript
// 1. React y React Native primero
import { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

// 2. Librerías externas
import { useQuery } from '@tanstack/react-query';

// 3. Imports internos con path aliases
import { colors, spacing } from '@/styles/theme';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';

// 4. Imports de tipos al final
import type { User } from '@/types/entities/user.entity';
```

***REMOVED******REMOVED******REMOVED*** Componentes

```typescript
/**
 * UserCard Component
 * Muestra información básica de un usuario
 */

import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/styles/theme';
import type { User } from '@/types/entities/user.entity';

interface UserCardProps {
  user: User;
  onPress?: () => void;
}

export function UserCard({ user, onPress }: UserCardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.name}>{user.name}</Text>
      <Text style={styles.email}>{user.email}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.card.padding,
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.lg,
  },
  name: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
  },
  email: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
});
```

***REMOVED******REMOVED******REMOVED*** Hooks Personalizados

```typescript
// src/features/courts/hooks/useCourt.ts

import { useQuery } from '@tanstack/react-query';
import { courtsService } from '../services/courts.service';

export function useCourt(courtId: string) {
  return useQuery({
    queryKey: ['court', courtId],
    queryFn: () => courtsService.getById(courtId),
    enabled: !!courtId,
  });
}
```

***REMOVED******REMOVED******REMOVED*** Error Handling

```typescript
// Servicios: throw errors
async function getUser(id: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data;
}

// Componentes: try-catch
async function handleSubmit() {
  try {
    setLoading(true);
    await createUser(formData);
    router.push('/success');
  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
}
```

---

***REMOVED******REMOVED*** 9. Base de Datos

***REMOVED******REMOVED******REMOVED*** Estructura de Entidades

```typescript
// src/types/entities/court.entity.ts

export interface Court {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  sportId: string;
  ownerId: string;
  price: number;
  images: string[];
  amenities: string[];
  status: CourtStatus;
  createdAt: Date;
  updatedAt: Date;
}
```

***REMOVED******REMOVED******REMOVED*** Convenciones de BD

**Nombres de Tablas**: `snake_case` plural
- `users`, `courts`, `reservations`, `team_members`

**Nombres de Columnas**: `snake_case`
- `user_id`, `created_at`, `is_active`

**Foreign Keys**: `{table}_id`
- `user_id`, `court_id`, `sport_id`

**Timestamps**: Siempre incluir
- `created_at TIMESTAMP DEFAULT NOW()`
- `updated_at TIMESTAMP DEFAULT NOW()`

***REMOVED******REMOVED******REMOVED*** Row Level Security (RLS)

```sql
-- Habilitar RLS
ALTER TABLE courts ENABLE ROW LEVEL SECURITY;

-- Policy para lectura pública
CREATE POLICY "Courts are viewable by everyone"
ON courts FOR SELECT
USING (status = 'ACTIVE');

-- Policy para owners
CREATE POLICY "Owners can update their courts"
ON courts FOR UPDATE
USING (auth.uid() = owner_id);
```

---

***REMOVED******REMOVED*** 10. Testing

***REMOVED******REMOVED******REMOVED*** Unit Tests

```typescript
// src/features/courts/services/__tests__/courts.service.test.ts

import { courtsService } from '../courts.service';
import { supabase } from '@/lib/supabase/client';

jest.mock('@/lib/supabase/client');

describe('CourtsService', () => {
  describe('getAll', () => {
    it('should return all courts', async () => {
      const mockCourts = [{ id: '1', name: 'Court 1' }];
      
      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockResolvedValue({
            data: mockCourts,
            error: null,
          }),
        }),
      });
      
      const result = await courtsService.getAll();
      expect(result).toEqual(mockCourts);
    });
  });
});
```

***REMOVED******REMOVED******REMOVED*** Component Tests

```typescript
// src/components/ui/__tests__/Button.test.tsx

import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '../Button';

describe('Button', () => {
  it('should render label', () => {
    const { getByText } = render(
      <Button label="Click me" onPress={() => {}} />
    );
    expect(getByText('Click me')).toBeTruthy();
  });
  
  it('should call onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button label="Click me" onPress={onPress} />
    );
    
    fireEvent.press(getByText('Click me'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
```

---

***REMOVED******REMOVED*** Comandos Esenciales

```bash
***REMOVED*** Desarrollo
npm start                 ***REMOVED*** Iniciar Expo
npm run android          ***REMOVED*** Android
npm run ios              ***REMOVED*** iOS
npm run web              ***REMOVED*** Web

***REMOVED*** Limpieza
npx expo start -c        ***REMOVED*** Limpiar caché

***REMOVED*** TypeScript
npx tsc --noEmit         ***REMOVED*** Verificar tipos

***REMOVED*** Testing
npm test                 ***REMOVED*** Run tests
npm test -- --coverage   ***REMOVED*** Con cobertura

***REMOVED*** Build
eas build --platform android
eas build --platform ios

***REMOVED*** Dependencias
npm install {package}    ***REMOVED*** Instalar
npm update               ***REMOVED*** Actualizar
```

---

***REMOVED******REMOVED*** Variables de Entorno

```bash
***REMOVED*** .env
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=xxx
EXPO_PUBLIC_API_URL=https://api.example.com
```

```typescript
// Uso en código
import Constants from 'expo-constants';

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl;
```

---

***REMOVED******REMOVED*** Mejores Prácticas Generales

1. **Un componente, una responsabilidad**: Mantener componentes pequeños y enfocados
2. **Composition over inheritance**: Preferir composición de componentes
3. **Keep it simple**: Soluciones simples sobre complejas
4. **Performance first**: Optimizar desde el inicio (useMemo, useCallback)
5. **Mobile first**: Diseñar primero para móvil
6. **Offline first**: Considerar estados sin conexión
7. **Accessibility**: Usar accessibilityLabel, accessibilityRole
8. **Type everything**: TypeScript estricto en todo
9. **Document complex logic**: Comentar lógica no obvia
10. **Test critical paths**: Testing en flujos críticos

---

**Versión: 1.0.0**  
**Última actualización: Enero 2026**
