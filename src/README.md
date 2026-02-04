***REMOVED*** ReTico - Sistema de Reservas de Canchas Deportivas

App móvil para reservar canchas deportivas, gestionar equipos y organizar partidos.

***REMOVED******REMOVED*** 🏗️ Arquitectura

Este proyecto sigue una arquitectura **feature-first** donde cada funcionalidad está encapsulada en su propio módulo con componentes, pantallas, hooks y servicios.

Para detalles completos de la arquitectura, ver [ARCHITECTURE.md](./ARCHITECTURE.md)

***REMOVED******REMOVED*** 📁 Estructura del Proyecto

```
src/
├── features/          ***REMOVED*** Features organizados por dominio
│   ├── auth/         ***REMOVED*** Autenticación
│   ├── courts/       ***REMOVED*** Canchas
│   ├── reservations/ ***REMOVED*** Reservas
│   ├── teams/        ***REMOVED*** Equipos
│   ├── plans/        ***REMOVED*** Planes
│   ├── payments/     ***REMOVED*** Pagos
│   ├── ratings/      ***REMOVED*** Calificaciones
│   ├── comments/     ***REMOVED*** Comentarios
│   ├── challenges/   ***REMOVED*** Retos
│   └── sports/       ***REMOVED*** Deportes
│
├── components/       ***REMOVED*** Componentes UI globales
├── store/           ***REMOVED*** Estado global (Zustand)
├── hooks/           ***REMOVED*** Hooks compartidos
├── lib/             ***REMOVED*** Configuraciones externas
├── services/        ***REMOVED*** Servicios compartidos
├── types/           ***REMOVED*** TypeScript types
├── styles/          ***REMOVED*** Sistema de diseño
└── utils/           ***REMOVED*** Utilidades
```

***REMOVED******REMOVED*** 🚀 Comenzar

***REMOVED******REMOVED******REMOVED*** Prerrequisitos

- Node.js 18+
- npm o yarn
- Expo CLI

***REMOVED******REMOVED******REMOVED*** Instalación

```bash
***REMOVED*** Instalar dependencias
npm install

***REMOVED*** Iniciar desarrollo
npm start
```

***REMOVED******REMOVED*** 📦 Tecnologías

- **Framework**: React Native + Expo
- **Routing**: Expo Router
- **Estado**: Zustand
- **Backend**: Supabase
- **Queries**: React Query
- **TypeScript**: Strict mode

***REMOVED******REMOVED*** 🎯 Features Principales

- ✅ Autenticación (Email + OAuth)
- ✅ Búsqueda de canchas por ubicación
- ✅ Sistema de reservas
- ✅ Gestión de equipos
- ✅ Sistema de retos/desafíos
- ✅ Calificaciones y comentarios
- ✅ Planes de suscripción
- ✅ Procesamiento de pagos
- ✅ **Moderación de texto con IA** (nuevo)

***REMOVED******REMOVED*** 🛡️ Sistema de Moderación de Texto

El proyecto incluye un sistema completo de censura de lenguaje ofensivo implementado en el frontend.

***REMOVED******REMOVED******REMOVED*** Quick Start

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

***REMOVED******REMOVED******REMOVED*** Características

- ✅ Censura automática de palabras ofensivas (ES/EN)
- ✅ Detección de variaciones (leetspeak, tildes, separadores)
- ✅ Cache local con AsyncStorage
- ✅ Actualización remota de diccionarios
- ✅ Performance optimizada (< 5ms por censura)
- ✅ Preview en tiempo real con debounce

***REMOVED******REMOVED******REMOVED*** Documentación Completa

- [📖 Guía Principal](../docs/TEXT_MODERATION.md)
- [⚙️ Setup e Instalación](../docs/TEXT_MODERATION_SETUP.md)
- [📝 Resumen Ejecutivo](../docs/TEXT_MODERATION_SUMMARY.md)

***REMOVED******REMOVED******REMOVED*** Archivos Principales

- `utils/textModeration.ts` - Core del sistema
- `hooks/useCensorText.ts` - Hook React
- `components/CensoredInputExample.tsx` - Ejemplo completo
- `assets/badwords/` - Diccionarios ES/EN

***REMOVED******REMOVED******REMOVED*** Uso Rápido

```bash
***REMOVED*** Test rápido en consola
import { quickTest } from '@/utils/textModerationQuickTest';
await quickTest();
```

***REMOVED******REMOVED*** 📝 Convenciones de Código

- **Componentes**: PascalCase (`CourtCard.tsx`)
- **Hooks**: camelCase con `use` (`useAuth.ts`)
- **Services**: camelCase con `.service` (`courts.service.ts`)
- **Types**: PascalCase (`User.ts`)

***REMOVED******REMOVED*** 🤝 Contribuir

1. Fork el proyecto
2. Crea tu feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

***REMOVED******REMOVED*** 📄 Licencia

Este proyecto es privado y confidencial.
