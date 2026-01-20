***REMOVED*** Documentación Completa - ReTico App

**Sistema de Reservas de Canchas Deportivas**  
**Última actualización:** 20 de enero de 2026  
**Versión:** 1.0.0

---

***REMOVED******REMOVED*** 📚 Índice de Documentación

***REMOVED******REMOVED******REMOVED*** 0. [Instalación y Setup](./00_INSTALACION.md)
Instalación de dependencias, configuración inicial y verificación del entorno.

***REMOVED******REMOVED******REMOVED*** 1. [Estándares del Proyecto](./01_ESTANDARES.md)
Convenciones de código, estructura de archivos, imports/exports, TypeScript, colores y estilos.

***REMOVED******REMOVED******REMOVED*** 2. [Modelo de Base de Datos](./02_MODELO_BD.md)
Tablas, relaciones, tipos de datos, nomenclatura y estructura completa del modelo SQL.

***REMOVED******REMOVED******REMOVED*** 3. [Sistema de Autenticación](./03_AUTENTICACION.md)
AuthStore, flujos de login/logout, OAuth, gestión de sesiones y permisos.

***REMOVED******REMOVED******REMOVED*** 4. [Sistema de Temas (Dark Mode)](./04_TEMAS.md)
ThemeStore, colores dinámicos, paleta dark/light, hooks de tema.

***REMOVED******REMOVED******REMOVED*** 5. [Arquitectura de Features](./05_ARQUITECTURA.md)
Organización feature-first, componentes, screens, hooks, services por módulo.

***REMOVED******REMOVED******REMOVED*** 6. [Gestión de Imágenes](./06_IMAGENES.md)
Storage de Supabase, buckets, políticas RLS, upload/delete de imágenes.

---

***REMOVED******REMOVED*** 🎯 Inicio Rápido

***REMOVED******REMOVED******REMOVED*** Prerrequisitos
```bash
Node.js 18+
Expo CLI
Supabase Account
```

***REMOVED******REMOVED******REMOVED*** Instalación de Dependencias
```bash
***REMOVED*** Instalar dependencias base
npm install

***REMOVED*** Instalar Zustand para state management
npm install zustand

***REMOVED*** Instalar React Query para data fetching (recomendado)
npm install @tanstack/react-query
```

***REMOVED******REMOVED******REMOVED*** Estructura del Proyecto
```
retico_app/
├── app/                    ***REMOVED*** Expo Router (file-based routing)
├── src/                    ***REMOVED*** Código fuente
│   ├── features/          ***REMOVED*** Features por dominio
│   ├── components/        ***REMOVED*** Componentes UI globales
│   ├── store/             ***REMOVED*** Zustand stores
│   ├── hooks/             ***REMOVED*** Custom hooks
│   ├── lib/               ***REMOVED*** Configuraciones externas
│   ├── services/          ***REMOVED*** API services
│   ├── types/             ***REMOVED*** TypeScript types
│   ├── styles/            ***REMOVED*** Sistema de diseño
│   └── utils/             ***REMOVED*** Utilidades
└── docs/                   ***REMOVED*** Esta documentación
```

---

***REMOVED******REMOVED*** 🚀 Tecnologías Principales

- **Framework**: React Native + Expo
- **Routing**: Expo Router (File-based)
- **Estado Global**: Zustand
- **Backend**: Supabase (PostgreSQL + Storage)
- **Queries**: React Query (recomendado)
- **TypeScript**: Strict mode
- **Autenticación**: Supabase Auth + OAuth

---

***REMOVED******REMOVED*** 📖 Flujo de Lectura Recomendado

***REMOVED******REMOVED******REMOVED*** Para nuevos desarrolladores:
0. Comienza con **00_INSTALACION.md** para setup inicial
1. Lee **01_ESTANDARES.md** primero
2. Familiarízate con **02_MODELO_BD.md**
3. Revisa **07_SISTEMA_DISENO.md** para entender el sistema visual
4. Entiende **03_AUTENTICACION.md**
5. Explora **05_ARQUITECTURA.md**
6. Complementa con **04_TEMAS.md** y **06_IMAGENES.md**

***REMOVED******REMOVED******REMOVED*** Para features específicas:
- **Setup inicial**: 00_INSTALACION.md
- **Autenticación**: 03_AUTENTICACION.md
- **Diseño y Estilos**: 07_SISTEMA_DISENO.md ⭐ NUEVO
- **Canchas**: 02_MODELO_BD.md + 05_ARQUITECTURA.md
- **Reservas**: 02_MODELO_BD.md + 05_ARQUITECTURA.md
- **UI/UX**: 01_ESTANDARES.md + 04_TEMAS.md
- **Imágenes**: 06_IMAGENES.md

---

***REMOVED******REMOVED*** 🔑 Conceptos Clave

***REMOVED******REMOVED******REMOVED*** Feature-First Architecture
Cada funcionalidad está encapsulada en su propio módulo con componentes, screens, hooks y services.

***REMOVED******REMOVED******REMOVED*** Zustand para Estado Global
State management simple y performante sin boilerplate.

***REMOVED******REMOVED******REMOVED*** Supabase como Backend
PostgreSQL con RLS, Storage integrado, Auth y Realtime.

***REMOVED******REMOVED******REMOVED*** TypeScript Strict
Tipado completo desde la base de datos hasta la UI.

---

***REMOVED******REMOVED*** 🤝 Contribuir

1. Lee los estándares en **01_ESTANDARES.md**
2. Sigue las convenciones de nomenclatura
3. Usa TypeScript estricto
4. Mantén los imports con alias `@/`
5. Usa colores del theme (no hardcoded)

---

***REMOVED******REMOVED*** 📞 Soporte

Para dudas técnicas:
- Revisa los archivos de documentación correspondientes
- Consulta los tipos en `src/types/entities/`
- Verifica las políticas RLS en Supabase Dashboard
- Revisa los stores en `src/store/`

---

**ReTico Team** - Sistema de Reservas de Canchas Deportivas
