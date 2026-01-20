***REMOVED*** Arquitectura del Proyecto ReTico

***REMOVED******REMOVED*** 📁 Estructura General

```
src/
├── features/                    ***REMOVED*** Lógica de negocio por feature
│   ├── auth/                   ***REMOVED*** Autenticación y usuarios
│   │   ├── components/        ***REMOVED*** AuthButton, AuthCard, AuthInput, OAuthProviders
│   │   ├── screens/           ***REMOVED*** LoginScreen, RegisterScreen, ProfileScreen
│   │   ├── hooks/             ***REMOVED*** useAuth, useOAuthLogin, useEmailVerification
│   │   └── services/          ***REMOVED*** auth.service.ts, oauth.service.ts
│   │
│   ├── courts/                 ***REMOVED*** Gestión de canchas deportivas
│   │   ├── components/        ***REMOVED*** CourtCard, CourtGallery, CourtMap, ScheduleSelector
│   │   ├── screens/           ***REMOVED*** CourtsListScreen, CourtDetailScreen, CreateCourtScreen
│   │   ├── hooks/             ***REMOVED*** useCourts, useCourtSchedule, useCourtImages
│   │   └── services/          ***REMOVED*** courts.service.ts, schedules.service.ts
│   │
│   ├── reservations/          ***REMOVED*** Sistema de reservas
│   │   ├── components/        ***REMOVED*** ReservationCard, TimeSlotPicker, PriceCalculator
│   │   ├── screens/           ***REMOVED*** ReservationsScreen, CreateReservationScreen, MyReservationsScreen
│   │   ├── hooks/             ***REMOVED*** useReservations, useAvailableSlots, useReservationPayment
│   │   └── services/          ***REMOVED*** reservations.service.ts
│   │
│   ├── teams/                 ***REMOVED*** Gestión de equipos
│   │   ├── components/        ***REMOVED*** TeamCard, TeamMembersList, TeamInvitation
│   │   ├── screens/           ***REMOVED*** TeamsScreen, TeamDetailScreen, CreateTeamScreen
│   │   ├── hooks/             ***REMOVED*** useTeams, useTeamMembers, useTeamInvitations
│   │   └── services/          ***REMOVED*** teams.service.ts, team-members.service.ts
│   │
│   ├── plans/                 ***REMOVED*** Planes y suscripciones
│   │   ├── components/        ***REMOVED*** PlanCard, PlanFeatures, SubscriptionStatus
│   │   ├── screens/           ***REMOVED*** PlansScreen, SubscriptionScreen, PlanDetailsScreen
│   │   ├── hooks/             ***REMOVED*** usePlans, useSubscription, usePlanLimits
│   │   └── services/          ***REMOVED*** plans.service.ts, subscriptions.service.ts
│   │
│   ├── payments/              ***REMOVED*** Procesamiento de pagos
│   │   ├── components/        ***REMOVED*** PaymentMethodSelector, PaymentStatus, InvoiceCard
│   │   ├── screens/           ***REMOVED*** PaymentScreen, PaymentHistoryScreen
│   │   ├── hooks/             ***REMOVED*** usePayments, usePaymentMethods, usePaymentStatus
│   │   └── services/          ***REMOVED*** payments.service.ts
│   │
│   ├── ratings/               ***REMOVED*** Sistema de calificaciones
│   │   ├── components/        ***REMOVED*** StarRating, RatingCard, RatingStats
│   │   ├── screens/           ***REMOVED*** RateCourtScreen, RateTeamScreen
│   │   ├── hooks/             ***REMOVED*** useRatings, useCourtRatings, useTeamRatings
│   │   └── services/          ***REMOVED*** ratings.service.ts
│   │
│   ├── comments/              ***REMOVED*** Comentarios en canchas
│   │   ├── components/        ***REMOVED*** CommentCard, CommentInput, CommentsList
│   │   ├── screens/           ***REMOVED*** CommentsScreen
│   │   ├── hooks/             ***REMOVED*** useComments, useCourtComments
│   │   └── services/          ***REMOVED*** comments.service.ts
│   │
│   ├── challenges/            ***REMOVED*** Sistema de retos/postulaciones
│   │   ├── components/        ***REMOVED*** ChallengeCard, ProposalCard, ChallengeChat
│   │   ├── screens/           ***REMOVED*** ChallengesScreen, ProposalDetailScreen, CreateChallengeScreen
│   │   ├── hooks/             ***REMOVED*** useChallenges, useProposals, useChallengeMessages
│   │   └── services/          ***REMOVED*** challenges.service.ts, proposals.service.ts
│   │
│   └── sports/                ***REMOVED*** Catálogo de deportes
│       ├── components/        ***REMOVED*** SportCard, SportIcon, SportSelector
│       ├── screens/           ***REMOVED*** SportsScreen
│       ├── hooks/             ***REMOVED*** useSports
│       └── services/          ***REMOVED*** sports.service.ts
│
├── components/                 ***REMOVED*** Componentes UI reutilizables globales
│   ├── ui/                    ***REMOVED*** Button, Input, Modal, Card, Badge, etc.
│   └── layout/                ***REMOVED*** HeaderWithSearch, BottomNav, Drawer
│
├── store/                     ***REMOVED*** Estado global (Zustand)
│   ├── authStore.ts          ***REMOVED*** Usuario autenticado, rol, sesión
│   ├── locationStore.ts      ***REMOVED*** Filtros de ubicación geográfica
│   ├── subscriptionStore.ts  ***REMOVED*** Estado de suscripción activa
│   └── themeStore.ts         ***REMOVED*** Dark/Light mode
│
├── hooks/                     ***REMOVED*** Custom hooks globales
│   ├── useDeepLinkHandler.ts ***REMOVED*** Manejo de deep links
│   ├── useLocation.ts        ***REMOVED*** Permisos de ubicación GPS
│   ├── useFilters.ts         ***REMOVED*** Filtros de búsqueda
│   └── useThemedColors.ts    ***REMOVED*** Colores según tema
│
├── lib/                       ***REMOVED*** Clientes externos y configuraciones
│   ├── supabase/             ***REMOVED*** Cliente de Supabase
│   │   └── client.ts         ***REMOVED*** Configuración y cliente
│   └── react-query/          ***REMOVED*** Configuración de React Query
│       └── queryClient.ts    ***REMOVED*** QueryClient configurado
│
├── services/                  ***REMOVED*** Servicios compartidos
│   └── api.service.ts        ***REMOVED*** Configuración base de API
│
├── types/                     ***REMOVED*** TypeScript Types & Interfaces
│   ├── entities/             ***REMOVED*** Entidades del dominio
│   │   ├── User.ts           ***REMOVED*** Usuario, OAuth, tipos de usuario
│   │   ├── Court.ts          ***REMOVED*** Cancha, horarios, imágenes
│   │   ├── Reservation.ts    ***REMOVED*** Reserva, estados
│   │   ├── Team.ts           ***REMOVED*** Equipo, miembros
│   │   ├── Plan.ts           ***REMOVED*** Plan, suscripción, límites
│   │   ├── Payment.ts        ***REMOVED*** Pago, métodos de pago
│   │   ├── Rating.ts         ***REMOVED*** Calificación
│   │   ├── Comment.ts        ***REMOVED*** Comentario
│   │   ├── Challenge.ts      ***REMOVED*** Reto/Postulación
│   │   └── Sport.ts          ***REMOVED*** Deporte
│   │
│   └── enums/                ***REMOVED*** Enumeraciones
│       ├── UserRole.ts       ***REMOVED*** Roles de usuario
│       ├── ReservationStatus.ts  ***REMOVED*** Estados de reserva
│       ├── SubscriptionStatus.ts ***REMOVED*** Estados de suscripción
│       ├── PaymentStatus.ts  ***REMOVED*** Estados de pago
│       ├── CourtStatus.ts    ***REMOVED*** Estados de cancha
│       └── ProposalStatus.ts ***REMOVED*** Estados de postulación
│
├── styles/                    ***REMOVED*** Sistema de diseño
│   └── theme/
│       ├── colors.ts         ***REMOVED*** Paleta de colores
│       ├── typography.ts     ***REMOVED*** Fuentes y tamaños
│       └── spacing.ts        ***REMOVED*** Espaciado y dimensiones
│
└── utils/                     ***REMOVED*** Utilidades
    ├── dateHelpers.ts        ***REMOVED*** Formateo de fechas
    ├── priceHelpers.ts       ***REMOVED*** Cálculos de precios
    ├── validationHelpers.ts  ***REMOVED*** Validaciones
    └── shadowHelper.ts       ***REMOVED*** Sombras multiplataforma
```

***REMOVED******REMOVED*** 🎯 Principios de Arquitectura

***REMOVED******REMOVED******REMOVED*** 1. **Feature-First Organization**
Cada feature es autocontenido con:
- **Components**: Componentes específicos del feature
- **Screens**: Pantallas/vistas completas
- **Hooks**: Lógica reutilizable del feature
- **Services**: Comunicación con API/Backend

***REMOVED******REMOVED******REMOVED*** 2. **Separación de Responsabilidades**
- **Features**: Lógica de negocio específica
- **Components/UI**: Componentes reutilizables sin lógica de negocio
- **Store**: Estado global compartido
- **Hooks**: Lógica compartida entre features
- **Services**: Comunicación con backend
- **Types**: Contratos de datos

***REMOVED******REMOVED******REMOVED*** 3. **Domain-Driven Design**
Basado en el modelo de datos SQL:
- Usuarios y OAuth
- Canchas deportivas y horarios
- Reservas y equipos
- Planes y suscripciones
- Pagos
- Calificaciones y comentarios
- Sistema de retos/postulaciones

***REMOVED******REMOVED*** 📊 Entidades Principales

***REMOVED******REMOVED******REMOVED*** **usuarios** (Users)
- Gestión de usuarios
- OAuth providers (Google, Facebook, etc.)
- Roles: Jugador, Administrador de Cancha
- Verificación de email

***REMOVED******REMOVED******REMOVED*** **canchas** (Courts)
- Canchas deportivas
- Ubicación GPS (latitud/longitud)
- Horarios disponibles
- Imágenes de la cancha
- Precio por hora
- Estado y visibilidad

***REMOVED******REMOVED******REMOVED*** **reservas** (Reservations)
- Reservas de canchas
- Horarios y precios
- Estados: Pendiente, Aceptada, Rechazada, Cancelada, Pagada
- Necesita rival (para retos)

***REMOVED******REMOVED******REMOVED*** **equipos** (Teams)
- Equipos de jugadores
- Miembros del equipo
- Estado de invitaciones
- Reputación

***REMOVED******REMOVED******REMOVED*** **planes** (Plans)
- Planes mensuales/anuales
- Límites por plan
- Suscripciones activas
- Estados de suscripción

***REMOVED******REMOVED******REMOVED*** **pagos** (Payments)
- Procesamiento de pagos
- Métodos de pago
- Referencias externas
- Estados de transacción

***REMOVED******REMOVED******REMOVED*** **calificaciones** (Ratings)
- Calificaciones de canchas (1-5 estrellas)
- Calificaciones de equipos
- Reputación

***REMOVED******REMOVED******REMOVED*** **comentarios** (Comments)
- Comentarios en canchas
- Anónimos o públicos

***REMOVED******REMOVED******REMOVED*** **reto_postulaciones** (Challenges)
- Postulaciones para retos
- Mensajes entre postulantes
- Estados: Pendiente, Aceptada, Rechazada

***REMOVED******REMOVED*** 🔗 Flujos Principales

***REMOVED******REMOVED******REMOVED*** Flujo de Reserva
1. Usuario busca canchas disponibles
2. Selecciona fecha y horario
3. Crea reserva (puede necesitar rival)
4. Confirma y paga
5. Admin de cancha acepta/rechaza

***REMOVED******REMOVED******REMOVED*** Flujo de Reto
1. Usuario crea reserva marcando "necesita rival"
2. Otros usuarios/equipos postulan
3. Mensajes entre postulantes
4. Creador acepta postulación
5. Se confirma el partido

***REMOVED******REMOVED******REMOVED*** Flujo de Suscripción
1. Usuario selecciona plan
2. Procesa pago
3. Se activa suscripción
4. Se aplican límites del plan
5. Renovación automática

***REMOVED******REMOVED*** 🛠️ Stack Tecnológico

- **Framework**: React Native + Expo
- **Routing**: Expo Router (File-based)
- **Estado**: Zustand
- **Backend**: Supabase (PostgreSQL)
- **Queries**: React Query
- **TypeScript**: Strict mode
- **Estilos**: StyleSheet / Tailwind (opcional)

***REMOVED******REMOVED*** 📝 Convenciones

***REMOVED******REMOVED******REMOVED*** Nomenclatura de Archivos
- **Componentes**: PascalCase (`CourtCard.tsx`)
- **Hooks**: camelCase con `use` (`useAuth.ts`)
- **Services**: camelCase con `.service` (`courts.service.ts`)
- **Types**: PascalCase (`User.ts`, `Court.ts`)
- **Stores**: camelCase con `Store` (`authStore.ts`)

***REMOVED******REMOVED******REMOVED*** Importaciones
```typescript
// 1. React/React Native
import React from 'react';
import { View, Text } from 'react-native';

// 2. Bibliotecas externas
import { useQuery } from '@tanstack/react-query';

// 3. Features
import { useAuth } from '@/features/auth/hooks/useAuth';

// 4. Components
import { Button } from '@/components/ui/Button';

// 5. Types
import type { Court } from '@/types/entities/Court';

// 6. Utils/Styles
import { formatDate } from '@/utils/dateHelpers';
```

***REMOVED******REMOVED*** 🚀 Siguientes Pasos

1. Implementar autenticación con Supabase
2. Crear componentes UI base
3. Configurar React Query
4. Implementar features core (courts, reservations)
5. Integrar sistema de pagos
6. Implementar notificaciones en tiempo real
