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
