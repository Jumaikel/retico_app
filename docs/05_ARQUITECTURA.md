***REMOVED*** 05 - Arquitectura de Features

**ReTico App - Feature-First Organization**  
**Última actualización:** 20 de enero de 2026

---

***REMOVED******REMOVED*** 📖 Filosofía

Cada funcionalidad (feature) está **completamente encapsulada** en su propio módulo, conteniendo:
- Componentes específicos
- Pantallas completas
- Hooks personalizados
- Servicios de API

**Ventajas:**
- ✅ Fácil de localizar código
- ✅ Independencia entre features
- ✅ Escalabilidad
- ✅ Testing aislado

---

***REMOVED******REMOVED*** 📁 Estructura General

```
src/features/
├── auth/                      ***REMOVED*** Autenticación
│   ├── components/           ***REMOVED*** Botones, forms, inputs
│   ├── screens/              ***REMOVED*** Login, Register, Profile
│   ├── hooks/                ***REMOVED*** useAuth, useLogin
│   └── services/             ***REMOVED*** auth.service.ts, oauth.service.ts
│
├── courts/                    ***REMOVED*** Canchas deportivas
│   ├── components/           ***REMOVED*** CourtCard, CourtMap, ScheduleSelector
│   ├── screens/              ***REMOVED*** CourtsListScreen, CourtDetailScreen
│   ├── hooks/                ***REMOVED*** useCourts, useCourtSchedule
│   └── services/             ***REMOVED*** courts.service.ts
│
├── reservations/             ***REMOVED*** Sistema de reservas
│   ├── components/           ***REMOVED*** ReservationCard, TimeSlotPicker
│   ├── screens/              ***REMOVED*** MyReservationsScreen, CreateReservationScreen
│   ├── hooks/                ***REMOVED*** useReservations, useAvailableSlots
│   └── services/             ***REMOVED*** reservations.service.ts
│
└── ... (más features)
```

---

***REMOVED******REMOVED*** 🎯 Features del Sistema

***REMOVED******REMOVED******REMOVED*** 1. auth/

**Responsabilidad:** Autenticación y gestión de usuarios

**Componentes:**
- `AuthButton` - Botón de login/logout
- `AuthCard` - Tarjeta de autenticación
- `AuthInput` - Input personalizado para auth
- `OAuthProviders` - Botones de OAuth (Google, Facebook)

**Screens:**
- `LoginScreen` - Inicio de sesión
- `RegisterScreen` - Registro de usuario
- `ProfileScreen` - Perfil de usuario
- `ForgotPasswordScreen` - Recuperar contraseña

**Hooks:**
- `useAuth` - Acceso al estado de auth
- `useLogin` - Lógica de login
- `useRegister` - Lógica de registro
- `useEmailVerification` - Verificar email

**Services:**
- `auth.service.ts` - signIn, signUp, signOut
- `oauth.service.ts` - OAuth con Google, Facebook, Apple

---

***REMOVED******REMOVED******REMOVED*** 2. courts/

**Responsabilidad:** Gestión de canchas deportivas

**Componentes:**
- `CourtCard` - Tarjeta de cancha
- `CourtGallery` - Galería de imágenes
- `CourtMap` - Mapa con ubicación
- `ScheduleSelector` - Selector de horarios
- `PriceDisplay` - Mostrar precio/hora

**Screens:**
- `CourtsListScreen` - Lista de canchas
- `CourtDetailScreen` - Detalle de cancha
- `CreateCourtScreen` - Crear cancha (admin)
- `EditCourtScreen` - Editar cancha (admin)
- `MyCourtsScreen` - Mis canchas (admin)

**Hooks:**
- `useCourts` - Query de canchas
- `useCourtDetail` - Query de detalle
- `useCourtSchedule` - Horarios disponibles
- `useCourtImages` - Gestión de imágenes
- `useCreateCourt` - Mutation crear
- `useUpdateCourt` - Mutation actualizar

**Services:**
- `courts.service.ts` - CRUD de canchas
- `schedules.service.ts` - Gestión de horarios
- `images.service.ts` - Upload/delete imágenes

---

***REMOVED******REMOVED******REMOVED*** 3. reservations/

**Responsabilidad:** Sistema de reservas

**Componentes:**
- `ReservationCard` - Tarjeta de reserva
- `TimeSlotPicker` - Selector de horario
- `DatePicker` - Selector de fecha
- `PriceCalculator` - Calculador de precio total
- `ReservationStatus` - Badge de estado

**Screens:**
- `MyReservationsScreen` - Mis reservas
- `CreateReservationScreen` - Crear reserva
- `ReservationDetailScreen` - Detalle de reserva
- `PendingReservationsScreen` - Pendientes (admin cancha)

**Hooks:**
- `useReservations` - Query de reservas
- `useAvailableSlots` - Slots disponibles
- `useCreateReservation` - Crear reserva
- `useCancelReservation` - Cancelar
- `useReservationPayment` - Procesar pago

**Services:**
- `reservations.service.ts` - CRUD de reservas
- `availability.service.ts` - Verificar disponibilidad

---

***REMOVED******REMOVED******REMOVED*** 4. teams/

**Responsabilidad:** Gestión de equipos

**Componentes:**
- `TeamCard` - Tarjeta de equipo
- `TeamMembersList` - Lista de miembros
- `TeamInvitation` - Invitación a equipo
- `TeamStats` - Estadísticas del equipo

**Screens:**
- `TeamsScreen` - Mis equipos
- `TeamDetailScreen` - Detalle de equipo
- `CreateTeamScreen` - Crear equipo
- `InviteMembersScreen` - Invitar jugadores

**Hooks:**
- `useTeams` - Query de equipos
- `useTeamMembers` - Miembros del equipo
- `useTeamInvitations` - Invitaciones pendientes
- `useCreateTeam` - Crear equipo

**Services:**
- `teams.service.ts` - CRUD de equipos
- `team-members.service.ts` - Gestión de miembros

---

***REMOVED******REMOVED******REMOVED*** 5. challenges/

**Responsabilidad:** Sistema de retos/postulaciones

**Componentes:**
- `ChallengeCard` - Tarjeta de reto
- `ProposalCard` - Tarjeta de postulación
- `ChallengeChat` - Chat de postulación
- `ProposalsList` - Lista de postulaciones

**Screens:**
- `ChallengesScreen` - Retos disponibles
- `ProposalDetailScreen` - Detalle de postulación
- `CreateChallengeScreen` - Crear reto
- `MyChallengesScreen` - Mis retos

**Hooks:**
- `useChallenges` - Query de retos
- `useProposals` - Postulaciones
- `useChallengeMessages` - Mensajes
- `useCreateProposal` - Postular

**Services:**
- `challenges.service.ts` - CRUD de retos
- `proposals.service.ts` - Gestión de postulaciones
- `messages.service.ts` - Chat de postulaciones

---

***REMOVED******REMOVED******REMOVED*** 6. plans/

**Responsabilidad:** Planes y suscripciones

**Componentes:**
- `PlanCard` - Tarjeta de plan
- `PlanFeatures` - Características del plan
- `SubscriptionStatus` - Estado de suscripción
- `PlanComparison` - Comparar planes

**Screens:**
- `PlansScreen` - Lista de planes
- `SubscriptionScreen` - Mi suscripción
- `PlanDetailsScreen` - Detalle de plan
- `UpgradePlanScreen` - Mejorar plan

**Hooks:**
- `usePlans` - Query de planes
- `useSubscription` - Suscripción activa
- `usePlanLimits` - Límites del plan
- `useSubscribe` - Suscribirse a plan

**Services:**
- `plans.service.ts` - Consulta de planes
- `subscriptions.service.ts` - CRUD de suscripciones

---

***REMOVED******REMOVED******REMOVED*** 7. payments/

**Responsabilidad:** Procesamiento de pagos

**Componentes:**
- `PaymentMethodSelector` - Selector de método
- `PaymentStatus` - Estado de pago
- `InvoiceCard` - Factura
- `PaymentHistory` - Historial

**Screens:**
- `PaymentScreen` - Procesar pago
- `PaymentHistoryScreen` - Historial
- `AddPaymentMethodScreen` - Agregar método

**Hooks:**
- `usePayments` - Query de pagos
- `usePaymentMethods` - Métodos guardados
- `useProcessPayment` - Procesar pago

**Services:**
- `payments.service.ts` - CRUD de pagos
- `stripe.service.ts` - Integración Stripe (futuro)

---

***REMOVED******REMOVED******REMOVED*** 8. ratings/

**Responsabilidad:** Calificaciones y reviews

**Componentes:**
- `StarRating` - Componente de estrellas
- `RatingCard` - Tarjeta de calificación
- `RatingStats` - Estadísticas
- `ReviewsList` - Lista de reviews

**Screens:**
- `RateCourtScreen` - Calificar cancha
- `RateTeamScreen` - Calificar equipo

**Hooks:**
- `useRatings` - Query de calificaciones
- `useCourtRatings` - Calificaciones de cancha
- `useTeamRatings` - Calificaciones de equipo
- `useCreateRating` - Crear calificación

**Services:**
- `ratings.service.ts` - CRUD de calificaciones

---

***REMOVED******REMOVED******REMOVED*** 9. comments/

**Responsabilidad:** Comentarios en canchas

**Componentes:**
- `CommentCard` - Tarjeta de comentario
- `CommentInput` - Input de comentario
- `CommentsList` - Lista de comentarios

**Screens:**
- `CommentsScreen` - Comentarios de cancha

**Hooks:**
- `useComments` - Query de comentarios
- `useCourtComments` - Comentarios de cancha
- `useCreateComment` - Crear comentario

**Services:**
- `comments.service.ts` - CRUD de comentarios

---

***REMOVED******REMOVED******REMOVED*** 10. sports/

**Responsabilidad:** Catálogo de deportes

**Componentes:**
- `SportCard` - Tarjeta de deporte
- `SportIcon` - Icono de deporte
- `SportSelector` - Selector de deporte

**Screens:**
- `SportsScreen` - Lista de deportes

**Hooks:**
- `useSports` - Query de deportes

**Services:**
- `sports.service.ts` - Consulta de deportes

---

***REMOVED******REMOVED*** 🧩 Componentes Compartidos

Componentes UI reutilizables que NO pertenecen a ningún feature:

```
src/components/
├── ui/                        ***REMOVED*** Componentes base
│   ├── Button/               ***REMOVED*** Botones genéricos
│   ├── Input/                ***REMOVED*** Inputs genéricos
│   ├── Card/                 ***REMOVED*** Cards genéricas
│   ├── Modal/                ***REMOVED*** Modales
│   ├── Badge/                ***REMOVED*** Badges
│   └── ...
│
└── layout/                   ***REMOVED*** Componentes de layout
    ├── Header/               ***REMOVED*** Header global
    ├── BottomNav/            ***REMOVED*** Navegación inferior
    ├── Drawer/               ***REMOVED*** Menu drawer
    └── ...
```

---

***REMOVED******REMOVED*** 🔧 Services Pattern

Todos los services siguen el mismo patrón:

```typescript
// src/features/courts/services/courts.service.ts
import { supabase } from '@/lib/supabase/client';
import { Court } from '@/types';

export async function getCourts(): Promise<Court[]> {
  const { data, error } = await supabase
    .from('canchas')
    .select('*')
    .eq('cnc_activa', 'SI');
  
  if (error) throw error;
  return data;
}

export async function getCourtById(id: number): Promise<Court> {
  const { data, error } = await supabase
    .from('canchas')
    .select('*')
    .eq('cnc_id', id)
    .single();
  
  if (error) throw error;
  return data;
}

export async function createCourt(court: Partial<Court>): Promise<Court> {
  const { data, error } = await supabase
    .from('canchas')
    .insert(court)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateCourt(id: number, updates: Partial<Court>): Promise<Court> {
  const { data, error } = await supabase
    .from('canchas')
    .update(updates)
    .eq('cnc_id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deleteCourt(id: number): Promise<void> {
  const { error } = await supabase
    .from('canchas')
    .delete()
    .eq('cnc_id', id);
  
  if (error) throw error;
}
```

---

***REMOVED******REMOVED*** 🪝 Hooks Pattern con React Query

```typescript
// src/features/courts/hooks/useCourts.ts
import { useQuery } from '@tanstack/react-query';
import { getCourts } from '../services/courts.service';

export function useCourts() {
  return useQuery({
    queryKey: ['courts'],
    queryFn: getCourts,
  });
}

// src/features/courts/hooks/useCreateCourt.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createCourt } from '../services/courts.service';

export function useCreateCourt() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createCourt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courts'] });
    },
  });
}
```

---

***REMOVED******REMOVED*** 📱 Screen Example

```typescript
// src/features/courts/screens/CourtsListScreen.tsx
import { useCourts } from '../hooks/useCourts';
import { CourtCard } from '../components/CourtCard';
import { useThemedColors } from '@/hooks';

export default function CourtsListScreen() {
  const colors = useThemedColors();
  const { data: courts = [], isLoading, error } = useCourts();
  
  if (isLoading) {
    return <ActivityIndicator />;
  }
  
  if (error) {
    return <ErrorView error={error} />;
  }
  
  return (
    <FlatList
      data={courts}
      renderItem={({ item }) => <CourtCard court={item} />}
      keyExtractor={(item) => item.cnc_id.toString()}
      contentContainerStyle={{
        padding: 16,
        backgroundColor: colors.background.primary,
      }}
    />
  );
}
```

---

***REMOVED******REMOVED*** 🔗 Comunicación entre Features

***REMOVED******REMOVED******REMOVED*** ❌ NO hacer:

```typescript
// courts/components/CourtCard.tsx
import { createReservation } from '../../reservations/services/reservations.service';
// ❌ Dependencia directa entre features
```

***REMOVED******REMOVED******REMOVED*** ✅ Hacer:

```typescript
// courts/components/CourtCard.tsx
interface CourtCardProps {
  court: Court;
  onReserve?: (courtId: number) => void; // Callback
}

// Usar en parent:
<CourtCard 
  court={court}
  onReserve={(id) => router.push(`/reservations/new?courtId=${id}`)}
/>
```

---

***REMOVED******REMOVED*** 📊 Barrel Exports

Cada feature exporta sus componentes y hooks:

```typescript
// src/features/courts/components/index.ts
export * from './CourtCard';
export * from './CourtGallery';
export * from './CourtMap';

// src/features/courts/hooks/index.ts
export * from './useCourts';
export * from './useCourtDetail';

// src/features/courts/index.ts
export * from './components';
export * from './hooks';
export * from './services/courts.service';
```

**Uso:**
```typescript
import { CourtCard, CourtMap } from '@/features/courts/components';
import { useCourts } from '@/features/courts/hooks';
```

---

***REMOVED******REMOVED*** 🧪 Testing por Feature

```
src/features/courts/
├── __tests__/
│   ├── CourtCard.test.tsx
│   ├── useCourts.test.ts
│   └── courts.service.test.ts
```

---

***REMOVED******REMOVED*** 📋 Checklist Nueva Feature

Al crear una nueva feature:

- [ ] ✅ Crear carpeta en `src/features/`
- [ ] ✅ Estructura: `components/`, `screens/`, `hooks/`, `services/`
- [ ] ✅ Definir tipos en `src/types/entities/`
- [ ] ✅ Crear service con funciones CRUD
- [ ] ✅ Crear hooks con React Query
- [ ] ✅ Crear componentes específicos
- [ ] ✅ Crear screens
- [ ] ✅ Agregar barrel exports (index.ts)
- [ ] ✅ Actualizar routing en `app/`
- [ ] ✅ Documentar en esta guía

---

**Siguiente:** [06 - Gestión de Imágenes](./06_IMAGENES.md)
