***REMOVED*** ReTico App 🎾⚽🏀

**Sistema de Reservas de Canchas Deportivas**

Aplicación móvil multiplataforma (iOS, Android, Web) para reservar canchas deportivas, gestionar equipos y organizar partidos.

---

***REMOVED******REMOVED*** 🚀 Inicio Rápido

***REMOVED******REMOVED******REMOVED*** Prerrequisitos
- Node.js 18+
- Expo CLI
- Cuenta de Supabase

***REMOVED******REMOVED******REMOVED*** Instalación

```bash
***REMOVED*** Clonar repositorio
git clone https://github.com/tu-usuario/retico_app.git
cd retico_app

***REMOVED*** Instalar dependencias
npm install

***REMOVED*** Instalar dependencias adicionales
npm install zustand @tanstack/react-query

***REMOVED*** Configurar variables de entorno
cp .env.example .env
***REMOVED*** Editar .env con tus credenciales de Supabase

***REMOVED*** Iniciar desarrollo
npm start
```

---

***REMOVED******REMOVED*** 📚 Documentación Completa

Toda la documentación del proyecto está en la carpeta **[`docs/`](./docs/README.md)**:

***REMOVED******REMOVED******REMOVED*** 📖 Guías Principales

- **[Instalación y Setup](./docs/00_INSTALACION.md)** - Configuración inicial
- **[Estándares del Proyecto](./docs/01_ESTANDARES.md)** - Convenciones de código
- **[Modelo de Base de Datos](./docs/02_MODELO_BD.md)** - Estructura SQL
- **[Sistema de Autenticación](./docs/03_AUTENTICACION.md)** - Auth con Zustand
- **[Sistema de Temas](./docs/04_TEMAS.md)** - Dark Mode
- **[Arquitectura de Features](./docs/05_ARQUITECTURA.md)** - Organización del código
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
