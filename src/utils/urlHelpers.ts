/**
 * URL Helper Functions
 * Utilidades para parsear y manejar URLs y tokens
 */

/**
 * Extrae los parámetros del hash de una URL
 * Útil para manejar tokens de autenticación en deep links
 *
 * @param url - URL completa con hash (ej: retico://auth/reset-password***REMOVED***access_token=xxx)
 * @returns Objeto con los parámetros encontrados
 */
export function parseHashParams(url: string): Record<string, string> {
  const hash = url.split("***REMOVED***")[1] ?? "";
  const params = new URLSearchParams(hash);

  const result: Record<string, string> = {};
  params.forEach((value, key) => {
    result[key] = value;
  });

  return result;
}

/**
 * Verifica si una URL es un link de recuperación de contraseña
 *
 * @param url - URL a verificar
 * @returns true si es un link de recuperación
 */
export function isPasswordRecoveryUrl(url: string): boolean {
  const params = parseHashParams(url);
  return params.type === "recovery" && !!params.access_token;
}

/**
 * Extrae los tokens de autenticación de una URL
 *
 * @param url - URL con tokens en el hash
 * @returns Objeto con access_token y refresh_token, o null si no se encuentran
 */
export function extractAuthTokens(url: string): {
  access_token: string;
  refresh_token: string;
} | null {
  const params = parseHashParams(url);

  if (!params.access_token || !params.refresh_token) {
    return null;
  }

  return {
    access_token: params.access_token,
    refresh_token: params.refresh_token,
  };
}
