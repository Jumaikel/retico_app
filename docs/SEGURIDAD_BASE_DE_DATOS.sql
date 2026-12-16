-- =====================================
-- Protección de datos sensibles en Supabase
-- =====================================
-- ⚠️ ESTE SCRIPT NO SE HA APLICADO. Revísalo y pruébalo antes en un proyecto de staging.
--
-- La clave anon viaja dentro de la app: cualquiera puede extraerla y llamar a la
-- API sin pasar por las pantallas. Las reglas de negocio deben cumplirse aquí.
--
-- Orden recomendado:
--   1. Desplegar las Edge Functions paypal-create-subscription y paypal-sync-subscription
--   2. Publicar la versión de la app que ya no usa usuarios.usr_clave
--   3. Ejecutar la PARTE 1 y corregir las tablas sin RLS o con políticas abiertas
--   4. Ejecutar la PARTE 2
--   5. Cuando nadie use la versión anterior de la app, ejecutar la PARTE 3

-- =====================================
-- PARTE 1 — Diagnóstico (solo lectura)
-- =====================================

-- Tablas públicas: las que tengan rls_activo = false están abiertas con la clave anon
SELECT c.relname AS tabla,
       c.relrowsecurity AS rls_activo,
       count(p.policyname) AS politicas
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
LEFT JOIN pg_policies p ON p.schemaname = n.nspname AND p.tablename = c.relname
WHERE n.nspname = 'public' AND c.relkind = 'r'
GROUP BY c.relname, c.relrowsecurity
ORDER BY c.relrowsecurity, c.relname;

-- Políticas que permiten todo sin condiciones
SELECT schemaname, tablename, policyname, roles, cmd
FROM pg_policies
WHERE schemaname IN ('public', 'storage')
  AND (qual = 'true' OR with_check = 'true')
ORDER BY schemaname, tablename;

-- =====================================
-- PARTE 2 — Reglas que el cliente no puede saltarse
-- =====================================
-- Solo afectan a los roles anon y authenticated. Las Edge Functions
-- (service_role) y el SQL Editor siguen trabajando sin restricciones.

BEGIN;

-- Usuarios: cada quien crea y edita solo su perfil, sin volverse administrador
-- del sistema ni reactivar una cuenta desactivada
CREATE OR REPLACE FUNCTION public.proteger_usuarios()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  correo text := lower(auth.jwt() ->> 'email');
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NULL
     OR NEW.usr_auth_uid::text IS DISTINCT FROM auth.uid()::text
     OR lower(NEW.usr_email) IS DISTINCT FROM correo THEN
    RAISE EXCEPTION 'Solo puedes modificar tu propio perfil';
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.usr_rol NOT IN (1, 2) THEN
      RAISE EXCEPTION 'Rol no permitido';
    END IF;
    RETURN NEW;
  END IF;

  IF lower(OLD.usr_email) IS DISTINCT FROM correo THEN
    RAISE EXCEPTION 'Solo puedes modificar tu propio perfil';
  END IF;

  IF NEW.usr_rol IS DISTINCT FROM OLD.usr_rol AND NEW.usr_rol NOT IN (1, 2) THEN
    RAISE EXCEPTION 'Rol no permitido';
  END IF;

  IF OLD.usr_activo = 'NO' AND NEW.usr_activo IS DISTINCT FROM 'NO' THEN
    RAISE EXCEPTION 'La cuenta está desactivada';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS proteger_usuarios ON public.usuarios;
CREATE TRIGGER proteger_usuarios
BEFORE INSERT OR UPDATE ON public.usuarios
FOR EACH ROW EXECUTE FUNCTION public.proteger_usuarios();

-- Suscripciones: desde la app solo se activan planes gratuitos y solo se
-- cancelan los de pago; el resto lo hacen las Edge Functions de PayPal
CREATE OR REPLACE FUNCTION public.proteger_suscripciones()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  es_gratuito boolean;
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.usuarios u
    WHERE u.usr_id = NEW.scp_usuario
      AND u.usr_auth_uid::text = auth.uid()::text
  ) THEN
    RAISE EXCEPTION 'Solo puedes modificar tus suscripciones';
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.scp_usuario IS DISTINCT FROM OLD.scp_usuario
       OR NEW.scp_plan IS DISTINCT FROM OLD.scp_plan THEN
      RAISE EXCEPTION 'No se puede cambiar el plan de una suscripción';
    END IF;
    IF NEW.scp_estado = 'CANCELADA' THEN
      RETURN NEW;
    END IF;
  END IF;

  SELECT p.pln_precio = 0 INTO es_gratuito
  FROM public.planes p
  WHERE p.pln_id = NEW.scp_plan;

  IF es_gratuito IS NOT TRUE THEN
    RAISE EXCEPTION 'Este plan requiere pago';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS proteger_suscripciones ON public.suscripciones;
CREATE TRIGGER proteger_suscripciones
BEFORE INSERT OR UPDATE ON public.suscripciones
FOR EACH ROW EXECUTE FUNCTION public.proteger_suscripciones();

-- Pagos, planes y límites: la app solo los lee
REVOKE INSERT, UPDATE, DELETE ON
  public.pagos, public.planes, public.plan_limites
FROM anon, authenticated;

-- El historial de suscripciones y los perfiles no se borran desde la app
REVOKE DELETE ON public.suscripciones, public.usuarios FROM anon, authenticated;

COMMIT;

-- =====================================
-- PARTE 3 — Borrar los hashes antiguos de contraseñas
-- =====================================
-- ⚠️ No se puede deshacer. La versión anterior de la app deja de iniciar sesión
-- con correo. Las contraseñas siguen funcionando: las guarda Supabase Auth.

-- UPDATE public.usuarios SET usr_clave = NULL;
