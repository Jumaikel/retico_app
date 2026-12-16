# Implementación de Autenticación

## ✅ Cambios Realizados

### 1. Contraseñas

- Supabase Auth es el único que guarda y verifica contraseñas
- La app no lee ni escribe `usuarios.usr_clave`

### 2. Actualización de Entidades y Tipos

- Actualizado `User` entity para usar el enum `AuthProvider`
- Importado y tipado correcto de `AuthProvider` en datasource

### 3. Actualización de Repositorios

- Agregado método `update` a `UsersRepository`
- Implementado `update` en `UsersRepositoryImpl`
- Actualizado `UsersDatasource` con mapeo correcto de `authProvider`

### 4. Servicio de Autenticación Creado

Archivo: `src/features/auth/services/auth.service.ts`

#### Funciones Implementadas:

##### `registerUser()`

- ✅ Solo permite registro para usuarios LOCAL
- ✅ Valida que el email no esté en uso
- ✅ Valida contraseña mínima de 6 caracteres
- ✅ Crea usuario en Supabase Auth; el perfil en `usuarios` se crea en el primer inicio de sesión

##### `loginUser()`

- ✅ Valida que el usuario sea LOCAL antes de permitir login
- ✅ Si el usuario NO es LOCAL, retorna error con código `INVALID_AUTH_PROVIDER`
- ✅ Verifica la contraseña en Supabase Auth antes de consultar el perfil
- ✅ Valida que la cuenta esté activa
- ✅ Inicia sesión en Supabase Auth

##### `loginWithGoogle()`

- ✅ Maneja OAuth con Google
- ✅ Crea o actualiza usuario con authProvider GOOGLE
- ✅ No requiere contraseña

##### Otras funciones:

- `logout()`: Cierra sesión
- `getCurrentUser()`: Obtiene usuario actual
- `hasActiveSession()`: Verifica sesión activa

### 5. Manejo de Errores

Clase `AuthError` con códigos específicos:

- `EMAIL_ALREADY_EXISTS`
- `INVALID_PASSWORD`
- `INVALID_AUTH_PROVIDER` ⚠️ **Importante**
- `INVALID_CREDENTIALS`
- `ACCOUNT_DISABLED`
- `NO_PASSWORD_SET`
- Y más...

### 6. Documentación

- Creado archivo de ejemplos de uso
- Actualizado README del módulo auth
- Documentación completa de todas las funciones

---

## 🎯 Cumplimiento de Requisitos

### ✅ Encriptación de Contraseña

- Contraseñas gestionadas por Supabase Auth
- No se almacenan contraseñas en texto plano

### ✅ Registro Solo LOCAL

- El registro está limitado a authProvider LOCAL
- Usuarios de otros proveedores se crean automáticamente en primer login

### ✅ Validación en Login

- Al intentar login con email/password, valida authProvider
- Si NO es LOCAL, retorna error específico con mensaje:
  ```
  "Esta cuenta utiliza GOOGLE. Por favor, inicia sesión con el botón de GOOGLE."
  ```

---

## 📖 Cómo Usar

### Ejemplo de Registro

```typescript
import { registerUser } from "@/features/auth/services";

await registerUser({
  firstName: "Juan",
  email: "juan@example.com",
  password: "password123",
  roleId: 1,
});
```

### Ejemplo de Login con Validación de Provider

```typescript
import { loginUser, AuthError } from "@/features/auth/services";

try {
  const result = await loginUser({
    email: "usuario@example.com",
    password: "password123",
  });
  // Login exitoso
} catch (error) {
  if (error instanceof AuthError) {
    if (error.code === "INVALID_AUTH_PROVIDER") {
      // Mostrar botón del proveedor correcto
      alert(error.message);
      // "Esta cuenta utiliza GOOGLE. Por favor, inicia sesión con el botón de GOOGLE."
    }
  }
}
```

---

## 🔒 Seguridad

- ✅ Contraseñas gestionadas únicamente por Supabase Auth
- ✅ No se almacenan contraseñas en texto plano
- ✅ Validación de authProvider antes de permitir login
- ✅ Mensajes de error genéricos para evitar enumeration attacks
- ✅ Validación de cuenta activa
- ✅ Integración con Supabase Auth para gestión de sesiones

---

## 📁 Archivos Modificados/Creados

### Creados:

- `src/features/auth/services/auth.service.ts`
- `src/features/auth/services/index.ts`
- `src/features/auth/examples/auth.usage.example.ts`

### Modificados:

- `src/types/entities/user.entity.ts` - Tipado correcto de authProvider
- `src/types/repositories/users.repository.ts` - Agregado método update
- `src/datasources/repositories/users.repository.impl.ts` - Implementado update
- `src/datasources/supabase/users.datasource.ts` - Mapeo de authProvider
- `src/features/auth/README.md` - Documentación actualizada

---

## ⚠️ Notas Importantes

1. **Registro LOCAL únicamente**: Solo se permite registro manual para usuarios LOCAL
2. **Validación de Provider en Login**: Si un usuario intenta login con email/password pero su cuenta es de Google, se debe mostrar el botón de Google
3. **Contraseñas Encriptadas**: Las contraseñas solo existen para usuarios LOCAL
4. **OAuth**: Los usuarios de OAuth se crean automáticamente en primer login

---

## 🧪 Próximos Pasos

Para implementar en la UI:

1. Actualizar `LoginScreen` para usar las nuevas funciones
2. Manejar el error `INVALID_AUTH_PROVIDER` y mostrar botón correcto
3. Implementar formulario de registro usando `registerUser()`
4. Agregar feedback visual para errores

Ver [ejemplos de uso](../examples/auth.usage.example.ts) para más detalles de implementación.
