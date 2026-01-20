***REMOVED*** 04 - Sistema de Temas (Dark Mode)

**ReTico App - ThemeStore con Zustand**  
**Última actualización:** 20 de enero de 2026

---

***REMOVED******REMOVED*** 📖 Descripción General

Sistema completo de temas con soporte para modo claro, oscuro y automático (según preferencia del sistema). Construido con Zustand y persistido en AsyncStorage.

---

***REMOVED******REMOVED*** 🏗️ Arquitectura

```
src/
├── store/
│   └── themeStore.ts              ***REMOVED*** Store Zustand con persistencia
├── hooks/
│   ├── useThemedColors.ts         ***REMOVED*** Hook principal de colores
│   ├── use-color-scheme.ts        ***REMOVED*** Detección tema (mobile)
│   └── use-color-scheme.web.ts    ***REMOVED*** Detección tema (web)
└── styles/
    └── theme/
        ├── colors.ts              ***REMOVED*** Paleta light/dark
        ├── spacing.ts             ***REMOVED*** Espaciado
        └── typography.ts          ***REMOVED*** Tipografía
```

---

***REMOVED******REMOVED*** 🎨 ThemeStore

```typescript
// src/store/themeStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  mode: ThemeMode;
  isDark: boolean;
  
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'system',
      isDark: false,
      
      setTheme: (mode) => {
        const systemIsDark = /* detectar sistema */;
        const isDark = mode === 'dark' || (mode === 'system' && systemIsDark);
        set({ mode, isDark });
      },
      
      toggleTheme: () => {
        const currentMode = get().mode;
        const newMode = currentMode === 'light' ? 'dark' : 'light';
        get().setTheme(newMode);
      },
    }),
    {
      name: 'theme-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
```

---

***REMOVED******REMOVED*** 🎨 Paleta de Colores

***REMOVED******REMOVED******REMOVED*** colors.ts

```typescript
// src/styles/theme/colors.ts

export const colors = {
  // Light Mode
  light: {
    background: {
      primary: '***REMOVED***FFFFFF',
      secondary: '***REMOVED***F8F9FA',
      tertiary: '***REMOVED***F1F3F5',
    },
    text: {
      primary: '***REMOVED***212121',
      secondary: '***REMOVED***616161',
      tertiary: '***REMOVED***9E9E9E',
      inverse: '***REMOVED***FFFFFF',
    },
    border: {
      light: '***REMOVED***E0E0E0',
      medium: '***REMOVED***BDBDBD',
      dark: '***REMOVED***757575',
    },
    primary: {
      50: '***REMOVED***E3F2FD',
      100: '***REMOVED***BBDEFB',
      200: '***REMOVED***90CAF9',
      300: '***REMOVED***64B5F6',
      400: '***REMOVED***42A5F5',
      500: '***REMOVED***2196F3',
      600: '***REMOVED***1E88E5',
      700: '***REMOVED***1976D2',
      800: '***REMOVED***1565C0',
      900: '***REMOVED***0D47A1',
    },
    success: '***REMOVED***4CAF50',
    error: '***REMOVED***F44336',
    warning: '***REMOVED***FF9800',
    info: '***REMOVED***2196F3',
  },
  
  // Dark Mode (GitHub-inspired)
  dark: {
    background: {
      primary: '***REMOVED***0d1117',      // Negro profundo
      secondary: '***REMOVED***161b22',    // Ligeramente más claro
      tertiary: '***REMOVED***21262d',     // Cards/secciones
    },
    text: {
      primary: '***REMOVED***e6edf3',      // Blanco brillante
      secondary: '***REMOVED***8b949e',    // Gris medio
      tertiary: '***REMOVED***6e7681',     // Gris oscuro
      inverse: '***REMOVED***0d1117',      // Negro (para texto sobre claro)
    },
    border: {
      light: '***REMOVED***30363d',        // Bordes sutiles
      medium: '***REMOVED***3d444d',       // Bordes normales
      dark: '***REMOVED***484f58',         // Bordes prominentes
    },
    primary: {
      50: '***REMOVED***1c2a42',
      100: '***REMOVED***243a5e',
      200: '***REMOVED***2d4a7a',
      300: '***REMOVED***365a96',
      400: '***REMOVED***3f6ab2',
      500: '***REMOVED***58a6ff',         // Azul brillante (accent)
      600: '***REMOVED***79b8ff',
      700: '***REMOVED***9ac9ff',
      800: '***REMOVED***bbdbff',
      900: '***REMOVED***dcedff',
    },
    success: '***REMOVED***3fb950',       // Verde brillante
    error: '***REMOVED***f85149',         // Rojo brillante
    warning: '***REMOVED***d29922',       // Amarillo/naranja
    info: '***REMOVED***58a6ff',          // Azul brillante
  },
};

// Sport colors (siempre iguales)
export const sportColors = {
  futbol: '***REMOVED***4CAF50',
  basketball: '***REMOVED***FF9800',
  tennis: '***REMOVED***2196F3',
  volleyball: '***REMOVED***9C27B0',
  padel: '***REMOVED***00BCD4',
  default: '***REMOVED***757575',
};
```

---

***REMOVED******REMOVED*** 🪝 useThemedColors Hook

```typescript
// src/hooks/useThemedColors.ts
import { useMemo } from 'react';
import { useThemeStore } from '@/store/themeStore';
import { colors } from '@/styles/theme/colors';

export function useThemedColors() {
  const isDark = useThemeStore((state) => state.isDark);
  
  return useMemo(() => {
    const theme = isDark ? colors.dark : colors.light;
    
    return {
      ...theme,
      isDark,
    };
  }, [isDark]);
}
```

---

***REMOVED******REMOVED*** 🔧 Detección del Tema del Sistema

***REMOVED******REMOVED******REMOVED*** Mobile (iOS/Android)

```typescript
// src/hooks/use-color-scheme.ts
import { useColorScheme as useRNColorScheme } from 'react-native';

export function useColorScheme() {
  return useRNColorScheme();
}
```

***REMOVED******REMOVED******REMOVED*** Web

```typescript
// src/hooks/use-color-scheme.web.ts
import { useEffect, useState } from 'react';

export function useColorScheme() {
  const [scheme, setScheme] = useState<'light' | 'dark'>('light');
  
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setScheme(mediaQuery.matches ? 'dark' : 'light');
    
    const listener = (e: MediaQueryListEvent) => {
      setScheme(e.matches ? 'dark' : 'light');
    };
    
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);
  
  return scheme;
}
```

---

***REMOVED******REMOVED*** 🎨 Uso en Componentes

***REMOVED******REMOVED******REMOVED*** Ejemplo Básico

```typescript
import { useThemedColors } from '@/hooks';

export function CourtCard({ court }: { court: Court }) {
  const colors = useThemedColors();
  
  return (
    <View style={{
      backgroundColor: colors.background.secondary,
      borderColor: colors.border.medium,
      borderWidth: 1,
      borderRadius: 12,
      padding: 16,
    }}>
      <Text style={{ color: colors.text.primary, fontSize: 18, fontWeight: 'bold' }}>
        {court.cnc_nombre}
      </Text>
      <Text style={{ color: colors.text.secondary, marginTop: 4 }}>
        {court.cnc_direccion}
      </Text>
    </View>
  );
}
```

***REMOVED******REMOVED******REMOVED*** Con StyleSheet

```typescript
import { StyleSheet } from 'react-native';
import { useThemedColors } from '@/hooks';

export function ProfileScreen() {
  const colors = useThemedColors();
  const styles = makeStyles(colors);
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Perfil</Text>
    </View>
  );
}

const makeStyles = (colors: ReturnType<typeof useThemedColors>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
      padding: 16,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text.primary,
    },
  });
```

---

***REMOVED******REMOVED*** 🎛️ Theme Toggle Component

```typescript
// src/components/layout/ThemeToggle.tsx
import { Pressable } from 'react-native';
import { Moon, Sun } from 'lucide-react-native';
import { useThemeStore } from '@/store/themeStore';
import { useThemedColors } from '@/hooks';

export function ThemeToggle() {
  const colors = useThemedColors();
  const { mode, toggleTheme } = useThemeStore();
  
  return (
    <Pressable
      onPress={toggleTheme}
      style={{
        padding: 8,
        borderRadius: 8,
        backgroundColor: colors.background.tertiary,
      }}
    >
      {colors.isDark ? (
        <Sun size={24} color={colors.text.primary} />
      ) : (
        <Moon size={24} color={colors.text.primary} />
      )}
    </Pressable>
  );
}
```

---

***REMOVED******REMOVED*** 🎨 Theme Selector (3 opciones)

```typescript
// src/features/settings/components/ThemeSelector.tsx
import { useThemeStore } from '@/store/themeStore';
import { useThemedColors } from '@/hooks';

export function ThemeSelector() {
  const colors = useThemedColors();
  const { mode, setTheme } = useThemeStore();
  
  const options = [
    { value: 'light', label: 'Claro', icon: 'sun' },
    { value: 'dark', label: 'Oscuro', icon: 'moon' },
    { value: 'system', label: 'Sistema', icon: 'smartphone' },
  ] as const;
  
  return (
    <View>
      <Text style={{ color: colors.text.primary, fontSize: 16, marginBottom: 12 }}>
        Tema
      </Text>
      
      {options.map((option) => (
        <Pressable
          key={option.value}
          onPress={() => setTheme(option.value)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 16,
            backgroundColor: mode === option.value 
              ? colors.primary[500] 
              : colors.background.secondary,
            borderRadius: 8,
            marginBottom: 8,
          }}
        >
          <Text style={{
            color: mode === option.value ? '***REMOVED***fff' : colors.text.primary,
            fontSize: 16,
          }}>
            {option.label}
          </Text>
          
          {mode === option.value && (
            <Check size={20} color="***REMOVED***fff" style={{ marginLeft: 'auto' }} />
          )}
        </Pressable>
      ))}
    </View>
  );
}
```

---

***REMOVED******REMOVED*** 🎨 Colores Semánticos

***REMOVED******REMOVED******REMOVED*** Éxito, Error, Warning, Info

```typescript
export function StatusBadge({ status }: { status: ReservationStatus }) {
  const colors = useThemedColors();
  
  const statusColors = {
    [ReservationStatus.PENDING]: colors.warning,
    [ReservationStatus.ACCEPTED]: colors.success,
    [ReservationStatus.REJECTED]: colors.error,
    [ReservationStatus.CANCELLED]: colors.text.tertiary,
    [ReservationStatus.PAID]: colors.success,
  };
  
  return (
    <View style={{
      backgroundColor: statusColors[status] + '20', // 20% opacity
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    }}>
      <Text style={{ color: statusColors[status], fontWeight: '600' }}>
        {status}
      </Text>
    </View>
  );
}
```

---

***REMOVED******REMOVED*** 🎨 Excepciones Permitidas

Algunos colores pueden ser fijos:

***REMOVED******REMOVED******REMOVED*** ✅ Permitido:

```typescript
// 1. Iconos de deportes (siempre coloridos)
import { sportColors } from '@/styles/theme/colors';
<Icon color={sportColors.futbol} />

// 2. Rating stars (siempre amarillo)
<Star color="***REMOVED***fbbf24" fill="***REMOVED***fbbf24" />

// 3. Iconos sobre fondos de color sólido
<View style={{ backgroundColor: colors.primary[500] }}>
  <User color="***REMOVED***fff" size={20} />
</View>

// 4. Gradientes decorativos
<LinearGradient colors={['***REMOVED***667eea', '***REMOVED***764ba2']}>
  {/* ... */}
</LinearGradient>
```

***REMOVED******REMOVED******REMOVED*** ❌ NO Permitido:

```typescript
// Colores de UI que deben cambiar con el tema
<View style={{ backgroundColor: '***REMOVED***fff' }}>  // ❌
<Text style={{ color: '***REMOVED***333' }}>           // ❌
<View style={{ borderColor: '***REMOVED***e5e5e5' }}>  // ❌
```

---

***REMOVED******REMOVED*** 🌈 Paleta Completa

***REMOVED******REMOVED******REMOVED*** Background

```typescript
colors.background.primary    // Fondo principal de la app
colors.background.secondary  // Cards, secciones elevadas
colors.background.tertiary   // Inputs, áreas diferenciadas
```

***REMOVED******REMOVED******REMOVED*** Text

```typescript
colors.text.primary         // Títulos, texto principal
colors.text.secondary       // Subtítulos, descripciones
colors.text.tertiary        // Texto deshabilitado, placeholders
colors.text.inverse         // Texto sobre fondos de color
```

***REMOVED******REMOVED******REMOVED*** Border

```typescript
colors.border.light         // Bordes sutiles (separadores)
colors.border.medium        // Bordes normales (cards)
colors.border.dark          // Bordes prominentes (inputs focused)
```

***REMOVED******REMOVED******REMOVED*** Primary (Azul)

```typescript
colors.primary[50]  // Muy claro (backgrounds)
colors.primary[100] // ...
colors.primary[500] // Color principal (botones)
colors.primary[600] // Hover/pressed
colors.primary[900] // Muy oscuro
```

***REMOVED******REMOVED******REMOVED*** Semantic

```typescript
colors.success    // Verde - operaciones exitosas
colors.error      // Rojo - errores, rechazos
colors.warning    // Naranja - advertencias, pendientes
colors.info       // Azul - información
```

---

***REMOVED******REMOVED*** 📱 StatusBar

```typescript
// app/_layout.tsx
import { StatusBar } from 'expo-status-bar';
import { useThemedColors } from '@/hooks';

export default function RootLayout() {
  const colors = useThemedColors();
  
  return (
    <>
      <StatusBar style={colors.isDark ? 'light' : 'dark'} />
      <Slot />
    </>
  );
}
```

---

***REMOVED******REMOVED*** 🎨 Animaciones de Transición

```typescript
// src/hooks/useThemedColors.ts con animación
import { useEffect } from 'react';
import { Animated } from 'react-native';

export function useThemedColors() {
  const isDark = useThemeStore((state) => state.isDark);
  const animatedValue = useRef(new Animated.Value(isDark ? 1 : 0)).current;
  
  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isDark ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isDark]);
  
  const backgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.light.background.primary, colors.dark.background.primary],
  });
  
  return {
    // ... colores normales
    animated: {
      backgroundColor,
    },
  };
}
```

---

***REMOVED******REMOVED*** 🧪 Testing

```typescript
// useThemedColors.test.ts
import { renderHook } from '@testing-library/react-hooks';
import { useThemedColors } from './useThemedColors';
import { useThemeStore } from '@/store/themeStore';

describe('useThemedColors', () => {
  it('should return light colors by default', () => {
    const { result } = renderHook(() => useThemedColors());
    
    expect(result.current.background.primary).toBe('***REMOVED***FFFFFF');
    expect(result.current.isDark).toBe(false);
  });
  
  it('should return dark colors when theme is dark', () => {
    useThemeStore.setState({ isDark: true });
    const { result } = renderHook(() => useThemedColors());
    
    expect(result.current.background.primary).toBe('***REMOVED***0d1117');
    expect(result.current.isDark).toBe(true);
  });
});
```

---

***REMOVED******REMOVED*** 📋 Checklist de Implementación

- [ ] ✅ ThemeStore creado con persistencia
- [ ] ✅ useThemedColors implementado
- [ ] ✅ Paleta light/dark definida
- [ ] ✅ ThemeToggle agregado al header
- [ ] ✅ StatusBar responde al tema
- [ ] ✅ Todos los componentes usan useThemedColors
- [ ] ✅ No hay colores hardcoded en UI
- [ ] ✅ Detección de tema del sistema funciona
- [ ] ✅ Transiciones suaves entre temas

---

***REMOVED******REMOVED*** 🎨 Recursos

- **Paleta Dark**: Inspirada en GitHub Dark y VS Code
- **Contraste**: WCAG AAA compliant
- **Persistencia**: AsyncStorage automático
- **Performance**: Memoización con useMemo

---

**Siguiente:** [05 - Arquitectura de Features](./05_ARQUITECTURA.md)
