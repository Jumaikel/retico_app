***REMOVED*** 📊 Resumen Visual - ReTico

**Guía rápida de referencias visuales**

---

***REMOVED******REMOVED*** 🗂️ Estructura del Proyecto

```
retico_app/
│
├── app/                           ***REMOVED*** 🚪 Routing (Expo Router)
│   ├── (auth)/                   ***REMOVED*** Login, Register
│   ├── (app)/(tabs)/             ***REMOVED*** Home, Courts, Bookings, etc.
│   └── _layout.tsx               ***REMOVED*** Root layout
│
├── src/
│   ├── features/                 ***REMOVED*** 🎯 FEATURES (Feature-First)
│   │   ├── auth/                ***REMOVED*** ┐
│   │   │   ├── components/      ***REMOVED*** │ AuthButton, AuthCard
│   │   │   ├── screens/         ***REMOVED*** │ LoginScreen, RegisterScreen
│   │   │   ├── hooks/           ***REMOVED*** │ useAuth, useLogin
│   │   │   └── services/        ***REMOVED*** ┘ auth.service.ts
│   │   │
│   │   ├── courts/              ***REMOVED*** ┐
│   │   │   ├── components/      ***REMOVED*** │ CourtCard, CourtMap
│   │   │   ├── screens/         ***REMOVED*** │ CourtsListScreen
│   │   │   ├── hooks/           ***REMOVED*** │ useCourts
│   │   │   └── services/        ***REMOVED*** ┘ courts.service.ts
│   │   │
│   │   ├── reservations/        ***REMOVED*** Reservas
│   │   ├── teams/               ***REMOVED*** Equipos
│   │   ├── challenges/          ***REMOVED*** Retos
│   │   ├── plans/               ***REMOVED*** Planes
│   │   ├── payments/            ***REMOVED*** Pagos
│   │   ├── ratings/             ***REMOVED*** Calificaciones
│   │   ├── comments/            ***REMOVED*** Comentarios
│   │   └── sports/              ***REMOVED*** Deportes
│   │
│   ├── components/              ***REMOVED*** 🧩 COMPONENTES GLOBALES
│   │   ├── ui/                  ***REMOVED*** Button, Input, Card, Modal
│   │   └── layout/              ***REMOVED*** Header, BottomNav, Drawer
│   │
│   ├── store/                   ***REMOVED*** 🏪 ZUSTAND STORES
│   │   ├── authStore.ts         ***REMOVED*** Usuario, autenticación
│   │   ├── themeStore.ts        ***REMOVED*** Dark/Light mode
│   │   ├── locationStore.ts     ***REMOVED*** GPS, filtros
│   │   └── subscriptionStore.ts ***REMOVED*** Plan activo
│   │
│   ├── hooks/                   ***REMOVED*** 🪝 HOOKS GLOBALES
│   │   ├── useThemedColors.ts   ***REMOVED*** Colores del tema
│   │   ├── useLocation.ts       ***REMOVED*** GPS
│   │   └── useDeepLinkHandler.ts
│   │
│   ├── lib/                     ***REMOVED*** ⚙️ CONFIGURACIONES
│   │   ├── supabase/            ***REMOVED*** Cliente Supabase
│   │   └── react-query/         ***REMOVED*** QueryClient
│   │
│   ├── services/                ***REMOVED*** 🌐 SERVICIOS COMPARTIDOS
│   │   ├── storage.service.ts   ***REMOVED*** Upload/delete imágenes
│   │   └── api.service.ts       ***REMOVED*** Config base API
│   │
│   ├── types/                   ***REMOVED*** 📝 TYPESCRIPT
│   │   ├── entities/            ***REMOVED*** User, Court, Reservation
│   │   └── enums/               ***REMOVED*** UserRole, ReservationStatus
│   │
│   ├── styles/                  ***REMOVED*** 🎨 DISEÑO
│   │   └── theme/
│   │       ├── colors.ts        ***REMOVED*** Paleta light/dark
│   │       ├── spacing.ts       ***REMOVED*** Espaciado
│   │       └── typography.ts    ***REMOVED*** Fuentes
│   │
│   └── utils/                   ***REMOVED*** 🛠️ UTILIDADES
│       ├── dateHelpers.ts       ***REMOVED*** Formato fechas
│       ├── priceHelpers.ts      ***REMOVED*** Cálculos
│       ├── validationHelpers.ts ***REMOVED*** Validaciones
│       └── shadowHelper.ts      ***REMOVED*** Sombras
│
└── docs/                         ***REMOVED*** 📚 DOCUMENTACIÓN
    ├── README.md                ***REMOVED*** Índice
    ├── 00_INSTALACION.md        ***REMOVED*** Setup
    ├── 01_ESTANDARES.md         ***REMOVED*** Convenciones
    ├── 02_MODELO_BD.md          ***REMOVED*** Base de datos
    ├── 03_AUTENTICACION.md      ***REMOVED*** Auth
    ├── 04_TEMAS.md              ***REMOVED*** Temas
    ├── 05_ARQUITECTURA.md       ***REMOVED*** Features
    ├── 06_IMAGENES.md           ***REMOVED*** Storage
    └── COMANDOS.md              ***REMOVED*** Comandos
```

---

***REMOVED******REMOVED*** 📊 Flujo de Datos

```
┌─────────────┐
│   Usuario   │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────┐
│          React Native App               │
│  ┌───────────────────────────────────┐  │
│  │         Components/Screens        │  │
│  └───────┬───────────────┬───────────┘  │
│          │               │              │
│  ┌───────▼──────┐ ┌─────▼──────────┐   │
│  │   Zustand    │ │  React Query   │   │
│  │   Stores     │ │   (Queries)    │   │
│  │              │ │                │   │
│  │ • authStore  │ │ • useCourts    │   │
│  │ • themeStore │ │ • useReserv.   │   │
│  └──────────────┘ └────────┬───────┘   │
│                            │            │
│                    ┌───────▼───────┐    │
│                    │   Services    │    │
│                    │  (API calls)  │    │
│                    └───────┬───────┘    │
└────────────────────────────┼────────────┘
                             │
                             ▼
                  ┌──────────────────┐
                  │    Supabase      │
                  │                  │
                  │ • PostgreSQL     │
                  │ • Storage        │
                  │ • Auth           │
                  │ • Realtime       │
                  └──────────────────┘
```

---

***REMOVED******REMOVED*** 🗄️ Modelo de Datos Simplificado

```
┌──────────────┐
│   usuarios   │ ─┐
│  (usuarios)  │  │
└──────┬───────┘  │
       │          │
       │ 1        │ 1
       │          │
       │ N        │ N
       ▼          ▼
┌──────────┐  ┌──────────┐
│ canchas  │  │ equipos  │
│(courts)  │  │ (teams)  │
└────┬─────┘  └────┬─────┘
     │             │
     │ 1           │ 1
     │             │
     │ N           │ N
     ▼             ▼
┌──────────────────────┐
│      reservas        │
│   (reservations)     │
└──────────┬───────────┘
           │
           │ 1
           │
           │ N
           ▼
    ┌──────────────┐
    │  reto_post   │
    │ (challenges) │
    └──────────────┘

Relaciones adicionales:
• usuarios → suscripciones → pagos
• canchas → horarios_cancha
• canchas → imagenes_cancha
• canchas → calificaciones_cancha
• equipos → calificaciones_equipo
```

---

***REMOVED******REMOVED*** 🎨 Sistema de Colores

***REMOVED******REMOVED******REMOVED*** Light Mode
```
Background:  ***REMOVED***FFFFFF  ████████  Primary
             ***REMOVED***F8F9FA  ████████  Secondary
             ***REMOVED***F1F3F5  ████████  Tertiary

Text:        ***REMOVED***212121  ████████  Primary
             ***REMOVED***616161  ████████  Secondary
             ***REMOVED***9E9E9E  ████████  Tertiary

Border:      ***REMOVED***E0E0E0  ████████  Light
             ***REMOVED***BDBDBD  ████████  Medium
             ***REMOVED***757575  ████████  Dark
```

***REMOVED******REMOVED******REMOVED*** Dark Mode
```
Background:  ***REMOVED***0d1117  ████████  Primary
             ***REMOVED***161b22  ████████  Secondary
             ***REMOVED***21262d  ████████  Tertiary

Text:        ***REMOVED***e6edf3  ████████  Primary
             ***REMOVED***8b949e  ████████  Secondary
             ***REMOVED***6e7681  ████████  Tertiary

Border:      ***REMOVED***30363d  ████████  Light
             ***REMOVED***3d444d  ████████  Medium
             ***REMOVED***484f58  ████████  Dark
```

***REMOVED******REMOVED******REMOVED*** Semantic
```
Primary:     ***REMOVED***2196F3  ████████  Azul
Success:     ***REMOVED***4CAF50  ████████  Verde
Error:       ***REMOVED***F44336  ████████  Rojo
Warning:     ***REMOVED***FF9800  ████████  Naranja
```

---

***REMOVED******REMOVED*** 🔐 Flujo de Autenticación

```
┌────────────┐
│ App Start  │
└─────┬──────┘
      │
      ▼
┌──────────────────────┐
│ authStore.initialize │
└──────┬───────────────┘
       │
       ├─ onAuthStateChange listener registered
       │
       ▼
┌──────────────────────┐
│  loadUserData()      │
│                      │
│  1. getSession()     │
│  2. getUser()        │
│  3. Load profile     │
│  4. Set user/role    │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│  isAuthenticated?    │
└──────┬───────────────┘
       │
       ├─YES─▶ /(app)/(tabs)/home
       │
       └─NO──▶ /(auth)/login
```

---

***REMOVED******REMOVED*** 📱 Navegación de Tabs

```
┌─────────────────────────────────────────────┐
│              Bottom Tabs                     │
├──────┬──────┬──────┬──────┬──────┬──────────┤
│ Home │Courts│Book  │Teams │Profile│Messages │
└──────┴──────┴──────┴──────┴───────┴─────────┘

Home:     • Buscar canchas cerca
          • Retos disponibles
          • Eventos destacados

Courts:   • Mapa de canchas
          • Lista filtrada
          • Favoritos

Bookings: • Mis reservas
          • Reservas pendientes
          • Historial

Teams:    • Mis equipos
          • Invitaciones
          • Crear equipo

Profile:  • Datos personales
          • Suscripción
          • Configuración
```

---

***REMOVED******REMOVED*** 🎯 Features por Rol

```
┌───────────────────────────────────────────┐
│            JUGADOR                        │
├───────────────────────────────────────────┤
│ ✓ Buscar canchas                         │
│ ✓ Hacer reservas                         │
│ ✓ Crear equipos (límite según plan)     │
│ ✓ Postular a retos                       │
│ ✓ Calificar canchas                      │
│ ✓ Comentar                               │
└───────────────────────────────────────────┘

┌───────────────────────────────────────────┐
│       ADMINISTRADOR_CANCHA                │
├───────────────────────────────────────────┤
│ ✓ Todo lo de JUGADOR                     │
│ ✓ Publicar canchas (límite según plan)  │
│ ✓ Gestionar horarios                     │
│ ✓ Aprobar/rechazar reservas              │
│ ✓ Ver estadísticas                       │
│ ✓ Suscripción a planes                   │
└───────────────────────────────────────────┘

┌───────────────────────────────────────────┐
│       ADMINISTRADOR_SISTEMA               │
├───────────────────────────────────────────┤
│ ✓ Todo lo anterior                       │
│ ✓ Gestionar usuarios                     │
│ ✓ Moderar contenido                      │
│ ✓ Ver analytics globales                 │
└───────────────────────────────────────────┘
```

---

***REMOVED******REMOVED*** 🔄 Ciclo de Vida de una Reserva

```
┌──────────────┐
│  PENDIENTE   │  ← Creada por usuario
└──────┬───────┘
       │
       ├─Admin acepta─▶ ┌──────────┐
       │                 │ ACEPTADA │
       │                 └────┬─────┘
       │                      │
       │                      ├─Paga─▶ ┌────────┐
       │                      │         │ PAGADA │
       │                      │         └────────┘
       │                      │
       ├─Admin rechaza─▶ ┌────────────┐
       │                 │ RECHAZADA  │
       │                 └────────────┘
       │
       └─Usuario cancela─▶ ┌───────────┐
                           │ CANCELADA │
                           └───────────┘
```

---

***REMOVED******REMOVED*** 📦 Dependencias Clave

```
📦 Runtime
├─ react-native
├─ expo
├─ expo-router
├─ zustand                    ← State management
├─ @tanstack/react-query      ← Data fetching
├─ @supabase/supabase-js      ← Backend
├─ react-native-maps          ← Mapas
└─ lucide-react-native        ← Iconos

🛠️ Dev
├─ typescript
├─ eslint
├─ prettier
└─ @types/react
```

---

***REMOVED******REMOVED*** 📋 Checklist de Proyecto

***REMOVED******REMOVED******REMOVED*** Setup Inicial
- [ ] ✅ Instalar dependencias
- [ ] ✅ Configurar Supabase
- [ ] ✅ Configurar variables de entorno
- [ ] ✅ Ejecutar `npm start` sin errores

***REMOVED******REMOVED******REMOVED*** Arquitectura
- [ ] ✅ Stores creados (auth, theme, location)
- [ ] ✅ Tipos definidos en `src/types/`
- [ ] ✅ Sistema de colores implementado
- [ ] ✅ Features organizados

***REMOVED******REMOVED******REMOVED*** Features Core
- [ ] 🔲 Auth (Login, Register, OAuth)
- [ ] 🔲 CRUD Canchas
- [ ] 🔲 Sistema de Reservas
- [ ] 🔲 Gestión de Equipos
- [ ] 🔲 Retos/Postulaciones
- [ ] 🔲 Calificaciones
- [ ] 🔲 Comentarios
- [ ] 🔲 Planes de Suscripción
- [ ] 🔲 Pagos

***REMOVED******REMOVED******REMOVED*** Deployment
- [ ] 🔲 Build Android
- [ ] 🔲 Build iOS
- [ ] 🔲 Publicar en Stores

---

**ReTico Team** - Creado el 20 de enero de 2026
