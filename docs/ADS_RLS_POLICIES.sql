-- =====================================
-- Políticas RLS para el sistema de anuncios
-- =====================================

-- Permitir a usuarios leer sus propios datos de la tabla usuarios
CREATE POLICY "Users can read own user data"
ON usuarios
FOR SELECT
USING (auth.uid() = usr_auth_uid);

-- Permitir a usuarios leer sus propias suscripciones
CREATE POLICY "Users can read own subscriptions"
ON suscripciones
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM usuarios
    WHERE usuarios.usr_id = suscripciones.scp_usuario
    AND usuarios.usr_auth_uid = auth.uid()
  )
);

-- Permitir a usuarios leer plan_limites de sus planes suscritos
CREATE POLICY "Users can read plan limits for their subscriptions"
ON plan_limites
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM suscripciones s
    JOIN usuarios u ON u.usr_id = s.scp_usuario
    WHERE s.scp_plan = plan_limites.pll_plan
    AND u.usr_auth_uid = auth.uid()
  )
);

-- Permitir lectura pública de tipos_usuario (para obtener rol)
CREATE POLICY "Anyone can read user types"
ON tipos_usuario
FOR SELECT
USING (true);

-- =====================================
-- NOTA IMPORTANTE
-- =====================================
-- Si estas políticas ya existen o interfieren con otras,
-- ajustar según la configuración RLS existente del proyecto.
-- El sistema de ads manejará errores de permisos devolviendo canShowAds=false.
