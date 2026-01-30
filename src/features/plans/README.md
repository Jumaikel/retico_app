***REMOVED*** Módulo de Planes y Suscripciones

***REMOVED******REMOVED*** Descripción

Este módulo gestiona la selección de planes por parte de los usuarios y la creación de suscripciones. Se integra automáticamente en el flujo de autenticación para garantizar que todos los usuarios tengan un plan activo.

***REMOVED******REMOVED*** Estructura

```
src/features/plans/
├── components/
│   ├── PlanCard.tsx       ***REMOVED*** Tarjeta visual para mostrar planes
│   └── index.ts
├── screens/
│   ├── PlanSelectionScreen.tsx  ***REMOVED*** Pantalla de selección de planes
│   └── index.ts
├── services/
│   ├── plans.service.ts   ***REMOVED*** Lógica de negocio para planes y suscripciones
│   └── index.ts
```

***REMOVED******REMOVED*** Flujo de Usuario

***REMOVED******REMOVED******REMOVED*** 1. Registro/Login
Cuando un usuario inicia sesión (LOCAL o GOOGLE):
1. Se verifica si tiene una suscripción activa
2. Si NO tiene suscripción → redirige a `/plans/select`
3. Si tiene suscripción → redirige a la pantalla principal según su rol

***REMOVED******REMOVED******REMOVED*** 2. Selección de Plan
En la pantalla de selección (`/plans/select`):
- Se cargan los planes disponibles según el tipo de usuario (roleId)
- Se muestra cada plan con sus características y precio
- El usuario selecciona un plan
- Al confirmar:
  - **Plan Gratuito**: Se crea la suscripción y redirige a la app
  - **Plan de Paga**: Se crea la suscripción y muestra mensaje (pantalla de pago pendiente de implementar)

***REMOVED******REMOVED*** Componentes

***REMOVED******REMOVED******REMOVED*** PlanCard

Componente visual que muestra un plan con diseño atractivo basado en gradientes. Usa los mismos estilos que `SubscriptionCard` para mantener consistencia visual.

**Props:**
- `planName`: Nombre del plan
- `description`: Descripción opcional (se parsea automáticamente si contiene ". ")
- `price`: Precio del plan
- `features`: Array de características incluidas
- `isSelected`: Si está seleccionado actualmente
- `isRecommended`: Si debe mostrarse como recomendado
- `onSelect`: Callback al seleccionar
- `variant`: "admin" o "player" (determina el esquema de colores)

**Variantes de color:**
- `admin`: Gradientes naranja/gris según tier
- `player`: Gradientes azul/gris según tier

**Tiers automáticos:**
- `basic`: Planes básicos/gratuitos (gradiente gris)
- `pro`: Planes profesionales (gradiente medio)
- `premium`: Planes premium (gradiente principal según variant)

**Formato de descripción:**
Las descripciones de planes pueden incluir múltiples características separadas por ". " (punto y espacio). Por ejemplo:
```
"Plan premium para administradores. Sin límites de canchas. Canchas verificadas."
```
Se mostrará como tres características separadas.

***REMOVED******REMOVED*** Servicios

***REMOVED******REMOVED******REMOVED*** plans.service.ts

**Funciones principales:**

***REMOVED******REMOVED******REMOVED******REMOVED*** `getPlansByUserType(userTypeId: number)`
Obtiene todos los planes disponibles para un tipo de usuario, incluyendo sus límites.

***REMOVED******REMOVED******REMOVED******REMOVED*** `hasActiveSubscription(userId: number)`
Verifica si el usuario tiene una suscripción activa.

***REMOVED******REMOVED******REMOVED******REMOVED*** `getActiveSubscription(userId: number)`
Obtiene la suscripción activa del usuario.

***REMOVED******REMOVED******REMOVED******REMOVED*** `createSubscription(userId: number, planId: number)`
Crea una nueva suscripción con validez de 1 año.

***REMOVED******REMOVED******REMOVED******REMOVED*** `isFreePlan(planName: string)`
Verifica si un plan es gratuito basado en su nombre.

***REMOVED******REMOVED*** Integración con Auth

El flujo de autenticación en `LoginScreen.tsx` ha sido modificado para:

1. Después de login exitoso (email/password o Google)
2. Verificar suscripción activa con `hasActiveSubscription()`
3. Redirigir apropiadamente

```typescript
// Verificar suscripción
const hasSub = await hasActiveSubscription(result.user.id);

if (!hasSub) {
  router.replace("/plans/select");
} else {
  // Redirigir según rol
}
```

***REMOVED******REMOVED*** Rutas

- `/plans/select` - Pantalla de selección de planes

***REMOVED******REMOVED*** Pendientes de Implementación

***REMOVED******REMOVED******REMOVED*** Pantalla de Pagos
Cuando el usuario selecciona un plan de paga, actualmente se muestra un Alert indicando que la funcionalidad estará disponible próximamente. Se debe implementar:

1. Integración con pasarela de pagos
2. Pantalla de checkout
3. Confirmación de pago
4. Activación de suscripción tras pago exitoso

***REMOVED******REMOVED******REMOVED*** Gestión de Suscripciones
- Cambiar de plan
- Cancelar suscripción
- Renovación automática
- Historial de pagos

***REMOVED******REMOVED*** Consideraciones

- Los planes se filtran automáticamente por tipo de usuario (roleId)
- Las suscripciones se crean con validez de 1 año
- Los planes gratuitos permiten acceso inmediato a la app
- Los planes de paga requieren pago (actualmente sin implementar)
- Se verifica la suscripción en cada login
- **Los límites de equipos (maxTeams) no se muestran** ya que esta funcionalidad no está implementada en la versión actual
- Las descripciones de planes se parsean automáticamente si contienen ". " para mostrar características separadas
- Los colores de las tarjetas se adaptan al tipo de usuario (admin: naranja, player: azul)

***REMOVED******REMOVED*** Tipos y Enums Relacionados

- `Plan` - Entidad del plan
- `PlanLimit` - Límites asociados al plan
- `Subscription` - Suscripción del usuario
- `SubscriptionStatus` - Estados de suscripción
- `YesNo` - Enum para valores booleanos (SI/NO)
