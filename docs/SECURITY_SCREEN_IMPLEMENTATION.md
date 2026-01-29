***REMOVED*** Implementación de Pantalla de Seguridad

***REMOVED******REMOVED*** 📋 Resumen

Se ha implementado una pantalla de seguridad completa (`SecurityScreen`) accesible desde el perfil del usuario, que incluye tres funcionalidades principales:

1. **Cambio de contraseña** con validaciones y soporte OAuth
2. **Gestión de sesiones activas** con opción de cerrar sesión en todos los dispositivos
3. **Eliminación de cuenta** con soft-delete y confirmación doble

---

***REMOVED******REMOVED*** 📁 Archivos Creados

***REMOVED******REMOVED******REMOVED*** Pantallas
- `src/features/profile/screens/SecurityScreen.tsx` - Pantalla principal de seguridad

***REMOVED******REMOVED******REMOVED*** Hooks
- `src/features/profile/hooks/useChangePassword.ts` - Hook para cambiar contraseña
- `src/features/profile/hooks/useActiveSessions.ts` - Hook para gestionar sesiones
- `src/features/profile/hooks/useDeleteAccount.ts` - Hook para eliminar cuenta

***REMOVED******REMOVED******REMOVED*** Rutas
- `app/(app)/security/index.tsx` - Ruta de navegación

---

***REMOVED******REMOVED*** 🔧 Funcionalidades Implementadas

***REMOVED******REMOVED******REMOVED*** 1. Cambio de Contraseña

**Características:**
- ✅ Validación de contraseña actual
- ✅ Validación de nueva contraseña (mínimo 6 caracteres)
- ✅ Confirmación de contraseña
- ✅ Solo disponible para usuarios con `authProvider = LOCAL`
- ✅ Usuarios OAuth reciben mensaje informativo

**Validaciones:**
- Verifica que la contraseña actual sea correcta
- Nueva contraseña debe tener mínimo 6 caracteres
- Las contraseñas deben coincidir
- Bloquea funcionalidad para usuarios OAuth (Google, etc.)

**Flujo:**
```
Usuario presiona "Cambiar contraseña"
  → Si es OAuth: Muestra alerta informativa
  → Si es LOCAL: Muestra formulario
    → Ingresa contraseña actual
    → Ingresa nueva contraseña
    → Confirma nueva contraseña
    → Valida y actualiza en:
      1. Supabase Auth
      2. Base de datos (encriptada)
```

---

***REMOVED******REMOVED******REMOVED*** 2. Sesiones Activas

**Características:**
- ✅ Lista sesiones activas del usuario
- ✅ Muestra cantidad de sesiones
- ✅ Opción "Cerrar sesión en todos los dispositivos"
- ✅ Confirmación antes de cerrar sesiones
- ✅ Cierra sesión automáticamente tras confirmar

**Flujo:**
```
Usuario ve sesiones activas
  → Presiona "Cerrar sesión en todos los dispositivos"
    → Alerta de confirmación
      → Si confirma:
        → Invalida todas las sesiones en Supabase
        → Redirige al login automáticamente
```

**Nota:** Supabase no provee API directa para listar todas las sesiones, por lo que actualmente se muestra información de la sesión actual. La función `signOut()` de Supabase invalida todas las sesiones automáticamente.

---

***REMOVED******REMOVED******REMOVED*** 3. Eliminación de Cuenta

**Características:**
- ✅ Soft-delete (establece `active = 'NO'`)
- ✅ Doble confirmación
- ✅ Preserva datos en la base de datos
- ✅ Cierra sesión automáticamente
- ✅ Mensaje informativo sobre recuperación

**Flujo:**
```
Usuario presiona "Eliminar mi cuenta"
  → Primera alerta de confirmación
    → Si confirma:
      → Segunda alerta "¿Estás completamente seguro?"
        → Si confirma:
          → Establece campo `active = 'NO'` en BD
          → Cierra sesión en Supabase
          → Redirige al login
```

**Soft Delete:**
- No elimina datos físicamente
- Marca la cuenta como inactiva
- Usuario no puede iniciar sesión
- Contactar soporte para reactivar

---

***REMOVED******REMOVED*** 🔐 Servicios de Autenticación

Se agregaron las siguientes funciones a `auth.service.ts`:

***REMOVED******REMOVED******REMOVED*** `changePassword(currentPassword, newPassword)`
- Verifica que el usuario sea LOCAL
- Valida contraseña actual
- Valida nueva contraseña (mínimo 6 caracteres)
- Actualiza en Supabase Auth y BD

***REMOVED******REMOVED******REMOVED*** `getActiveSessions()`
- Obtiene sesiones activas
- Retorna información de sesión actual

***REMOVED******REMOVED******REMOVED*** `signOutAllDevices()`
- Cierra todas las sesiones del usuario
- Utiliza `signOut()` de Supabase que invalida todas las sesiones

***REMOVED******REMOVED******REMOVED*** `deleteAccount(userId)`
- Verifica permisos del usuario
- Realiza soft-delete (`active = 'NO'`)
- Cierra sesión automáticamente

---

***REMOVED******REMOVED*** 🎨 UI/UX

***REMOVED******REMOVED******REMOVED*** Secciones:

1. **Contraseña y autenticación**
   - MenuItem para cambiar contraseña
   - Formulario expandible con inputs seguros
   - Botones Cancelar / Guardar

2. **Sesiones activas**
   - Indicador de cantidad de sesiones
   - Loading state mientras carga
   - Botón de acción peligrosa

3. **Zona peligrosa**
   - Card con borde rojo
   - Ícono de advertencia
   - Descripción clara de la acción
   - Botón de eliminación

***REMOVED******REMOVED******REMOVED*** Alertas:
- Confirmación antes de acciones destructivas
- Mensajes claros y descriptivos
- Feedback de éxito/error

---

***REMOVED******REMOVED*** 🔄 Integración

***REMOVED******REMOVED******REMOVED*** En ProfileScreen:
```tsx
const settingsItems = [
  // ... otros items
  { 
    icon: Lock, 
    label: "Seguridad", 
    onPress: () => router.push("/(app)/security"),
  },
  // ...
];
```

***REMOVED******REMOVED******REMOVED*** Navegación:
- Accesible desde el perfil del usuario
- Ruta: `/(app)/security`
- Compatible con navegación de Expo Router

---

***REMOVED******REMOVED*** ✅ Validaciones de Seguridad

***REMOVED******REMOVED******REMOVED*** Cambio de Contraseña:
- ✅ Solo usuarios LOCAL pueden cambiar contraseña
- ✅ Verifica contraseña actual antes de actualizar
- ✅ Nueva contraseña encriptada con SHA-256
- ✅ Actualiza en ambos sistemas (Auth + BD)

***REMOVED******REMOVED******REMOVED*** Sesiones:
- ✅ Requiere confirmación explícita
- ✅ Invalida todas las sesiones en Supabase
- ✅ Cierra sesión del dispositivo actual

***REMOVED******REMOVED******REMOVED*** Eliminación de Cuenta:
- ✅ Doble confirmación requerida
- ✅ Verifica que el usuario sea propietario
- ✅ Soft-delete para preservar datos
- ✅ Mensaje sobre proceso de recuperación

---

***REMOVED******REMOVED*** 📝 Referencias Utilizadas

- `app/auth/reset-password.tsx` - Estructura de cambio de contraseña
- `IMPLEMENTACION_AUTH.md` - Lógica de autenticación y validaciones
- `useAuthStore` - Gestión de estado de usuario
- `PLAYER_PROFILE_MODULE.md` - Estructura de perfil
- `UsersRepositoryImpl` - Operaciones de BD

---

***REMOVED******REMOVED*** 🚀 Pruebas Recomendadas

***REMOVED******REMOVED******REMOVED*** Cambio de Contraseña:
1. ✅ Usuario LOCAL puede cambiar contraseña
2. ✅ Usuario OAuth recibe mensaje informativo
3. ✅ Valida contraseña actual incorrecta
4. ✅ Valida contraseñas que no coinciden
5. ✅ Valida contraseña menor a 6 caracteres
6. ✅ Actualiza correctamente en BD

***REMOVED******REMOVED******REMOVED*** Sesiones:
1. ✅ Muestra cantidad de sesiones
2. ✅ Cierra todas las sesiones al confirmar
3. ✅ Redirige al login después de cerrar

***REMOVED******REMOVED******REMOVED*** Eliminación:
1. ✅ Requiere doble confirmación
2. ✅ Establece `active = 'NO'` en BD
3. ✅ Cierra sesión automáticamente
4. ✅ Usuario no puede iniciar sesión después

---

***REMOVED******REMOVED*** 🔮 Mejoras Futuras

1. **Sesiones Activas Detalladas:**
   - Implementar sistema de tokens de refresh para trackear sesiones
   - Mostrar dispositivo, ubicación, última actividad
   - Permitir cerrar sesiones individuales

2. **Autenticación de Dos Factores (2FA):**
   - Agregar opción de habilitar 2FA
   - Soportar apps de autenticación (Google Authenticator, etc.)

3. **Historial de Seguridad:**
   - Log de cambios de contraseña
   - Log de inicios de sesión
   - Alertas de actividad sospechosa

4. **Eliminación Permanente:**
   - Opción de hard-delete tras cierto período
   - Exportación de datos antes de eliminar
   - Proceso automatizado de limpieza

---

***REMOVED******REMOVED*** ✨ Estado Final

✅ **Pantalla de seguridad completamente funcional**
✅ **Integrada con ProfileScreen**
✅ **Validaciones de seguridad implementadas**
✅ **Hooks reutilizables creados**
✅ **Servicios de auth actualizados**
✅ **UI/UX clara y consistente**
✅ **Documentación completa**
