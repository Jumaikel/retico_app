<div align="center">
  <img src="./assets/icono_completo_v2.png" alt="ReTico App" width="400" />

  <h1>ReTico App</h1>

  <p>
    <strong>Aplicación móvil para la reserva y gestión de canchas deportivas.</strong>
  </p>

  <p>
    <a href="***REMOVED***sobre-el-proyecto">Proyecto</a> •
    <a href="***REMOVED***características-principales">Características</a> •
    <a href="***REMOVED***stack-tecnológico">Stack</a> •
    <a href="***REMOVED***instalación-y-configuración">Instalación</a> •
    <a href="***REMOVED***documentación">Documentación</a>
  </p>
</div>

---

***REMOVED******REMOVED*** Sobre el Proyecto

ReTico App es una solución integral desarrollada en React Native con Expo, diseñada para conectar a jugadores con administradores de canchas deportivas. Facilita la búsqueda, reserva y gestión de espacios deportivos, además de integrar funcionalidades sociales para la creación de equipos y retos.

<div align="center">
  <img src="./assets/icono_app.png" alt="Icono App" width="100" />
</div>

***REMOVED******REMOVED*** Características Principales

***REMOVED******REMOVED******REMOVED*** Perfil de Jugador
* **Búsqueda Inteligente:** Localización de canchas basada en ubicación geográfica.
* **Gestión de Reservas:** Sistema de agendamiento por fecha y hora.
* **Administración de Equipos:** Creación y gestión integral de equipos deportivos.
* **Sistema de Retos:** Plataforma de desafíos competitivos entre equipos.
* **Sistema de Reputación:** Calificación y reseñas cruzadas.
* **Comunicación Directa:** Chat integrado para coordinación.

***REMOVED******REMOVED******REMOVED*** Perfil de Administrador
* **Control de Espacios:** Publicación detallada y administración de canchas.
* **Gestión de Disponibilidad:** Configuración avanzada de horarios y fechas de operación.
* **Configuración Comercial:** Establecimiento de tarifas y opciones de pago.
* **Flujo de Reservas:** Sistema de aprobación, modificación y rechazo de solicitudes.
* **Analítica:** Panel de estadísticas de ocupación y rendimiento.
* **Gestión Multimedia:** Galería de imágenes e instalaciones.

<div align="center">
  <img src="./assets/icono_completo.png" alt="Icono Completo" width="300" />
</div>

***REMOVED******REMOVED*** Stack Tecnológico

| Capa | Tecnología |
|---|---|
| **Framework Base** | React Native + Expo (v54) |
| **Lenguaje** | TypeScript (Strict Mode) |
| **Enrutamiento** | Expo Router (File-based routing) |
| **Gestión de Estado Local**| Zustand |
| **Gestión de Estado Remoto**| React Query |
| **Backend & Datos** | Supabase (PostgreSQL, Storage, Auth) |
| **Servicios Adicionales** | React Native Maps, Lucide React Native |

***REMOVED******REMOVED*** Estructura del Proyecto

El proyecto sigue una arquitectura basada en características (feature-driven) para mantener un alto nivel de escalabilidad y separación de responsabilidades.

```text
retico_app/
├── app/                    ***REMOVED*** Rutas de la aplicación (Expo Router)
├── src/                    ***REMOVED*** Código fuente principal
│   ├── components/         ***REMOVED*** Componentes UI reutilizables
│   ├── features/           ***REMOVED*** Módulos por dominio (auth, courts, etc.)
│   ├── hooks/              ***REMOVED*** Hooks personalizados
│   ├── lib/                ***REMOVED*** Configuraciones y clientes externos
│   ├── services/           ***REMOVED*** Capa de acceso a datos y APIs
│   ├── store/              ***REMOVED*** Estado global (Zustand)
│   ├── styles/             ***REMOVED*** Sistema de diseño centralizado
│   ├── types/              ***REMOVED*** Definiciones e interfaces de TypeScript
│   └── utils/              ***REMOVED*** Funciones auxiliares y formateadores
├── assets/                 ***REMOVED*** Recursos multimedia estáticos
└── docs/                   ***REMOVED*** Documentación técnica
```

<div align="center">
  <img src="./assets/icono_logo.png" alt="Logo" width="80" />
</div>

***REMOVED******REMOVED*** Instalación y Configuración

1. **Clonar el repositorio:**
   ```bash
   git clone <repositorio>
   cd retico_app
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configuración de entorno:**
   Crear un archivo `.env` en el directorio raíz con los accesos al entorno de Supabase:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=tu_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
   ```

4. **Ejecución del entorno de desarrollo:**
   ```bash
   npx expo start
   ```
   * Utilice `a` para emulador Android, `i` para simulador iOS, o `w` para la versión Web.

***REMOVED******REMOVED*** Despliegue

La compilación y publicación se gestiona a través de Expo Application Services (EAS).

**Generación de compilaciones (Build):**
```bash
eas build --platform android --profile production
eas build --platform ios --profile production
```

**Distribución a tiendas de aplicaciones:**
```bash
eas submit --platform android
eas submit --platform ios
```

***REMOVED******REMOVED*** Documentación

El directorio `/docs` contiene la información detallada sobre la arquitectura y directrices de desarrollo. Su revisión es obligatoria previo a cualquier modificación.

* [Guía de Estándares y Arquitectura](./docs/ESTANDARES.md)
* [Estándares Específicos](./docs/01_ESTANDARES.md)
* [Gestión de Imágenes](./docs/06_IMAGENES.md)
* [Comandos Útiles](./docs/COMANDOS.md)
* [Documentación Completa](./docs/README.md)

***REMOVED******REMOVED*** Contribución

El flujo de trabajo requiere el uso de ramas específicas y Pull Requests para revisión de código.

1. Crear un fork del proyecto.
2. Generar una rama para la tarea (`git checkout -b feature/NombreDeLaTarea`).
3. Realizar los commits con mensajes descriptivos (`git commit -m 'feat: Agregar nueva funcionalidad'`).
4. Empujar los cambios (`git push origin feature/NombreDeLaTarea`).
5. Solicitar la revisión mediante un Pull Request.

Se exige el cumplimiento estricto de las directrices documentadas en [ESTANDARES.md](./docs/01_ESTANDARES.md) (uso de alias `@/`, TypeScript estricto, exportaciones adecuadas, entre otros).

***REMOVED******REMOVED*** Estado del Proyecto (Roadmap)

- [x] Configuración de arquitectura base
- [x] Integración de sistema de autenticación
- [x] Soporte para modo oscuro
- [x] Módulo de gestión y CRUD de canchas
- [x] Motor de reservas y calendarios
- [x] Módulo de chat en tiempo real
- [ ] Gestión integral de equipos deportivos
- [ ] Plataforma interactiva de retos
- [ ] Pasarela de pagos y transacciones
- [ ] Sistema de notificaciones push

---

<div align="center">
  <img src="./assets/icono_letras.png" alt="ReTico Team" width="180" />
  <p>
    <strong>ReTico Team</strong><br>
    Privado y Confidencial. Todos los derechos reservados.
  </p>
</div>
