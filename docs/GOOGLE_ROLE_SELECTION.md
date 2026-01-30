***REMOVED*** Flujo de Selección de Rol para Usuarios de Google

***REMOVED******REMOVED*** Descripción

Se ha implementado un flujo de onboarding mejorado para usuarios que inician sesión con Google. Ahora, cuando un usuario nuevo ingresa por primera vez con Google, debe seleccionar su tipo de cuenta (Jugador o Administrador de canchas) antes de ver los planes disponibles.

***REMOVED******REMOVED*** Flujo Completo

***REMOVED******REMOVED******REMOVED*** 1. Inicio de Sesión con Google
El usuario hace clic en "Continuar con Google" en la pantalla de login.

***REMOVED******REMOVED******REMOVED*** 2. Detección de Usuario Nuevo
El sistema verifica si:
- El usuario tiene `roleId === 1` (valor por defecto)
- El proveedor de autenticación es `GOOGLE`
- No tiene suscripción activa

Si cumple estas condiciones → es un usuario nuevo de Google

***REMOVED******REMOVED******REMOVED*** 3. Selección de Rol
Se redirige a `/auth/select-role` donde:
- Muestra dos opciones visuales:
  - 👤 **Jugador**: Reserva canchas y únete a partidos
  - 🏟️ **Administrador de canchas**: Gestiona tus canchas y reservas
- El usuario selecciona su tipo de cuenta
- Al confirmar:
  - Se actualiza el `roleId` del usuario en la BD
  - Se actualiza el store de autenticación
  - Se redirige a `/plans/select`

***REMOVED******REMOVED******REMOVED*** 4. Selección de Plan
Se muestran los planes correspondientes al rol seleccionado:
- Si seleccionó **Jugador** → planes para tipo de usuario 1
- Si seleccionó **Administrador** → planes para tipo de usuario 2

***REMOVED******REMOVED******REMOVED*** 5. Activación y Acceso
- Plan gratuito → acceso inmediato a la app
- Plan de paga → pantalla de pago (pendiente)

***REMOVED******REMOVED*** Archivos Creados

***REMOVED******REMOVED******REMOVED*** 1. RoleSelectionScreen.tsx
**Ubicación**: `src/features/auth/screens/RoleSelectionScreen.tsx`

Pantalla de selección de rol con:
- Diseño consistente con el flujo de registro
- Dos botones grandes con emojis para seleccionar rol
- Descripción de cada tipo de cuenta
- Validación y actualización del rol
- Actualización del store de autenticación

***REMOVED******REMOVED******REMOVED*** 2. Ruta select-role.tsx
**Ubicación**: `app/auth/select-role.tsx`

Ruta que exporta la pantalla de selección de rol.

***REMOVED******REMOVED******REMOVED*** 3. Función updateUserRole
**Ubicación**: `src/features/auth/services/auth.service.ts`

```typescript
export async function updateUserRole(
  userId: number,
  roleId: number,
): Promise<User>
```

Actualiza el rol de un usuario en la base de datos.

***REMOVED******REMOVED*** Modificaciones

***REMOVED******REMOVED******REMOVED*** LoginScreen.tsx
Se modificó `handleGoogleSignIn` para:
1. Detectar usuarios nuevos de Google sin suscripción
2. Redirigir a `/auth/select-role` si es nuevo
3. Pasar el `userId` como parámetro de query
4. Continuar con el flujo normal si ya tiene rol configurado

***REMOVED******REMOVED******REMOVED*** auth/services/index.ts
Se exportó la nueva función `updateUserRole`.

***REMOVED******REMOVED*** Lógica de Detección

```typescript
// Usuario nuevo de Google si:
if (
  result.user.roleId === 1 &&
  result.authUser.provider === "GOOGLE"
) {
  const hasSub = await hasActiveSubscription(result.user.id);
  
  if (!hasSub) {
    // Es nuevo → selección de rol
    router.replace(`/auth/select-role?userId=${result.user.id}`);
    return;
  }
}
```

***REMOVED******REMOVED*** Experiencia de Usuario

***REMOVED******REMOVED******REMOVED*** Primera vez con Google
1. Click en "Continuar con Google"
2. Autenticación con Google
3. **Pantalla de selección de rol** 👋
4. Selección de planes según rol
5. Activación y acceso a la app

***REMOVED******REMOVED******REMOVED*** Subsecuentes inicios de sesión
1. Click en "Continuar con Google"
2. Autenticación con Google
3. Verificación de suscripción
4. Acceso directo a la app (si tiene suscripción) o selección de planes

***REMOVED******REMOVED*** Consideraciones

- **Usuarios existentes**: No se ven afectados, solo usuarios nuevos de Google sin suscripción
- **Consistencia**: El diseño es idéntico al selector de tipo de cuenta del registro
- **Validación**: Se valida que el userId exista antes de actualizar
- **Store**: Se actualiza el store después de cambiar el rol para mantener consistencia
- **Navegación**: Se usa `router.replace` para evitar que el usuario pueda volver atrás

***REMOVED******REMOVED*** Ventajas

1. ✅ Mejor onboarding para usuarios de Google
2. ✅ Claridad en el tipo de cuenta desde el inicio
3. ✅ Planes personalizados según el rol
4. ✅ Experiencia consistente entre registro local y Google
5. ✅ Previene confusión sobre qué tipo de cuenta tienen
