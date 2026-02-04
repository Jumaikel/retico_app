/**
 * Helpers de Moderación de Texto
 *
 * Utilidades auxiliares para facilitar la integración del sistema
 * de moderación en diferentes partes de la aplicación.
 */

import { censorText, containsOffensive } from "./textModeration";

// ============================================================================
// DECORATORS Y WRAPPERS
// ============================================================================

/**
 * Censura automáticamente campos específicos de un objeto
 *
 * @example
 * const data = { name: 'John', comment: 'Eres un idiota' };
 * const clean = censorFields(data, ['comment']);
 * // { name: 'John', comment: 'Eres un ******' }
 */
export function censorFields<T extends Record<string, any>>(
  data: T,
  fields: (keyof T)[],
): T {
  const result = { ...data };

  fields.forEach((field) => {
    const value = result[field];
    if (typeof value === "string" && value.trim()) {
      const { censored } = censorText(value);
      result[field] = censored as T[keyof T];
    }
  });

  return result;
}

/**
 * Valida si algún campo contiene lenguaje ofensivo
 *
 * @example
 * const data = { name: 'John', comment: 'Eres un idiota' };
 * const { hasOffensive, fields } = validateFields(data, ['name', 'comment']);
 * // { hasOffensive: true, fields: ['comment'] }
 */
export function validateFields<T extends Record<string, any>>(
  data: T,
  fields: (keyof T)[],
): { hasOffensive: boolean; fields: string[] } {
  const offensiveFields: string[] = [];

  fields.forEach((field) => {
    const value = data[field];
    if (typeof value === "string" && containsOffensive(value)) {
      offensiveFields.push(String(field));
    }
  });

  return {
    hasOffensive: offensiveFields.length > 0,
    fields: offensiveFields,
  };
}

// ============================================================================
// SUPABASE HELPERS
// ============================================================================

/**
 * Wrapper para insert de Supabase que censura automáticamente
 *
 * @example
 * await censoredInsert(
 *   supabase.from('comments'),
 *   { text: 'Comentario con palabrotas', user_id: 1 },
 *   ['text']
 * );
 */
export async function censoredInsert<T extends Record<string, any>>(
  query: any,
  data: T,
  fieldsToModerate: (keyof T)[],
): Promise<any> {
  const cleanData = censorFields(data, fieldsToModerate);
  return query.insert(cleanData);
}

/**
 * Wrapper para update de Supabase que censura automáticamente
 *
 * @example
 * await censoredUpdate(
 *   supabase.from('users').eq('id', userId),
 *   { bio: 'Nueva bio con palabrotas' },
 *   ['bio']
 * );
 */
export async function censoredUpdate<T extends Record<string, any>>(
  query: any,
  data: T,
  fieldsToModerate: (keyof T)[],
): Promise<any> {
  const cleanData = censorFields(data, fieldsToModerate);
  return query.update(cleanData);
}

// ============================================================================
// BATCH PROCESSING
// ============================================================================

/**
 * Censura múltiples textos de manera eficiente
 *
 * @example
 * const texts = ['Texto 1', 'Texto 2 con palabrotas'];
 * const censored = batchCensor(texts);
 */
export function batchCensor(texts: string[]): string[] {
  return texts.map((text) => {
    const { censored } = censorText(text);
    return censored;
  });
}

/**
 * Censura múltiples objetos con campos específicos
 *
 * @example
 * const comments = [
 *   { id: 1, text: 'Comentario 1' },
 *   { id: 2, text: 'Comentario con palabrotas' },
 * ];
 * const clean = batchCensorObjects(comments, ['text']);
 */
export function batchCensorObjects<T extends Record<string, any>>(
  objects: T[],
  fields: (keyof T)[],
): T[] {
  return objects.map((obj) => censorFields(obj, fields));
}

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

/**
 * Valida y censura texto, devolviendo info detallada
 *
 * @example
 * const result = validateAndCensor('Eres un idiota');
 * if (result.hasOffensive) {
 *   console.log(`Se censuraron ${result.matchCount} palabras`);
 *   // Usar result.censored
 * }
 */
export function validateAndCensor(text: string): {
  original: string;
  censored: string;
  hasOffensive: boolean;
  matchCount: number;
  matches: Array<{ word: string; index: number }>;
  severity: "none" | "low" | "medium" | "high";
} {
  const result = censorText(text);

  // Calcular severidad basado en número de matches
  let severity: "none" | "low" | "medium" | "high" = "none";
  if (result.matches.length > 0) {
    if (result.matches.length === 1) severity = "low";
    else if (result.matches.length <= 3) severity = "medium";
    else severity = "high";
  }

  return {
    original: text,
    censored: result.censored,
    hasOffensive: result.matches.length > 0,
    matchCount: result.matches.length,
    matches: result.matches,
    severity,
  };
}

/**
 * Rechaza texto si supera un umbral de ofensas
 *
 * @example
 * const result = validateWithThreshold('Texto con palabrotas', 2);
 * if (!result.allowed) {
 *   alert('Demasiado lenguaje ofensivo');
 * }
 */
export function validateWithThreshold(
  text: string,
  maxMatches: number = 3,
): {
  allowed: boolean;
  censored: string;
  matchCount: number;
  exceeded: boolean;
} {
  const result = censorText(text);
  const exceeded = result.matches.length > maxMatches;

  return {
    allowed: !exceeded,
    censored: result.censored,
    matchCount: result.matches.length,
    exceeded,
  };
}

// ============================================================================
// STRING UTILITIES
// ============================================================================

/**
 * Trunca texto y censura, útil para previews
 *
 * @example
 * const preview = truncateAndCensor('Texto muy largo con palabrotas...', 50);
 */
export function truncateAndCensor(text: string, maxLength: number): string {
  const { censored } = censorText(text);

  if (censored.length <= maxLength) {
    return censored;
  }

  return censored.substring(0, maxLength - 3) + "...";
}

/**
 * Censura y formatea para display
 *
 * @example
 * const formatted = formatCensored('Eres un\nidiota\n\n  con espacios  ');
 * // "Eres un ****** con espacios"
 */
export function formatCensored(text: string): string {
  // Normalizar espacios y saltos de línea
  const normalized = text.replace(/\s+/g, " ").trim();

  const { censored } = censorText(normalized);
  return censored;
}

// ============================================================================
// ANALYTICS HELPERS
// ============================================================================

/**
 * Genera estadísticas sobre la moderación de un texto
 *
 * @example
 * const stats = getModerationStats('Texto con varias palabrotas');
 */
export function getModerationStats(text: string): {
  textLength: number;
  wordCount: number;
  offensiveCount: number;
  offensivePercentage: number;
  censoredLength: number;
  censoredPercentage: number;
} {
  const result = censorText(text);
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const asterisks = (result.censored.match(/\*/g) || []).length;

  return {
    textLength: text.length,
    wordCount: words.length,
    offensiveCount: result.matches.length,
    offensivePercentage:
      words.length > 0 ? (result.matches.length / words.length) * 100 : 0,
    censoredLength: asterisks,
    censoredPercentage: text.length > 0 ? (asterisks / text.length) * 100 : 0,
  };
}

// ============================================================================
// FORM HELPERS
// ============================================================================

/**
 * Hook helper para forms con React Hook Form
 *
 * @example
 * const transform = createCensorTransform(['comment', 'description']);
 * const { handleSubmit } = useForm({ resolver: transform });
 */
export function createCensorTransform(fields: string[]) {
  return (data: Record<string, any>) => {
    const result = { ...data };

    fields.forEach((field) => {
      if (result[field] && typeof result[field] === "string") {
        const { censored } = censorText(result[field]);
        result[field] = censored;
      }
    });

    return result;
  };
}

/**
 * Validator personalizado para React Hook Form
 *
 * @example
 * <Controller
 *   rules={{ validate: createOffensiveValidator(3) }}
 *   ...
 * />
 */
export function createOffensiveValidator(maxMatches: number = 3) {
  return (value: string): string | true => {
    if (!value) return true;

    const result = censorText(value);

    if (result.matches.length > maxMatches) {
      return `El texto contiene demasiado lenguaje inapropiado (${result.matches.length} palabra(s))`;
    }

    return true;
  };
}

// ============================================================================
// EXPORT ALL
// ============================================================================

export default {
  // Field operations
  censorFields,
  validateFields,

  // Supabase
  censoredInsert,
  censoredUpdate,

  // Batch
  batchCensor,
  batchCensorObjects,

  // Validation
  validateAndCensor,
  validateWithThreshold,

  // String utilities
  truncateAndCensor,
  formatCensored,

  // Analytics
  getModerationStats,

  // Form helpers
  createCensorTransform,
  createOffensiveValidator,
};
