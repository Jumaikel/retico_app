import AsyncStorage from "@react-native-async-storage/async-storage";
// @ts-ignore - expo-asset types may not resolve in all environments
import { Asset } from "expo-asset";

// ============================================================================
// TYPES
// ============================================================================

export type Language = "es" | "en" | "pt" | "fr" | "de" | "it";

export interface CensorResult {
  /** Texto con palabras ofensivas reemplazadas por asteriscos */
  censored: string;
  /** Lista de coincidencias encontradas */
  matches: Array<{
    word: string;
    index: number;
    length: number;
  }>;
  /** Nivel de confianza de la detección (0-1) */
  confidence: number;
}

export interface LoadOptions {
  /** Idiomas a cargar. Por defecto: ['es', 'en'] */
  languages?: Language[];
  /** URL remota para actualizar diccionarios (opcional) */
  remoteUrl?: string;
  /** Forzar recarga desde remoto ignorando cache */
  forceRemote?: boolean;
  /** Tiempo de cache en días (default: 7) */
  cacheDays?: number;
}

interface DictionaryCache {
  version: string;
  timestamp: number;
  words: string[];
  etag?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const STORAGE_KEY_PREFIX = "@retico_badwords_";
const CACHE_VERSION = "1.0.0";
const DEFAULT_CACHE_DAYS = 7;

// Mapas para normalización de texto
const DIACRITICS_MAP: Record<string, string> = {
  á: "a",
  é: "e",
  í: "i",
  ó: "o",
  ú: "u",
  à: "a",
  è: "e",
  ì: "i",
  ò: "o",
  ù: "u",
  ä: "a",
  ë: "e",
  ï: "i",
  ö: "o",
  ü: "u",
  â: "a",
  ê: "e",
  î: "i",
  ô: "o",
  û: "u",
  ã: "a",
  õ: "o",
  ñ: "n",
  ç: "c",
};

const LEETSPEAK_MAP: Record<string, string> = {
  "@": "a",
  "4": "a",
  "3": "e",
  "1": "i",
  "!": "i",
  "0": "o",
  $: "s",
  "5": "s",
  "7": "t",
  "8": "b",
};

// Separadores comunes que se usan para evadir filtros
const COMMON_SEPARATORS = /[\s\.\-_\+\*\|\/\\,;:]+/g;

// ============================================================================
// STATE
// ============================================================================

let wordsSet: Set<string> = new Set();
let aggressiveWords: Set<string> = new Set(); // Palabras que se censuran incluso en substrings
let compiledRegex: RegExp | null = null;
let isLoaded = false;

// ============================================================================
// DICTIONARY LOADING
// ============================================================================

/**
 * Carga diccionarios locales desde assets
 */
async function loadLocalDictionary(language: Language): Promise<string[]> {
  try {
    console.log(
      `[textModeration] Cargando diccionario local para ${language}...`,
    );

    // Obtener el asset correcto
    let assetModule;
    if (language === "es") {
      assetModule = require("../../assets/badwords/badwords_es.txt");
    } else if (language === "en") {
      assetModule = require("../../assets/badwords/badwords_en.txt");
    } else {
      return [];
    }

    // En Expo, require de archivos .txt devuelve un número (asset ID)
    // Necesitamos usar expo-asset para resolverlo
    const asset = Asset.fromModule(assetModule);
    await asset.downloadAsync();

    if (!asset.localUri) {
      throw new Error(`No se pudo obtener URI local para ${language}`);
    }

    console.log(
      `[textModeration] Asset ${language} descargado:`,
      asset.localUri,
    );

    // Leer el contenido del archivo
    const response = await fetch(asset.localUri);
    const content = await response.text();

    console.log(
      `[textModeration] Contenido ${language} leído: ${content.length} caracteres`,
    );

    // Parsear contenido: una palabra por línea, ignorar comentarios
    const words = content
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith("***REMOVED***"));

    console.log(
      `[textModeration] Diccionario ${language} parseado: ${words.length} palabras`,
    );
    return words;
  } catch (error) {
    console.error(
      `[textModeration] ERROR al cargar diccionario local para ${language}:`,
      error,
    );
    return getFallbackDictionary(language);
  }
}

/**
 * Diccionario de respaldo en caso de que falle la carga desde assets
 */
function getFallbackDictionary(language: Language): string[] {
  if (language === "es") {
    return [
      "!puta",
      "!puto",
      "idiota",
      "imbecil",
      "estupido",
      "!mierda",
      "pendejo",
      "cabron",
      "!joder",
      "maricon",
      "baboso",
    ];
  } else if (language === "en") {
    return [
      "!fuck",
      "!shit",
      "!bitch",
      "!ass",
      "idiot",
      "stupid",
      "!damn",
      "moron",
      "!dick",
      "!cunt",
    ];
  }
  return [];
}

/**
 * Carga diccionario desde URL remota
 */
async function loadRemoteDictionary(
  language: Language,
  url: string,
  cachedEtag?: string,
): Promise<{ words: string[]; etag?: string } | null> {
  try {
    const headers: HeadersInit = {};
    if (cachedEtag) {
      headers["If-None-Match"] = cachedEtag;
    }

    const response = await fetch(`${url}/${language}.txt`, {
      headers,
      cache: "no-cache",
    });

    if (response.status === 304) {
      // No modificado, usar cache
      return null;
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const text = await response.text();
    const words = text
      .split("\n")
      .map((w) => w.trim())
      .filter(Boolean);
    const etag = response.headers.get("etag") || undefined;

    return { words, etag };
  } catch (error) {
    console.warn(`Error cargando diccionario remoto para ${language}:`, error);
    return null;
  }
}

/**
 * Guarda diccionario en cache local
 */
async function saveDictionaryCache(
  language: Language,
  words: string[],
  etag?: string,
): Promise<void> {
  const cache: DictionaryCache = {
    version: CACHE_VERSION,
    timestamp: Date.now(),
    words,
    etag,
  };

  try {
    await AsyncStorage.setItem(
      `${STORAGE_KEY_PREFIX}${language}`,
      JSON.stringify(cache),
    );
  } catch (error) {
    console.warn(`Error guardando cache para ${language}:`, error);
  }
}

/**
 * Carga diccionario desde cache local
 */
async function loadDictionaryCache(
  language: Language,
  maxAgeDays: number,
): Promise<DictionaryCache | null> {
  try {
    const cached = await AsyncStorage.getItem(
      `${STORAGE_KEY_PREFIX}${language}`,
    );
    if (!cached) return null;

    const cache: DictionaryCache = JSON.parse(cached);

    // Verificar versión
    if (cache.version !== CACHE_VERSION) {
      return null;
    }

    // Verificar edad
    const ageMs = Date.now() - cache.timestamp;
    const ageDays = ageMs / (1000 * 60 * 60 * 24);
    if (ageDays > maxAgeDays) {
      return null;
    }

    return cache;
  } catch (error) {
    console.warn(`Error leyendo cache para ${language}:`, error);
    return null;
  }
}

/**
 * Carga y combina diccionarios de palabras ofensivas
 */
export async function loadBadWords(options: LoadOptions = {}): Promise<void> {
  const {
    languages = ["es", "en"],
    remoteUrl,
    forceRemote = false,
    cacheDays = DEFAULT_CACHE_DAYS,
  } = options;

  console.log("[textModeration] Iniciando carga de diccionarios:", {
    languages,
    forceRemote,
  });

  const allWords: string[] = [];

  for (const lang of languages) {
    let words: string[] = [];

    // 1. Intentar cargar desde cache si no es forzado
    if (!forceRemote) {
      const cache = await loadDictionaryCache(lang, cacheDays);
      if (cache) {
        words = cache.words;
        console.log(
          `[textModeration] Diccionario ${lang} cargado desde cache (${words.length} palabras)`,
        );
      }
    }

    // 2. Si no hay cache o es forzado, cargar local + remoto
    if (words.length === 0) {
      console.log(`[textModeration] Cargando diccionario local ${lang}...`);
      // Cargar local
      const localWords = await loadLocalDictionary(lang);
      console.log(
        `[textModeration] Diccionario local ${lang} cargado: ${localWords.length} palabras`,
      );
      words = [...localWords];

      // Intentar actualizar desde remoto si hay URL
      if (remoteUrl) {
        const cache = forceRemote
          ? null
          : await loadDictionaryCache(lang, cacheDays);
        const remote = await loadRemoteDictionary(lang, remoteUrl, cache?.etag);

        if (remote) {
          // Fusionar local + remoto
          words = [...new Set([...words, ...remote.words])];
          // Guardar en cache
          await saveDictionaryCache(lang, words, remote.etag);
          console.log(
            `Diccionario ${lang} actualizado desde remoto (${words.length} palabras)`,
          );
        }
      }

      if (words.length > 0 && !remoteUrl) {
        // Guardar cache solo con palabras locales
        await saveDictionaryCache(lang, words);
        console.log(
          `Diccionario ${lang} cargado localmente (${words.length} palabras)`,
        );
      }
    }

    allWords.push(...words);
  }

  // Compilar diccionarios
  compileDictionaries(allWords);
  isLoaded = true;
  console.log(`Moderación de texto lista: ${wordsSet.size} palabras cargadas`);
}

/**
 * Compila las palabras en estructuras eficientes para búsqueda rápida
 */
function compileDictionaries(words: string[]): void {
  wordsSet.clear();
  aggressiveWords.clear();

  words.forEach((word) => {
    const normalized = normalizeWord(word);

    // Palabras marcadas con ! al inicio son "agresivas" (se censuran en substrings)
    if (word.startsWith("!")) {
      const clean = word.substring(1).trim();
      const normalizedClean = normalizeWord(clean);
      aggressiveWords.add(normalizedClean);
      wordsSet.add(normalizedClean);
    } else {
      wordsSet.add(normalized);
    }
  });

  // Compilar regex para búsqueda eficiente
  // Ordenar por longitud descendente para matchear palabras más largas primero
  const sortedWords = Array.from(wordsSet).sort((a, b) => b.length - a.length);
  const pattern = sortedWords.map((word) => escapeRegex(word)).join("|");

  // Regex con word boundaries para palabras normales
  // Las agresivas se buscarán por separado
  compiledRegex = new RegExp(`\\b(${pattern})\\b`, "gi");
}

/**
 * Normaliza una palabra para comparación
 */
function normalizeWord(word: string): string {
  return word
    .toLowerCase()
    .trim()
    .replace(/[áàäâã]/g, "a")
    .replace(/[éèëê]/g, "e")
    .replace(/[íìïî]/g, "i")
    .replace(/[óòöôõ]/g, "o")
    .replace(/[úùüû]/g, "u")
    .replace(/ñ/g, "n")
    .replace(/ç/g, "c");
}

/**
 * Normaliza texto completo para detección
 */
function normalizeText(text: string): string {
  let normalized = text.toLowerCase();

  // Reemplazar diacríticos
  for (const [accented, plain] of Object.entries(DIACRITICS_MAP)) {
    normalized = normalized.replace(new RegExp(accented, "g"), plain);
  }

  // Reemplazar leetspeak
  for (const [leet, plain] of Object.entries(LEETSPEAK_MAP)) {
    normalized = normalized.replace(new RegExp(escapeRegex(leet), "g"), plain);
  }

  return normalized;
}

/**
 * Elimina separadores entre letras (ej: "p.u.t.a" -> "puta")
 */
function removeSeparators(text: string): string {
  return text.replace(COMMON_SEPARATORS, "");
}

/**
 * Elimina letras repetidas excesivamente (ej: "idiotaaaa" -> "idiota")
 */
function normalizeRepeatedChars(text: string): string {
  return text.replace(/(.)\1{2,}/g, "$1$1");
}

/**
 * Escapa caracteres especiales de regex
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ============================================================================
// CENSORING
// ============================================================================

/**
 * Censura texto reemplazando palabras ofensivas por asteriscos
 */
export function censorText(
  input: string,
  langHint: "es" | "en" | "auto" = "auto",
): CensorResult {
  if (!isLoaded) {
    console.warn("Diccionarios no cargados. Llama a loadBadWords() primero.");
    return {
      censored: input,
      matches: [],
      confidence: 0,
    };
  }

  if (!input || input.trim().length === 0) {
    return {
      censored: input,
      matches: [],
      confidence: 1,
    };
  }

  const matches: CensorResult["matches"] = [];
  let censored = input;
  let confidence = 1;

  // Normalizar texto para detección
  const normalized = normalizeText(input);
  const withoutSeparators = removeSeparators(normalized);
  const withoutRepeats = normalizeRepeatedChars(withoutSeparators);

  // 1. Buscar palabras agresivas (en cualquier parte del texto)
  for (const aggressiveWord of aggressiveWords) {
    const regex = new RegExp(escapeRegex(aggressiveWord), "gi");
    let match;

    while ((match = regex.exec(withoutRepeats)) !== null) {
      // Encontrar la posición en el texto original
      const originalIndex = findOriginalIndex(
        input,
        match.index,
        withoutRepeats,
      );
      const originalLength = findOriginalLength(
        input,
        originalIndex,
        aggressiveWord.length,
      );

      matches.push({
        word: input.substring(originalIndex, originalIndex + originalLength),
        index: originalIndex,
        length: originalLength,
      });
    }
  }

  // 2. Buscar palabras normales (con word boundaries)
  if (compiledRegex) {
    const normalizedForBoundary = normalizeRepeatedChars(normalized);
    let match;

    const tempRegex = new RegExp(compiledRegex.source, "gi");
    while ((match = tempRegex.exec(normalizedForBoundary)) !== null) {
      const matchedWord = match[0];
      const normalizedMatch = normalizeWord(matchedWord);

      if (
        wordsSet.has(normalizedMatch) &&
        !aggressiveWords.has(normalizedMatch)
      ) {
        const originalIndex = findOriginalIndex(
          input,
          match.index,
          normalizedForBoundary,
        );
        const originalLength = findOriginalLength(
          input,
          originalIndex,
          matchedWord.length,
        );

        // Evitar duplicados
        const isDuplicate = matches.some(
          (m) => m.index === originalIndex && m.length === originalLength,
        );

        if (!isDuplicate) {
          matches.push({
            word: input.substring(
              originalIndex,
              originalIndex + originalLength,
            ),
            index: originalIndex,
            length: originalLength,
          });
        }
      }
    }
  }

  // 3. Aplicar censura
  if (matches.length > 0) {
    // Ordenar matches por índice descendente para no afectar posiciones
    matches.sort((a, b) => b.index - a.index);

    matches.forEach((match) => {
      const asterisks = "*".repeat(match.length);
      censored =
        censored.substring(0, match.index) +
        asterisks +
        censored.substring(match.index + match.length);
    });

    // Reducir confianza si hubo matches (más matches = menos confianza)
    confidence = Math.max(0.3, 1 - matches.length * 0.1);
  }

  return {
    censored,
    matches: matches.reverse(), // Volver a orden ascendente
    confidence,
  };
}

/**
 * Encuentra el índice en el texto original correspondiente al texto normalizado
 */
function findOriginalIndex(
  original: string,
  normalizedIndex: number,
  normalized: string,
): number {
  // Simplificación: buscar desde el inicio contando caracteres
  let origIdx = 0;
  let normIdx = 0;

  while (normIdx < normalizedIndex && origIdx < original.length) {
    const char = original[origIdx];
    // Saltar separadores en el original
    if (/[\s\.\-_\+\*\|\/\\,;:]/.test(char)) {
      origIdx++;
      continue;
    }
    origIdx++;
    normIdx++;
  }

  return origIdx;
}

/**
 * Encuentra la longitud real en el texto original
 */
function findOriginalLength(
  original: string,
  startIndex: number,
  normalizedLength: number,
): number {
  let length = 0;
  let counted = 0;
  let idx = startIndex;

  while (counted < normalizedLength && idx < original.length) {
    const char = original[idx];
    length++;
    idx++;

    // No contar separadores hacia normalizedLength
    if (!/[\s\.\-_\+\*\|\/\\,;:]/.test(char)) {
      counted++;
    }
  }

  return length;
}

/**
 * Verifica si el texto contiene lenguaje ofensivo
 */
export function containsOffensive(input: string): boolean {
  if (!isLoaded || !input) {
    return false;
  }

  const result = censorText(input);
  return result.matches.length > 0;
}

/**
 * Verifica si los diccionarios están cargados
 */
export function isReady(): boolean {
  return isLoaded;
}

/**
 * Limpia el cache de diccionarios
 */
export async function clearCache(): Promise<void> {
  const languages: Language[] = ["es", "en", "pt", "fr", "de", "it"];

  for (const lang of languages) {
    try {
      await AsyncStorage.removeItem(`${STORAGE_KEY_PREFIX}${lang}`);
    } catch (error) {
      console.warn(`Error limpiando cache para ${lang}:`, error);
    }
  }

  console.log("Cache de diccionarios limpiado");
}

/**
 * Re-carga diccionarios (útil para actualizar)
 */
export async function reloadBadWords(options: LoadOptions = {}): Promise<void> {
  isLoaded = false;
  wordsSet.clear();
  aggressiveWords.clear();
  compiledRegex = null;

  await loadBadWords({ ...options, forceRemote: true });
}
