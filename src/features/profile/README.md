***REMOVED*** Profile Feature

Módulo de perfil para administradores y jugadores en ReTico App.

***REMOVED******REMOVED*** Estructura

```
profile/
├── components/
│   ├── AdminProfileComponents.tsx    ***REMOVED*** Componentes específicos de admin
│   └── ProfileSharedComponents.tsx   ***REMOVED*** Componentes compartidos
├── screens/
│   └── ProfileScreenAdmin.tsx        ***REMOVED*** Pantalla de perfil admin
├── types/
│   └── index.ts                      ***REMOVED*** Tipos del módulo
└── index.ts                          ***REMOVED*** API pública
```

***REMOVED******REMOVED*** Componentes

***REMOVED******REMOVED******REMOVED*** Componentes Compartidos

- **ProfileSection**: Sección con título y tarjeta
- **InfoRowItem**: Fila de información con etiqueta y valor
- **ProfileMenuItem**: Item de menú con icono y acción
- **BadgeTag**: Etiqueta con variantes de color

***REMOVED******REMOVED******REMOVED*** Componentes de Admin

- **AdminProfileHeaderBar**: Barra superior con título y botón de configuración
- **AdminIdentityCard**: Tarjeta de identidad con avatar y badge
- **AdminPlanCard**: Tarjeta de plan de suscripción
- **StatMiniCard**: Tarjeta pequeña de estadística
- **SettingsMenuSection**: Sección de menú de configuración
- **DangerOutlineButton**: Botón outline de peligro

***REMOVED******REMOVED*** Uso

```tsx
import ProfileScreenAdmin from "@/features/profile/screens/ProfileScreenAdmin";

// En una ruta
export default function AdminProfileRoute() {
  return (
    <ProfileScreenAdmin
      onPressSettings={() => {}}
      onPressLogout={() => {}}
    />
  );
}
```

***REMOVED******REMOVED*** Estilos

Todos los componentes utilizan el sistema de diseño de ReTico:
- **colors**: Paleta de colores del theme
- **spacing**: Sistema de espaciado consistente
- **typography**: Variantes tipográficas predefinidas
- **shadows**: Sombras para elevación
- **gradients**: Gradientes de marca

***REMOVED******REMOVED*** Tipos

```typescript
type AdminProfile = {
  fullName: string;
  email: string;
  phone?: string;
  businessName?: string;
  location?: string;
  memberSince: string;
  stats: AdminStats;
  plan: AdminPlan;
};
```

***REMOVED******REMOVED*** Integración

La pantalla está integrada en:
- **Ruta**: `app/(app)/(admin-tabs)/profile.tsx`
- **Tab**: Admin tabs (5º tab)
- **Navegación**: Expo Router

***REMOVED******REMOVED*** Futuras Mejoras

- [ ] Conectar con backend/Supabase
- [ ] Implementar edición de perfil
- [ ] Añadir carga de avatar
- [ ] Gestión de plan de suscripción
- [ ] Perfil de jugadores (ProfileScreenPlayer)
- [ ] Internacionalización
