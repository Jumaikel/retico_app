# ReTico - Sistema de Reservas de Canchas Deportivas

App móvil para reservar canchas deportivas, gestionar equipos y organizar partidos.

## 🏗️ Arquitectura

Este proyecto sigue una arquitectura **feature-first** donde cada funcionalidad está encapsulada en su propio módulo con componentes, pantallas, hooks y servicios.

Para detalles completos de la arquitectura, ver [ARCHITECTURE.md](./ARCHITECTURE.md)

## 📁 Estructura del Proyecto

```
src/
├── features/          # Features organizados por dominio
│   ├── auth/         # Autenticación
│   ├── courts/       # Canchas
│   ├── reservations/ # Reservas
│   ├── teams/        # Equipos
│   ├── plans/        # Planes
│   ├── payments/     # Pagos
│   ├── ratings/      # Calificaciones
│   ├── comments/     # Comentarios
│   ├── challenges/   # Retos
│   └── sports/       # Deportes
│
├── components/       # Componentes UI globales
├── store/           # Estado global (Zustand)
├── hooks/           # Hooks compartidos
├── lib/             # Configuraciones externas
├── services/        # Servicios compartidos
├── types/           # TypeScript types
├── styles/          # Sistema de diseño
└── utils/           # Utilidades
```

## 🚀 Comenzar

### Prerrequisitos

- Node.js 18+
- npm o yarn
- Expo CLI

### Instalación

```bash
# Instalar dependencias
npm install

# Iniciar desarrollo
npm start
```

## 📦 Tecnologías

- **Framework**: React Native + Expo
- **Routing**: Expo Router
- **Estado**: Zustand
- **Backend**: Supabase
- **Queries**: React Query
- **TypeScript**: Strict mode

## 🎯 Features Principales

- ✅ Autenticación (Email + OAuth)
- ✅ Búsqueda de canchas por ubicación
- ✅ Sistema de reservas
- ✅ Gestión de equipos
- ✅ Sistema de retos/desafíos
- ✅ Calificaciones y comentarios
- ✅ Planes de suscripción
- ✅ Procesamiento de pagos
- ✅ **Moderación de texto con IA** (nuevo)

## 🛡️ Sistema de Moderación de Texto

El proyecto incluye un sistema completo de censura de lenguaje ofensivo implementado en el frontend.

### Quick Start

```typescript
import { useCensorText } from '@/hooks/useCensorText';

function MyComponent() {
  const { censor } = useCensorText();
  
  const handleSubmit = (text: string) => {
    const { censored } = censor(text);
    // Guardar texto censurado
  };
}
```

### Características

- ✅ Censura automática de palabras ofensivas (ES/EN)
- ✅ Detección de variaciones (leetspeak, tildes, separadores)
- ✅ Cache local con AsyncStorage
- ✅ Actualización remota de diccionarios
- ✅ Performance optimizada (< 5ms por censura)
- ✅ Preview en tiempo real con debounce

### Documentación Completa

- [📖 Guía Principal](../docs/TEXT_MODERATION.md)
- [⚙️ Setup e Instalación](../docs/TEXT_MODERATION_SETUP.md)
- [📝 Resumen Ejecutivo](../docs/TEXT_MODERATION_SUMMARY.md)

### Archivos Principales

- `utils/textModeration.ts` - Core del sistema
- `hooks/useCensorText.ts` - Hook React
- `components/CensoredInputExample.tsx` - Ejemplo completo
- `assets/badwords/` - Diccionarios ES/EN

### Uso Rápido

```bash
# Test rápido en consola
import { quickTest } from '@/utils/textModerationQuickTest';
await quickTest();
```

## 📝 Convenciones de Código

- **Componentes**: PascalCase (`CourtCard.tsx`)
- **Hooks**: camelCase con `use` (`useAuth.ts`)
- **Services**: camelCase con `.service` (`courts.service.ts`)
- **Types**: PascalCase (`User.ts`)

## 🤝 Contribuir

1. Fork el proyecto
2. Crea tu feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es privado y confidencial.
