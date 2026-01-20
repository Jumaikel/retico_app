***REMOVED*** 🎨 Guía de Diseño - ReTico

**Sistema de diseño moderno y minimalista**

---

***REMOVED******REMOVED*** 📚 Índice

1. [Colores](***REMOVED***-colores)
2. [Tipografía](***REMOVED***-tipografía)
3. [Espaciado](***REMOVED***-espaciado)
4. [Sombras](***REMOVED***-sombras)
5. [Gradientes](***REMOVED***-gradientes)
6. [Ejemplos de Uso](***REMOVED***-ejemplos-de-uso)

---

***REMOVED******REMOVED*** 🎨 Colores

***REMOVED******REMOVED******REMOVED*** Paleta de Marca

```typescript
import { colors } from '@/styles/theme';

// Colores principales
colors.brand.primary        // ***REMOVED***59a5d8 - Azure suave
colors.brand.primaryDark    // ***REMOVED***386fa4 - Azure profundo
colors.brand.primaryLight   // ***REMOVED***84d2f6 - Azure claro
colors.brand.accent         // ***REMOVED***91e5f6 - Cyan brillante
colors.brand.dark           // ***REMOVED***133c55 - Navy oscuro
```

***REMOVED******REMOVED******REMOVED*** Tema Claro

```typescript
// Backgrounds
colors.light.background.primary    // ***REMOVED***ffffff
colors.light.background.secondary  // ***REMOVED***f8fafc
colors.light.background.tertiary   // ***REMOVED***f1f5f9

// Texto
colors.light.text.primary      // ***REMOVED***0f172a - Alta legibilidad
colors.light.text.secondary    // ***REMOVED***475569 - Textos secundarios
colors.light.text.tertiary     // ***REMOVED***94a3b8 - Hints, placeholders
colors.light.text.onPrimary    // ***REMOVED***ffffff - Texto sobre primary

// Bordes
colors.light.border.light      // ***REMOVED***f1f5f9 - Muy sutil
colors.light.border.medium     // ***REMOVED***e2e8f0 - Normal
colors.light.border.strong     // ***REMOVED***cbd5e1 - Destacado
```

***REMOVED******REMOVED******REMOVED*** Tema Oscuro

```typescript
// Backgrounds
colors.dark.background.primary    // ***REMOVED***0f172a
colors.dark.background.secondary  // ***REMOVED***1e293b
colors.dark.background.tertiary   // ***REMOVED***334155

// Texto
colors.dark.text.primary       // ***REMOVED***f8fafc
colors.dark.text.secondary     // ***REMOVED***cbd5e1
colors.dark.text.tertiary      // ***REMOVED***94a3b8
colors.dark.text.onPrimary     // ***REMOVED***0f172a

// Bordes
colors.dark.border.light       // ***REMOVED***334155
colors.dark.border.medium      // ***REMOVED***475569
colors.dark.border.strong      // ***REMOVED***64748b
```

***REMOVED******REMOVED******REMOVED*** Colores Semánticos

```typescript
// Success (verde)
colors.semantic.success.main   // ***REMOVED***22c55e
colors.semantic.success.bg     // ***REMOVED***f0fdf4 (light)
colors.semantic.success.bgDark // ***REMOVED***14532d (dark)

// Error (rojo)
colors.semantic.error.main     // ***REMOVED***ef4444
colors.semantic.error.bg       // ***REMOVED***fef2f2

// Warning (amarillo)
colors.semantic.warning.main   // ***REMOVED***f59e0b
colors.semantic.warning.bg     // ***REMOVED***fffbeb

// Info (azul)
colors.semantic.info.main      // ***REMOVED***0ea5e9
colors.semantic.info.bg        // ***REMOVED***f0f9ff
```

***REMOVED******REMOVED******REMOVED*** Colores de Deportes

```typescript
colors.sport.futbol       // ***REMOVED***22c55e
colors.sport.basketball   // ***REMOVED***f97316
colors.sport.tennis       // ***REMOVED***3b82f6
colors.sport.volleyball   // ***REMOVED***a855f7
colors.sport.padel        // ***REMOVED***06b6d4
colors.sport.natacion     // ***REMOVED***0ea5e9
colors.sport.gimnasio     // ***REMOVED***ef4444
colors.sport.default      // ***REMOVED***64748b
```

---

***REMOVED******REMOVED*** ✍️ Tipografía

***REMOVED******REMOVED******REMOVED*** Familias de Fuentes

```typescript
import { typography } from '@/styles/theme';

typography.fontFamily.regular    // 'System'
typography.fontFamily.medium     // 'System'
typography.fontFamily.semibold   // 'System'
typography.fontFamily.bold       // 'System'
```

***REMOVED******REMOVED******REMOVED*** Tamaños de Texto

```typescript
typography.fontSize.xs      // 11
typography.fontSize.sm      // 13
typography.fontSize.base    // 15
typography.fontSize.md      // 16
typography.fontSize.lg      // 18
typography.fontSize.xl      // 20
typography.fontSize['2xl']  // 24
typography.fontSize['3xl']  // 28
typography.fontSize['4xl']  // 32
typography.fontSize['5xl']  // 36
```

***REMOVED******REMOVED******REMOVED*** Variantes Predefinidas

```typescript
// Headers
typography.variants.h1      // 32px, bold, -0.5 tracking
typography.variants.h2      // 28px, bold, -0.25 tracking
typography.variants.h3      // 24px, semibold
typography.variants.h4      // 20px, semibold
typography.variants.h5      // 18px, semibold
typography.variants.h6      // 16px, semibold

// Body
typography.variants.bodyLarge   // 16px
typography.variants.body        // 15px
typography.variants.bodySmall   // 13px

// Labels
typography.variants.label       // 15px, medium
typography.variants.labelSmall  // 13px, medium

// Caption
typography.variants.caption     // 11px

// Button
typography.variants.button      // 15px, semibold, 0.25 tracking
typography.variants.buttonSmall // 13px, semibold
```

***REMOVED******REMOVED******REMOVED*** Ejemplo de Uso

```tsx
import { Text, StyleSheet } from 'react-native';
import { typography, colors } from '@/styles/theme';

<Text style={styles.title}>Título Principal</Text>
<Text style={styles.body}>Texto del cuerpo</Text>

const styles = StyleSheet.create({
  title: {
    ...typography.variants.h1,
    color: colors.light.text.primary,
  },
  body: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
});
```

---

***REMOVED******REMOVED*** 📏 Espaciado

***REMOVED******REMOVED******REMOVED*** Escala de Espaciado

```typescript
import { spacing } from '@/styles/theme';

spacing[0]      // 0
spacing[1]      // 4px
spacing[2]      // 8px
spacing[3]      // 12px
spacing[4]      // 16px
spacing[5]      // 20px
spacing[6]      // 24px
spacing[8]      // 32px
spacing[10]     // 40px
spacing[12]     // 48px
spacing[16]     // 64px
```

***REMOVED******REMOVED******REMOVED*** Espaciado Semántico

```typescript
// Pantalla
spacing.screen.horizontal   // 16
spacing.screen.vertical     // 24

// Cards
spacing.card.padding        // 16
spacing.card.gap            // 12

// Secciones
spacing.section.gap         // 24
spacing.section.large       // 32

// Componentes
spacing.component.xs        // 4
spacing.component.sm        // 8
spacing.component.md        // 12
spacing.component.lg        // 16
spacing.component.xl        // 20
```

***REMOVED******REMOVED******REMOVED*** Border Radius

```typescript
spacing.radius.xs       // 6
spacing.radius.sm       // 10
spacing.radius.md       // 14
spacing.radius.lg       // 18
spacing.radius.xl       // 24
spacing.radius['2xl']   // 28
spacing.radius['3xl']   // 32
spacing.radius.full     // 9999 (círculo)
```

***REMOVED******REMOVED******REMOVED*** Touch Targets

```typescript
spacing.touch.minimum      // 44 - Mínimo recomendado
spacing.touch.comfortable  // 48 - Cómodo
spacing.touch.large        // 56 - Grande
```

---

***REMOVED******REMOVED*** 🌑 Sombras

***REMOVED******REMOVED******REMOVED*** Uso Básico

```typescript
import { getShadow } from '@/utils/shadowHelper';

// En tu componente
<View style={[styles.card, getShadow('md')]} />
```

***REMOVED******REMOVED******REMOVED*** Tamaños Disponibles

```typescript
getShadow('none')   // Sin sombra
getShadow('xs')     // Extra pequeña (hover states)
getShadow('sm')     // Pequeña (botones, chips)
getShadow('md')     // Mediana (cards) - DEFAULT
getShadow('lg')     // Grande (modals, dialogs)
getShadow('xl')     // Extra grande (drawers, sheets)
getShadow('2xl')    // Muy grande (floating elements)
```

***REMOVED******REMOVED******REMOVED*** Sombras por Elevación

```typescript
import { getElevation } from '@/utils/shadowHelper';

getElevation(1)  // Level 1 - xs
getElevation(2)  // Level 2 - sm
getElevation(3)  // Level 3 - md
getElevation(4)  // Level 4 - lg
getElevation(5)  // Level 5 - xl
```

***REMOVED******REMOVED******REMOVED*** Sombra Personalizada

```typescript
import { createShadow } from '@/utils/shadowHelper';

const customShadow = createShadow(6, {
  color: '***REMOVED***59a5d8',
  opacity: 0.2,
  radius: 12,
  offset: { width: 0, height: 4 },
});
```

---

***REMOVED******REMOVED*** 🌈 Gradientes

***REMOVED******REMOVED******REMOVED*** Gradientes de Marca

```typescript
import { gradients } from '@/styles/theme';

// Primary
gradients.primary.colors    // ['***REMOVED***59a5d8', '***REMOVED***386fa4']
gradients.primary.angle     // 135

// Secondary
gradients.secondary.colors  // ['***REMOVED***91e5f6', '***REMOVED***84d2f6']

// Hero
gradients.hero.colors       // ['***REMOVED***91e5f6', '***REMOVED***59a5d8', '***REMOVED***386fa4']
```

***REMOVED******REMOVED******REMOVED*** Uso con LinearGradient

```tsx
import LinearGradient from 'react-native-linear-gradient';
import { gradients } from '@/styles/theme';

<LinearGradient
  colors={gradients.primary.colors}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 1 }}
  style={styles.gradient}
>
  {/* Content */}
</LinearGradient>
```

***REMOVED******REMOVED******REMOVED*** Gradientes Semánticos

```typescript
gradients.success.colors   // Verde
gradients.error.colors     // Rojo
gradients.warning.colors   // Amarillo
gradients.info.colors      // Azul
```

***REMOVED******REMOVED******REMOVED*** Gradientes de Overlay

```typescript
gradients.overlayTop.colors     // Negro transparente arriba
gradients.overlayBottom.colors  // Negro transparente abajo
gradients.subtleLight.colors    // Fondo sutil claro
gradients.subtleDark.colors     // Fondo sutil oscuro
```

---

***REMOVED******REMOVED*** 💡 Ejemplos de Uso

***REMOVED******REMOVED******REMOVED*** Card Component

```tsx
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/styles/theme';
import { getShadow } from '@/utils/shadowHelper';

const Card = ({ title, description }) => (
  <View style={styles.card}>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.description}>{description}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.lg,
    padding: spacing.card.padding,
    ...getShadow('md'),
  },
  title: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  description: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
});
```

***REMOVED******REMOVED******REMOVED*** Button Component

```tsx
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/styles/theme';
import { getShadow } from '@/utils/shadowHelper';

const Button = ({ label, onPress }) => (
  <TouchableOpacity style={styles.button} onPress={onPress}>
    <Text style={styles.label}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.brand.primary,
    borderRadius: spacing.radius.md,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    minHeight: spacing.touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    ...getShadow('sm'),
  },
  label: {
    ...typography.variants.button,
    color: colors.light.text.onPrimary,
  },
});
```

***REMOVED******REMOVED******REMOVED*** Screen Layout

```tsx
import { View, StyleSheet } from 'react-native';
import { colors, spacing } from '@/styles/theme';

const Screen = ({ children }) => (
  <View style={styles.container}>
    <View style={styles.content}>
      {children}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.screen.horizontal,
    paddingVertical: spacing.screen.vertical,
  },
});
```

***REMOVED******REMOVED******REMOVED*** Court Card con Gradiente

```tsx
import { View, Text, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, spacing, typography, gradients } from '@/styles/theme';
import { getShadow } from '@/utils/shadowHelper';

const CourtCard = ({ name, sport }) => (
  <View style={styles.card}>
    <LinearGradient
      colors={gradients.primary.colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      <Text style={styles.name}>{name}</Text>
      <View style={styles.sportBadge}>
        <Text style={styles.sportText}>{sport}</Text>
      </View>
    </LinearGradient>
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: spacing.radius.lg,
    overflow: 'hidden',
    ...getShadow('md'),
  },
  gradient: {
    padding: spacing[5],
    minHeight: 120,
    justifyContent: 'space-between',
  },
  name: {
    ...typography.variants.h3,
    color: colors.light.text.onPrimary,
  },
  sportBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: spacing.radius.full,
  },
  sportText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.onPrimary,
  },
});
```

---

***REMOVED******REMOVED*** 🎯 Mejores Prácticas

***REMOVED******REMOVED******REMOVED*** ✅ DO

- Usa siempre valores del sistema de diseño
- Importa desde `@/styles/theme` para consistencia
- Usa `getShadow()` para sombras
- Aplica variantes de tipografía predefinidas
- Respeta los touch targets mínimos (44px)
- Usa colores semánticos para estados (success, error, etc.)

***REMOVED******REMOVED******REMOVED*** ❌ DON'T

- ❌ No uses valores hardcodeados: `color: '***REMOVED***000'`
- ❌ No uses padding/margin con valores arbitrarios: `padding: 15`
- ❌ No definas sombras manualmente
- ❌ No uses font sizes sin el sistema de tipografía
- ❌ No ignores los espaciados semánticos

***REMOVED******REMOVED******REMOVED*** Ejemplo de Migración

**❌ Antes (hardcoded):**
```tsx
const styles = StyleSheet.create({
  card: {
    backgroundColor: '***REMOVED***fff',
    padding: 15,
    borderRadius: 12,
    shadowColor: '***REMOVED***000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '***REMOVED***222',
  },
});
```

**✅ Después (usando el sistema):**
```tsx
import { colors, spacing, typography } from '@/styles/theme';
import { getShadow } from '@/utils/shadowHelper';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.light.surface.primary,
    padding: spacing.card.padding,
    borderRadius: spacing.radius.md,
    ...getShadow('md'),
  },
  title: {
    ...typography.variants.h5,
    color: colors.light.text.primary,
  },
});
```

---

***REMOVED******REMOVED*** 🚀 Próximos Pasos

1. **Implementar Dark Mode**
   - Crear hook `useTheme()` para alternar temas
   - Usar ThemeStore de Zustand

2. **Componentes de UI**
   - Crear librería de componentes reutilizables
   - Button, Card, Input, Badge, etc.

3. **Animaciones**
   - Agregar sistema de animaciones con valores consistentes
   - Usar `react-native-reanimated`

4. **Accessibility**
   - Agregar escalado de fuentes
   - Soporte para reducción de movimiento

---

**Sistema actualizado:** 20 de enero de 2026  
**Versión:** 1.0.0
