***REMOVED*** ReTico App

Aplicación móvil de reserva de canchas deportivas.

***REMOVED******REMOVED*** Documentación

📖 **[Ver Guía de Estándares y Arquitectura](./docs/ESTANDARES.md)**

Documento único que contiene:

- Arquitectura completa del proyecto
- Sistema de navegación con Expo Router
- Sistema de diseño (colores, tipografía, espaciado)
- Gestión de estado (Zustand + React Query)
- Autenticación y autorización
- Servicios y APIs con Supabase
- Componentes UI
- Estándares de código TypeScript
- Estructura de base de datos
- Testing

***REMOVED******REMOVED*** Stack Tecnológico

- **React Native** + **Expo** 54
- **TypeScript** (strict mode)
- **Expo Router** (file-based routing)
- **Supabase** (backend, auth, database)
- **Zustand** (client state)
- **React Query** (server state)
- **Lucide React Native** (iconos)

***REMOVED******REMOVED*** Instalación

```bash
***REMOVED*** Instalar dependencias
npm install

***REMOVED*** Iniciar desarrollo
npx expo start

***REMOVED*** Abrir en Android
npx expo start --android

***REMOVED*** Abrir en iOS
npx expo start --ios

***REMOVED*** Abrir en web
npx expo start --web
```

***REMOVED******REMOVED*** Estructura del Proyecto

```
retico_app/
├── app/                    ***REMOVED*** Expo Router (navegación)
├── src/
│   ├── components/        ***REMOVED*** Componentes compartidos
│   ├── features/          ***REMOVED*** Features por módulo
│   ├── store/             ***REMOVED*** Zustand stores
│   ├── lib/               ***REMOVED*** Configuraciones
│   ├── types/             ***REMOVED*** TypeScript types
│   ├── styles/            ***REMOVED*** Sistema de diseño
│   └── utils/             ***REMOVED*** Utilidades
├── assets/                ***REMOVED*** Recursos estáticos
└── docs/                  ***REMOVED*** Documentación
```

***REMOVED******REMOVED*** Variables de Entorno

Crear archivo `.env` con:

```bash
EXPO_PUBLIC_SUPABASE_URL=tu_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
```

***REMOVED******REMOVED*** Comandos Útiles

```bash
***REMOVED*** Limpiar caché
npx expo start -c

***REMOVED*** Verificar tipos TypeScript
npx tsc --noEmit

***REMOVED*** Testing
npm test

***REMOVED*** Build
eas build --platform android
eas build --platform ios
```

***REMOVED******REMOVED*** Licencia

Privado - Todos los derechos reservados

- **[Gestión de Imágenes](./docs/06_IMAGENES.md)** - Supabase Storage
- **[Comandos Útiles](./docs/COMANDOS.md)** - Referencia rápida

👉 **[Ver Documentación Completa](./docs/README.md)**

---

***REMOVED******REMOVED*** 🏗️ Arquitectura

```
retico_app/
├── app/                    ***REMOVED*** Expo Router (file-based routing)
│   ├── (auth)/            ***REMOVED*** Rutas de autenticación
│   ├── (app)/             ***REMOVED*** Rutas de la app
│   └── _layout.tsx        ***REMOVED*** Layout raíz
│
├── src/                    ***REMOVED*** Código fuente
│   ├── features/          ***REMOVED*** Features por dominio
│   │   ├── auth/         ***REMOVED*** Autenticación
│   │   ├── courts/       ***REMOVED*** Canchas
│   │   ├── reservations/ ***REMOVED*** Reservas
│   │   ├── teams/        ***REMOVED*** Equipos
│   │   └── ...
│   │
│   ├── components/        ***REMOVED*** Componentes UI globales
│   │   ├── ui/           ***REMOVED*** Button, Input, Card, etc.
│   │   └── layout/       ***REMOVED*** Header, BottomNav, etc.
│   │
│   ├── store/             ***REMOVED*** Zustand stores
│   │   ├── authStore.ts
│   │   ├── themeStore.ts
│   │   └── ...
│   │
│   ├── hooks/             ***REMOVED*** Custom hooks
│   ├── lib/               ***REMOVED*** Configuraciones externas
│   ├── services/          ***REMOVED*** API services
│   ├── types/             ***REMOVED*** TypeScript types
│   ├── styles/            ***REMOVED*** Sistema de diseño
│   └── utils/             ***REMOVED*** Utilidades
│
└── docs/                   ***REMOVED*** Documentación completa
```

---

***REMOVED******REMOVED*** 🎯 Features Principales

***REMOVED******REMOVED******REMOVED*** ✅ Para Jugadores

- 🔍 Buscar canchas por ubicación
- 📅 Reservar canchas por fecha/hora
- 👥 Crear y gestionar equipos
- 🏆 Postular a retos/desafíos
- ⭐ Calificar canchas y equipos
- 💬 Chat con postulantes

***REMOVED******REMOVED******REMOVED*** ✅ Para Administradores de Canchas

- 🏟️ Publicar y gestionar canchas
- 📸 Galería de imágenes
- ⏰ Configurar horarios disponibles
- 💰 Establecer precios
- ✅ Aprobar/rechazar reservas
- 📊 Ver estadísticas

***REMOVED******REMOVED******REMOVED*** ✅ Para Todos

- 🌓 Dark Mode
- 🔐 Auth con Email + OAuth (Google, Facebook)
- 📱 Responsive (iOS, Android, Web)
- 💳 Sistema de suscripciones

---

***REMOVED******REMOVED*** 🛠️ Stack Tecnológico

- **Framework**: React Native + Expo
- **Routing**: Expo Router (File-based)
- **Estado Global**: Zustand
- **Data Fetching**: React Query
- **Backend**: Supabase (PostgreSQL + Storage + Auth)
- **TypeScript**: Strict mode
- **Autenticación**: Supabase Auth + OAuth
- **Mapas**: React Native Maps
- **Iconos**: Lucide React Native (opcional)

---

***REMOVED******REMOVED*** 📱 Capturas de Pantalla

_Próximamente_

---

***REMOVED******REMOVED*** 🧪 Testing

```bash
***REMOVED*** Unit tests
npm test

***REMOVED*** E2E tests
npm run test:e2e

***REMOVED*** Coverage
npm test -- --coverage
```

---

***REMOVED******REMOVED*** 🚀 Deployment

***REMOVED******REMOVED******REMOVED*** Build Producción

```bash
***REMOVED*** Android
eas build --platform android --profile production

***REMOVED*** iOS
eas build --platform ios --profile production

***REMOVED*** Ambos
eas build --platform all --profile production
```

***REMOVED******REMOVED******REMOVED*** Publicar en Stores

```bash
***REMOVED*** Google Play
eas submit --platform android

***REMOVED*** App Store
eas submit --platform ios
```

---

***REMOVED******REMOVED*** 🤝 Contribuir

1. Fork el proyecto
2. Crea tu feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'feat: Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

**Importante:** Lee [ESTANDARES.md](./docs/01_ESTANDARES.md) antes de contribuir.

---

***REMOVED******REMOVED*** 📝 Convenciones de Código

- ✅ Imports con alias `@/`
- ✅ Colores del theme (NO hardcoded)
- ✅ TypeScript strict
- ✅ Componentes con `memo()`
- ✅ Named exports para componentes
- ✅ Default export para screens

Ver [01_ESTANDARES.md](./docs/01_ESTANDARES.md) para detalles completos.

---

***REMOVED******REMOVED*** 📄 Licencia

Privado y confidencial.

---

***REMOVED******REMOVED*** 👥 Equipo

**ReTico Team**

---

***REMOVED******REMOVED*** 📞 Soporte

Para dudas técnicas:

- Revisa la [documentación](./docs/README.md)
- Consulta los [comandos útiles](./docs/COMANDOS.md)
- Verifica las [políticas RLS en Supabase](https://supabase.com/dashboard)

---

***REMOVED******REMOVED*** 🗺️ Roadmap

- [x] Arquitectura base
- [x] Sistema de autenticación
- [x] Dark Mode
- [ ] CRUD de canchas
- [ ] Sistema de reservas
- [ ] Gestión de equipos
- [ ] Retos y postulaciones
- [ ] Sistema de pagos
- [ ] Notificaciones push
- [ ] Chat en tiempo real

---

**Made with ❤️ by ReTico Team**
