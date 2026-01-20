***REMOVED*** 01 - Estándares del Proyecto ReTico

**Última actualización:** 20 de enero de 2026

---

***REMOVED******REMOVED*** 📁 1. Estructura de Archivos

Cada componente/screen debe seguir esta estructura organizada:

```
ComponentName/
├── index.ts             ***REMOVED*** Re-exporta el componente
├── ComponentName.tsx    ***REMOVED*** Implementación del componente
└── styles.ts           ***REMOVED*** Estilos (opcional, si son complejos)
```

***REMOVED******REMOVED******REMOVED*** Ejemplo:
```
src/features/courts/components/CourtCard/
├── index.ts            ***REMOVED*** export * from './CourtCard';
├── CourtCard.tsx       ***REMOVED*** export const CourtCard = () => { ... }
└── styles.ts           ***REMOVED*** export const styles = StyleSheet.create({ ... })
```

---

***REMOVED******REMOVED*** 🔗 2. Imports con Alias

**REGLA CRÍTICA**: SIEMPRE usar alias `@/` en lugar de rutas relativas `../../../`

***REMOVED******REMOVED******REMOVED*** ✅ Correcto:
```typescript
import { colors } from '@/styles/theme/colors';
import { useAuthStore } from '@/store';
import { CourtCard } from '@/features/courts/components/CourtCard';
import { Court } from '@/types';
```

***REMOVED******REMOVED******REMOVED*** ❌ Incorrecto:
```typescript
import { colors } from '../../../styles/theme/colors';
import { useAuthStore } from '../../../store';
import { CourtCard } from '../../components/CourtCard';
```

***REMOVED******REMOVED******REMOVED*** Configuración (tsconfig.json):
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

---

***REMOVED******REMOVED*** 📤 3. Exports

***REMOVED******REMOVED******REMOVED*** Componentes y Servicios: Named Exports
```typescript
// CourtCard.tsx
export const CourtCard = memo(function CourtCard(props: CourtCardProps) {
  return <View>...</View>;
});

// courts.service.ts
export const getCourts = async () => { ... };
export const getCourtById = async (id: number) => { ... };
```

***REMOVED******REMOVED******REMOVED*** Screens: Default Export
```typescript
// CourtsListScreen.tsx
export default memo(function CourtsListScreen() {
  return <View>...</View>;
});

// app/(app)/(tabs)/courts.tsx
export { default } from '@/features/courts/screens/CourtsListScreen';
```

***REMOVED******REMOVED******REMOVED*** Barrel Files (index.ts): Re-export
```typescript
// src/features/courts/components/index.ts
export * from './CourtCard';
export * from './CourtMap';
export * from './ScheduleSelector';
```

---

***REMOVED******REMOVED*** 🎨 4. Colores y Estilos

***REMOVED******REMOVED******REMOVED*** REGLA CRÍTICA: NO usar colores hardcoded

**NUNCA** usar valores hexadecimales directamente en los componentes:
- ❌ `***REMOVED***10b981`, `***REMOVED***333`, `***REMOVED***666`, `***REMOVED***fff`, `***REMOVED***000`

**SIEMPRE** usar el sistema de temas:

***REMOVED******REMOVED******REMOVED*** ✅ Correcto:
```typescript
import { useThemedColors } from '@/hooks';

function MyComponent() {
  const colors = useThemedColors();
  
  return (
    <View style={{
      backgroundColor: colors.background.primary,
      borderColor: colors.border.medium,
    }}>
      <Text style={{ color: colors.text.primary }}>
        Hola
      </Text>
    </View>
  );
}
```

***REMOVED******REMOVED******REMOVED*** ❌ Incorrecto:
```typescript
function MyComponent() {
  return (
    <View style={{
      backgroundColor: '***REMOVED***fff',
      borderColor: '***REMOVED***e5e5e5',
    }}>
      <Text style={{ color: '***REMOVED***333' }}>
        Hola
      </Text>
    </View>
  );
}
```

***REMOVED******REMOVED******REMOVED*** Paleta Disponible:
```typescript
const colors = useThemedColors();

// Backgrounds
colors.background.primary    // Fondo principal
colors.background.secondary  // Fondo de cards
colors.background.tertiary   // Fondo de secciones

// Text
colors.text.primary         // Texto principal
colors.text.secondary       // Texto secundario
colors.text.tertiary        // Texto deshabilitado
colors.text.inverse         // Texto sobre fondos oscuros

// Borders
colors.border.light         // Bordes sutiles
colors.border.medium        // Bordes normales
colors.border.dark          // Bordes prominentes

// Brand
colors.primary[500]         // Color primario
colors.primary[600]         // Color primario oscuro
colors.success             // Verde éxito
colors.error               // Rojo error
colors.warning             // Amarillo warning

// Estado
colors.isDark              // boolean - ¿Está en modo oscuro?
```

---

***REMOVED******REMOVED*** 📝 5. TypeScript

***REMOVED******REMOVED******REMOVED*** Props Interface
```typescript
interface CourtCardProps {
  court: Court;
  onPress?: () => void;
  showRating?: boolean;
}

export const CourtCard = memo(function CourtCard({
  court,
  onPress,
  showRating = true,
}: CourtCardProps) {
  // ...
});
```

***REMOVED******REMOVED******REMOVED*** Tipos de Entidades
```typescript
// Importar desde types/
import { Court, User, Reservation } from '@/types';

// NO duplicar definiciones
```

***REMOVED******REMOVED******REMOVED*** Enums
```typescript
// Usar enums del sistema
import { ReservationStatus, YesNo } from '@/types';

const status: ReservationStatus = ReservationStatus.PENDING;
const isActive: YesNo = YesNo.YES;
```

---

***REMOVED******REMOVED*** 🪵 6. Logging

***REMOVED******REMOVED******REMOVED*** En Producción:
```typescript
// ✅ Solo errores críticos
try {
  await createReservation(data);
} catch (error) {
  console.error('Error creating reservation:', error);
}
```

***REMOVED******REMOVED******REMOVED*** En Desarrollo:
```typescript
// ⚠️ Remover antes de commit
console.log('Debug data:', data); // QUITAR

// ✅ Mejor usar debugger
if (__DEV__) {
  console.log('Dev only:', data);
}
```

---

***REMOVED******REMOVED*** 📦 7. Imports Order

Organizar imports en este orden:

```typescript
// 1. React/React Native
import React, { memo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';

// 2. Librerías externas
import { useQuery } from '@tanstack/react-query';

// 3. Features
import { useAuth } from '@/features/auth/hooks/useAuth';

// 4. Components
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

// 5. Stores y Hooks
import { useAuthStore } from '@/store';
import { useThemedColors } from '@/hooks';

// 6. Types
import type { Court } from '@/types';

// 7. Utils y Styles
import { formatDate } from '@/utils/dateHelpers';
import { spacing } from '@/styles/theme';
```

---

***REMOVED******REMOVED*** 🔐 8. Nomenclatura

***REMOVED******REMOVED******REMOVED*** Archivos:
- **Componentes**: PascalCase → `CourtCard.tsx`
- **Hooks**: camelCase → `useAuth.ts`, `useCourts.ts`
- **Services**: camelCase → `courts.service.ts`
- **Types**: PascalCase → `User.ts`, `Court.ts`
- **Stores**: camelCase → `authStore.ts`, `themeStore.ts`
- **Utils**: camelCase → `dateHelpers.ts`

***REMOVED******REMOVED******REMOVED*** Variables y Funciones:
```typescript
// Variables: camelCase
const userName = 'Juan';
const courtList = [];

// Funciones: camelCase
function getCourts() { }
const handlePress = () => { };

// Constantes: UPPER_SNAKE_CASE
const MAX_TEAMS = 5;
const API_TIMEOUT = 10000;

// Componentes: PascalCase
const CourtCard = () => { };
export default function CourtsScreen() { }
```

---

***REMOVED******REMOVED*** ⚡ 9. Performance

***REMOVED******REMOVED******REMOVED*** Usar memo para componentes
```typescript
export const CourtCard = memo(function CourtCard(props: CourtCardProps) {
  // ...
});
```

***REMOVED******REMOVED******REMOVED*** useCallback para funciones
```typescript
const handlePress = useCallback(() => {
  navigation.navigate('CourtDetail', { id: court.cnc_id });
}, [court.cnc_id, navigation]);
```

***REMOVED******REMOVED******REMOVED*** useMemo para cálculos costosos
```typescript
const totalPrice = useMemo(() => {
  return calculateReservationPrice(
    court.cnc_precio_hora,
    startTime,
    endTime
  );
}, [court.cnc_precio_hora, startTime, endTime]);
```

---

***REMOVED******REMOVED*** 🧪 10. Testing (Futuro)

***REMOVED******REMOVED******REMOVED*** Nomenclatura de tests:
```
CourtCard.test.tsx
courts.service.test.ts
useAuth.test.ts
```

***REMOVED******REMOVED******REMOVED*** Estructura:
```typescript
describe('CourtCard', () => {
  it('should render court name', () => {
    // test
  });
  
  it('should call onPress when pressed', () => {
    // test
  });
});
```

---

***REMOVED******REMOVED*** 📋 11. Comentarios

***REMOVED******REMOVED******REMOVED*** ✅ Buenos comentarios:
```typescript
// Calculate total price based on hourly rate and duration
const totalPrice = calculateReservationPrice(...);

/**
 * Verifica si el usuario puede crear más equipos
 * según los límites de su plan
 */
function canCreateTeam(user: User): boolean {
  // ...
}
```

***REMOVED******REMOVED******REMOVED*** ❌ Malos comentarios:
```typescript
// Get courts
const courts = getCourts(); // NO

// Loop through items
items.forEach(item => { }); // NO
```

---

***REMOVED******REMOVED*** ✨ 12. Código Limpio

***REMOVED******REMOVED******REMOVED*** Evitar Magic Numbers:
```typescript
// ❌ Malo
if (status === 'PENDIENTE') { }

// ✅ Bueno
if (status === ReservationStatus.PENDING) { }
```

***REMOVED******REMOVED******REMOVED*** Funciones pequeñas:
```typescript
// ❌ Malo - función larga
function processReservation(data) {
  // 100+ líneas
}

// ✅ Bueno - dividir
function validateReservation(data) { }
function saveReservation(data) { }
function notifyUser(data) { }
```

***REMOVED******REMOVED******REMOVED*** Nombres descriptivos:
```typescript
// ❌ Malo
const d = new Date();
const usr = getUser();

// ✅ Bueno
const createdAt = new Date();
const currentUser = getUser();
```

---

***REMOVED******REMOVED*** 🎯 Checklist antes de Commit

- [ ] ✅ Todos los imports usan alias `@/`
- [ ] ✅ No hay colores hardcoded
- [ ] ✅ Removidos todos los `console.log` de debug
- [ ] ✅ Tipos importados desde `@/types`
- [ ] ✅ Componentes con `memo()`
- [ ] ✅ Props con interface
- [ ] ✅ Código formateado (Prettier)
- [ ] ✅ Sin errores de TypeScript
- [ ] ✅ Sin warnings de ESLint

---

**Siguiente:** [02 - Modelo de Base de Datos](./02_MODELO_BD.md)
