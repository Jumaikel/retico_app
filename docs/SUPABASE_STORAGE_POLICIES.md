***REMOVED*** Políticas de Storage para Supabase

***REMOVED******REMOVED*** Problema

Error: `new row violates row-level security policy` al subir avatares

***REMOVED******REMOVED*** Solución

Debes configurar las políticas RLS en tu dashboard de Supabase para el bucket `avatars`.

***REMOVED******REMOVED******REMOVED*** Paso 1: Ir a Storage en Supabase Dashboard

1. Abre tu proyecto en https://supabase.com/dashboard
2. Ve a **Storage** en el menú lateral
3. Selecciona el bucket `avatars` (o créalo si no existe)

***REMOVED******REMOVED******REMOVED*** Paso 2: Crear el Bucket (si no existe)

```
Nombre: avatars
Public: true (para que las URLs públicas funcionen)
```

***REMOVED******REMOVED******REMOVED*** Paso 3: Configurar Políticas RLS

Ve a la pestaña **Policies** del bucket `avatars` y crea las siguientes políticas:

***REMOVED******REMOVED******REMOVED******REMOVED*** Política 1: Permitir INSERT (Subir Avatar Propio)

```sql
-- Nombre: Users can upload their own avatar
-- Operation: INSERT
-- Policy:
CREATE POLICY "Users can upload their own avatar"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
```

***REMOVED******REMOVED******REMOVED******REMOVED*** Política 2: Permitir UPDATE (Actualizar Avatar Propio)

```sql
-- Nombre: Users can update their own avatar
-- Operation: UPDATE
-- Policy:
CREATE POLICY "Users can update their own avatar"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
```

***REMOVED******REMOVED******REMOVED******REMOVED*** Política 3: Permitir SELECT (Ver Avatares Públicos)

```sql
-- Nombre: Anyone can view avatars
-- Operation: SELECT
-- Policy:
CREATE POLICY "Anyone can view avatars"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'avatars');
```

***REMOVED******REMOVED******REMOVED******REMOVED*** Política 4: Permitir DELETE (Eliminar Avatar Propio)

```sql
-- Nombre: Users can delete their own avatar
-- Operation: DELETE
-- Policy:
CREATE POLICY "Users can delete their own avatar"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
```

***REMOVED******REMOVED******REMOVED*** Paso 4: Verificar la Estructura del Path

El código actual usa esta estructura:

```
avatars/{authUid}/avatar.jpg
```

Esto es CORRECTO porque:

- `authUid` es el UUID del usuario en `auth.users`
- La política verifica que `(storage.foldername(name))[1]` (primera carpeta) coincida con `auth.uid()`

***REMOVED******REMOVED******REMOVED*** Paso 5: Verificación Rápida con SQL Editor

Ejecuta esto en el SQL Editor para verificar las políticas:

```sql
-- Ver todas las políticas del bucket avatars
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'objects'
AND policyname LIKE '%avatar%';
```

***REMOVED******REMOVED******REMOVED*** Alternativa: Políticas Más Simples (Solo para Development)

Si estás en desarrollo y quieres permitir TODO temporalmente:

```sql
-- ⚠️ NO USAR EN PRODUCCIÓN
CREATE POLICY "Allow all for authenticated users"
ON storage.objects
FOR ALL
TO authenticated
USING (bucket_id = 'avatars')
WITH CHECK (bucket_id = 'avatars');
```

***REMOVED******REMOVED******REMOVED*** Troubleshooting

Si sigue sin funcionar:

1. **Verifica que el usuario esté autenticado:**

   ```typescript
   const {
     data: { session },
   } = await supabase.auth.getSession();
   console.log("Session:", session);
   ```

2. **Verifica el authUid:**

   ```typescript
   console.log("Auth UID:", user.authUid);
   console.log("Path:", `avatars/${user.authUid}/avatar.jpg`);
   ```

3. **Verifica en el dashboard:**
   - Storage > avatars > Files
   - Debería ver la estructura de carpetas por usuario

4. **Logs de Supabase:**
   - Dashboard > Logs > Edge Functions
   - Busca errores relacionados con storage

***REMOVED******REMOVED*** Resultado Esperado

Después de configurar las políticas correctamente:

- ✅ Usuarios pueden subir su propio avatar
- ✅ Usuarios pueden actualizar su propio avatar
- ✅ Usuarios pueden eliminar su propio avatar
- ✅ Todos pueden ver avatares (público)
- ❌ Usuarios NO pueden modificar avatares de otros
