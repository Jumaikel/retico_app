/**
 * Profanity Filter
 * Filtro local de lenguaje inapropiado sin APIs externas
 */

// Lista de palabras prohibidas (español + variantes comunes)
// Esta lista es básica y se puede expandir
const FORBIDDEN_WORDS = [
  // Insultos comunes
  "idiota",
  "imbecil",
  "imbécil",
  "estupido",
  "estúpido",
  "pendejo",
  "pendeja",
  "cabron",
  "cabrón",
  "cabrona",
  "mierda",
  "puta",
  "puto",
  "zorra",
  "zorro",
  "marica",
  "maricon",
  "maricón",
  "joto",
  "jota",
  "culero",
  "culera",
  "verga",
  "chingar",
  "chingada",
  "chingado",
  "pinche",
  "mamada",
  "mamadas",
  "cagar",
  "cagada",
  "coño",
  "carajo",
  "hijueputa",
  "malparido",
  "malparida",
  "gonorrea",
  "hp",
  "hdp",
  "ctm",
  "csm",
  "ptm",
  // Términos ofensivos/discriminatorios
  "negro", // en contexto ofensivo - se evalúa con contexto
  "negra",
  "maldito",
  "maldita",
  "desgraciado",
  "desgraciada",
  "basura",
  "asqueroso",
  "asquerosa",
  "asco",
  // Amenazas
  "matar",
  "morir",
  "muerte",
  "golpear",
  // Variantes con números/símbolos comunes
  "1diota",
  "put0",
  "put4",
  "m1erda",
  "p3ndejo",
];

// Palabras que requieren contexto (no bloquear automáticamente)
const CONTEXT_WORDS = ["negro", "negra", "matar", "muerte"];

/**
 * Normaliza texto para comparación
 * - Convierte a minúsculas
 * - Remueve acentos
 * - Remueve caracteres especiales repetidos
 */
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remover acentos
    .replace(/[0-9]/g, (match) => {
      // Reemplazar números comunes por letras
      const numToLetter: Record<string, string> = {
        "0": "o",
        "1": "i",
        "3": "e",
        "4": "a",
        "5": "s",
        "7": "t",
        "8": "b",
      };
      return numToLetter[match] || match;
    })
    .replace(/[@]/g, "a")
    .replace(/[$]/g, "s")
    .replace(/[!]/g, "i");
}

/**
 * Verifica si una palabra está en la lista de prohibidas
 */
function isWordForbidden(word: string, normalizedWord: string): boolean {
  // Verificar palabra exacta
  if (FORBIDDEN_WORDS.includes(normalizedWord)) {
    // Si es palabra de contexto, necesita análisis adicional
    if (CONTEXT_WORDS.includes(normalizedWord)) {
      return false; // Por ahora, no bloquear palabras de contexto
    }
    return true;
  }

  // Verificar si contiene variantes con caracteres especiales
  const wordWithoutSpecial = normalizedWord.replace(/[^a-z]/g, "");
  if (
    FORBIDDEN_WORDS.includes(wordWithoutSpecial) &&
    !CONTEXT_WORDS.includes(wordWithoutSpecial)
  ) {
    return true;
  }

  return false;
}

/**
 * Resultado del análisis de profanidad
 */
export interface ProfanityCheckResult {
  /** Si el mensaje contiene lenguaje prohibido */
  hasProfanity: boolean;
  /** Palabras encontradas (para debug, no mostrar al usuario) */
  foundWords: string[];
  /** Mensaje limpio (con asteriscos si se usa reemplazo) */
  cleanMessage: string;
}

/**
 * Analiza un mensaje en busca de lenguaje prohibido
 */
export function checkProfanity(text: string): ProfanityCheckResult {
  if (!text || text.trim().length === 0) {
    return {
      hasProfanity: false,
      foundWords: [],
      cleanMessage: text,
    };
  }

  const normalizedText = normalizeText(text);
  const words = normalizedText.split(/\s+/);
  const foundWords: string[] = [];

  for (const word of words) {
    const cleanWord = word.replace(/[^a-z]/g, "");
    if (cleanWord.length < 2) continue;

    if (isWordForbidden(word, cleanWord)) {
      foundWords.push(word);
    }
  }

  // También verificar frases completas (sin espacios)
  const textWithoutSpaces = normalizedText.replace(/\s+/g, "");
  for (const forbidden of FORBIDDEN_WORDS) {
    if (!CONTEXT_WORDS.includes(forbidden)) {
      if (
        textWithoutSpaces.includes(forbidden) &&
        !foundWords.includes(forbidden)
      ) {
        // Verificar que no sea parte de una palabra legítima
        const regex = new RegExp(`\\b${forbidden}\\b|${forbidden}`, "i");
        if (regex.test(normalizedText)) {
          foundWords.push(forbidden);
        }
      }
    }
  }

  return {
    hasProfanity: foundWords.length > 0,
    foundWords,
    cleanMessage: text, // Por defecto retornamos el texto original
  };
}

/**
 * Reemplaza palabras prohibidas con asteriscos
 * (Opcional - por defecto bloqueamos en lugar de reemplazar)
 */
export function censorMessage(text: string): string {
  if (!text) return text;

  let result = text;
  const normalizedText = normalizeText(text);

  for (const forbidden of FORBIDDEN_WORDS) {
    if (CONTEXT_WORDS.includes(forbidden)) continue;

    // Crear regex que capture la palabra con variaciones de mayúsculas
    const regex = new RegExp(`\\b${forbidden}\\b`, "gi");
    if (regex.test(normalizedText)) {
      // Reemplazar en el texto original
      const censor = "*".repeat(forbidden.length);
      result = result.replace(new RegExp(forbidden, "gi"), censor);
    }
  }

  return result;
}

/**
 * Mensaje de error para mostrar al usuario cuando se bloquea un mensaje
 */
export const PROFANITY_ERROR_MESSAGE =
  "Tu mensaje contiene lenguaje no permitido. Por favor, modifícalo e intenta de nuevo.";
