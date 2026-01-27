***REMOVED*** Guía de Testing: Google Sign-In

***REMOVED******REMOVED*** Pre-requisitos

***REMOVED******REMOVED******REMOVED*** 1. Configuración de Supabase ✅
- [ ] Google provider habilitado en Supabase
- [ ] Client ID configurado
- [ ] Client Secret configurado
- [ ] Redirect URL agregada

***REMOVED******REMOVED******REMOVED*** 2. Configuración de Google Cloud ✅
- [ ] Proyecto de Google Cloud creado
- [ ] OAuth 2.0 Client ID configurado
- [ ] Redirect URIs configurados

***REMOVED******REMOVED******REMOVED*** 3. Base de Datos ✅
```sql
-- Ejecutar en Supabase SQL Editor
SELECT * FROM oauth_proveedores WHERE oap_nombre = 'GOOGLE';
-- Si no existe:
INSERT INTO oauth_proveedores (oap_nombre) VALUES ('GOOGLE');
```

***REMOVED******REMOVED******REMOVED*** 4. App Build ✅
```bash
npx expo start
***REMOVED*** Escanear QR con Expo Go
```

---

***REMOVED******REMOVED*** Test 1: Usuario Nuevo (Primera Vez)

***REMOVED******REMOVED******REMOVED*** Objetivo
Verificar que un usuario nuevo puede registrarse con Google y que se crean los registros correctos en la BD.

***REMOVED******REMOVED******REMOVED*** Pasos
1. **Abrir la app** en Expo Go
2. **Ir a pantalla de Login**
3. **Click en "Continuar con Google"**
4. **Seleccionar cuenta de Google** (usar una cuenta nueva que nunca ha usado la app)
5. **Autorizar permisos** en Google
6. **Esperar redirección**

***REMOVED******REMOVED******REMOVED*** Resultados Esperados
✅ Loading spinner durante el proceso
✅ Sin errores en pantalla
✅ Redirección a `/(app)/(player-tabs)/home` (rol default: jugador)
✅ Usuario logueado correctamente

***REMOVED******REMOVED******REMOVED*** Verificación en Base de Datos

**Verificar en `usuarios`:**
```sql
SELECT * FROM usuarios 
WHERE usr_email = 'tu-email-de-google@gmail.com';
```

Verificar:
- [x] `usr_auth_provider` = 'GOOGLE'
- [x] `usr_email_verificado` = 'SI'
- [x] `usr_activo` = 'SI'
- [x] `usr_rol` = 1
- [x] `usr_nombre` extraído de Google
- [x] `usr_foto_perfil` URL de Google

**Verificar en `oauth_cuentas`:**
```sql
SELECT oac.*, op.oap_nombre 
FROM oauth_cuentas oac
JOIN oauth_proveedores op ON oac.oac_oauth_proveedor = op.oap_id
WHERE oac.oac_email = 'tu-email-de-google@gmail.com';
```

Verificar:
- [x] `oac_id_externo` = Google UID (empieza con número largo)
- [x] `oac_usuario` = usr_id del usuario creado
- [x] `oac_oauth_proveedor` = ID del proveedor GOOGLE
- [x] `oac_nombre` extraído de Google
- [x] `oac_fecha_vinculacion` = timestamp actual

---

***REMOVED******REMOVED*** Test 2: Usuario LOCAL → Google

***REMOVED******REMOVED******REMOVED*** Objetivo
Verificar que un usuario registrado con email/password puede migrar a Google.

***REMOVED******REMOVED******REMOVED*** Pasos de Preparación
1. **Crear usuario LOCAL:**
   - Ir a "Registrarse"
   - Ingresar datos manualmente
   - Email: usa el mismo que tu cuenta de Google
   - Crear cuenta
2. **Logout**

***REMOVED******REMOVED******REMOVED*** Pasos de Testing
1. **Ir a pantalla de Login**
2. **Click en "Continuar con Google"**
3. **Seleccionar la misma cuenta de Google** (con el mismo email)
4. **Autorizar permisos**
5. **Esperar redirección**

***REMOVED******REMOVED******REMOVED*** Resultados Esperados
✅ Sin errores
✅ Usuario mantiene su `usr_id` original
✅ Redirección correcta según rol
✅ Datos existentes preservados

***REMOVED******REMOVED******REMOVED*** Verificación en Base de Datos

**Verificar actualización en `usuarios`:**
```sql
SELECT * FROM usuarios 
WHERE usr_email = 'tu-email@gmail.com';
```

Verificar:
- [x] Mismo `usr_id` que antes
- [x] `usr_auth_provider` cambiado a 'GOOGLE'
- [x] `usr_auth_uid` actualizado con Google UID
- [x] `usr_nombre` preservado (o actualizado con Google)
- [x] Otros datos preservados (teléfono, etc.)

**Verificar creación en `oauth_cuentas`:**
```sql
SELECT * FROM oauth_cuentas 
WHERE oac_email = 'tu-email@gmail.com';
```

Verificar:
- [x] Nueva cuenta OAuth creada
- [x] `oac_usuario` vinculado al `usr_id` existente
- [x] Datos de Google guardados

---

***REMOVED******REMOVED*** Test 3: Login Recurrente

***REMOVED******REMOVED******REMOVED*** Objetivo
Verificar que un usuario ya registrado con Google puede hacer login rápidamente.

***REMOVED******REMOVED******REMOVED*** Pasos
1. **Asegurar logout** (si estás logueado)
2. **Ir a pantalla de Login**
3. **Click en "Continuar con Google"**
4. **Seleccionar cuenta de Google** (ya usada antes)
5. **Esperar redirección** (debería ser rápida)

***REMOVED******REMOVED******REMOVED*** Resultados Esperados
✅ Login rápido (sin re-autorización si la sesión de Google está activa)
✅ Sin errores
✅ Redirección correcta
✅ Datos actualizados si cambiaron en Google

***REMOVED******REMOVED******REMOVED*** Verificación en Base de Datos

**Verificar que no se duplicaron registros:**
```sql
SELECT COUNT(*) as total FROM usuarios 
WHERE usr_email = 'tu-email@gmail.com';
-- Debe ser: 1

SELECT COUNT(*) as total FROM oauth_cuentas 
WHERE oac_email = 'tu-email@gmail.com';
-- Debe ser: 1
```

**Verificar actualización de datos (opcional):**
1. Cambiar foto de perfil en Google
2. Hacer login nuevamente
3. Verificar que `usr_foto_perfil` se actualizó

---

***REMOVED******REMOVED*** Test 4: Múltiples Cuentas Google

***REMOVED******REMOVED******REMOVED*** Objetivo
Verificar que se pueden usar diferentes cuentas de Google en la misma app.

***REMOVED******REMOVED******REMOVED*** Pasos
1. **Login con Google Account A**
2. **Verificar login exitoso**
3. **Logout**
4. **Login con Google Account B** (diferente email)
5. **Verificar login exitoso**
6. **Logout**
7. **Login nuevamente con Account A**

***REMOVED******REMOVED******REMOVED*** Resultados Esperados
✅ Ambas cuentas funcionan independientemente
✅ Sin mezcla de datos entre cuentas
✅ Cada cuenta tiene sus propios registros en BD

***REMOVED******REMOVED******REMOVED*** Verificación en Base de Datos

```sql
-- Verificar que existen 2 usuarios diferentes
SELECT usr_id, usr_email, usr_nombre 
FROM usuarios 
WHERE usr_auth_provider = 'GOOGLE'
ORDER BY usr_id DESC 
LIMIT 2;

-- Verificar que existen 2 cuentas OAuth diferentes
SELECT oac_id, oac_email, oac_usuario 
FROM oauth_cuentas 
ORDER BY oac_id DESC 
LIMIT 2;
```

---

***REMOVED******REMOVED*** Test 5: Errores y Edge Cases

***REMOVED******REMOVED******REMOVED*** Test 5.1: Cancelar OAuth
1. Click en "Continuar con Google"
2. **Cancelar** en la pantalla de Google
3. Verificar: Mensaje de error apropiado, app no crashea

***REMOVED******REMOVED******REMOVED*** Test 5.2: Sin Conexión
1. Desactivar WiFi/datos
2. Click en "Continuar con Google"
3. Verificar: Mensaje de error de red

***REMOVED******REMOVED******REMOVED*** Test 5.3: Proveedor No Configurado
```sql
-- Temporalmente eliminar proveedor
DELETE FROM oauth_proveedores WHERE oap_nombre = 'GOOGLE';
```
4. Click en "Continuar con Google"
5. Verificar: Error PROVIDER_NOT_FOUND
6. **Restaurar proveedor:**
```sql
INSERT INTO oauth_proveedores (oap_nombre) VALUES ('GOOGLE');
```

---

***REMOVED******REMOVED*** Checklist de Validación Completa

***REMOVED******REMOVED******REMOVED*** Funcionalidad ✅
- [ ] Usuario nuevo puede registrarse con Google
- [ ] Usuario LOCAL puede migrar a Google
- [ ] Login recurrente funciona rápidamente
- [ ] Múltiples cuentas Google funcionan
- [ ] Cancelar OAuth no crashea la app
- [ ] Errores de red manejados correctamente

***REMOVED******REMOVED******REMOVED*** Base de Datos ✅
- [ ] No se duplican usuarios
- [ ] No se duplican oauth_cuentas
- [ ] Vinculación usuario ↔ oauth_cuenta correcta
- [ ] `usr_auth_provider` correcto
- [ ] `usr_email_verificado` = 'SI'
- [ ] Datos de Google extraídos correctamente

***REMOVED******REMOVED******REMOVED*** UI/UX ✅
- [ ] Loading spinner durante proceso
- [ ] Mensajes de error claros
- [ ] Redirección según rol correcta
- [ ] Sin flash de pantallas incorrectas
- [ ] Botón deshabilitado durante loading

***REMOVED******REMOVED******REMOVED*** Seguridad ✅
- [ ] Tokens no almacenados en BD local
- [ ] Email verificado automáticamente
- [ ] Sesión gestionada por Supabase
- [ ] No se exponen datos sensibles en logs

---

***REMOVED******REMOVED*** Debugging

***REMOVED******REMOVED******REMOVED*** Ver Logs en Consola

```typescript
// En LoginScreen.tsx - handleGoogleSignIn
console.log("Google Sign-In Result:", result);
console.log("User:", result.user);
console.log("AuthUser:", result.authUser);
```

***REMOVED******REMOVED******REMOVED*** Consultas Útiles de BD

```sql
-- Ver últimos usuarios registrados
SELECT * FROM usuarios 
ORDER BY usr_fecha_registro DESC 
LIMIT 5;

-- Ver últimas cuentas OAuth vinculadas
SELECT 
  oac.*,
  u.usr_nombre,
  u.usr_email,
  op.oap_nombre as proveedor
FROM oauth_cuentas oac
JOIN usuarios u ON oac.oac_usuario = u.usr_id
JOIN oauth_proveedores op ON oac.oac_oauth_proveedor = op.oap_id
ORDER BY oac.oac_fecha_vinculacion DESC
LIMIT 5;

-- Ver distribución de proveedores
SELECT 
  usr_auth_provider,
  COUNT(*) as total,
  COUNT(CASE WHEN usr_activo = 'SI' THEN 1 END) as activos
FROM usuarios
GROUP BY usr_auth_provider;
```

***REMOVED******REMOVED******REMOVED*** Limpiar Datos de Testing

```sql
-- ⚠️ CUIDADO: Solo en desarrollo
-- Eliminar cuenta OAuth de testing
DELETE FROM oauth_cuentas 
WHERE oac_email = 'tu-email-testing@gmail.com';

-- Eliminar usuario de testing
DELETE FROM usuarios 
WHERE usr_email = 'tu-email-testing@gmail.com';
```

---

***REMOVED******REMOVED*** Reportar Issues

Si encuentras problemas:

1. **Capturar screenshot** del error
2. **Copiar logs** de la consola
3. **Anotar pasos** para reproducir
4. **Verificar BD** con las queries de arriba
5. **Revisar configuración** de Supabase y Google Cloud

***REMOVED******REMOVED******REMOVED*** Información a Incluir
- ✅ Versión de Expo
- ✅ OS del dispositivo
- ✅ Cuenta de Google usada (sin exponer datos sensibles)
- ✅ Logs de consola
- ✅ Estado de BD antes/después
- ✅ Screenshot del error

---

**Última Actualización:** 26 de enero de 2026
**Estado:** Listo para Testing
