/**
 * useCensorText Hook
 *
 * Hook de React para integrar fácilmente la censura de texto
 * en componentes de React Native.
 *
 * Características:
 * - Carga automática de diccionarios al montar
 * - Estado de carga/error
 * - Funciones optimizadas para censura
 * - Debounce opcional para inputs en tiempo real
 */

import { useState, useEffect, useCallback, useRef } from "react";
import {
  loadBadWords,
  censorText as censorTextUtil,
  containsOffensive as containsOffensiveUtil,
  isReady,
  type LoadOptions,
  type CensorResult,
} from "@/utils/textModeration";

interface UseCensorTextOptions extends LoadOptions {
  /** Auto-cargar diccionarios al montar el hook */
  autoLoad?: boolean;
  /** Tiempo de debounce en ms para censura en tiempo real (default: 300) */
  debounceMs?: number;
}

interface UseCensorTextReturn {
  /** Si los diccionarios están cargados y listos */
  ready: boolean;
  /** Si está cargando diccionarios */
  loading: boolean;
  /** Error durante la carga */
  error: string | null;
  /** Censura un texto */
  censor: (text: string) => CensorResult;
  /** Verifica si contiene lenguaje ofensivo */
  containsOffensive: (text: string) => boolean;
  /** Censura con debounce (útil para inputs) */
  censorDebounced: (
    text: string,
    callback: (result: CensorResult) => void,
  ) => void;
  /** Recarga diccionarios forzando actualización remota */
  reload: () => Promise<void>;
}

/**
 * Hook para usar censura de texto en componentes
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { ready, censor, containsOffensive } = useCensorText();
 *
 *   const handleSubmit = (text: string) => {
 *     if (containsOffensive(text)) {
 *       const { censored } = censor(text);
 *       saveToDatabase(censored);
 *     }
 *   };
 * }
 * ```
 */
export function useCensorText(
  options: UseCensorTextOptions = {},
): UseCensorTextReturn {
  const { autoLoad = true, debounceMs = 300, ...loadOptions } = options;

  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Función para cargar diccionarios
  const load = useCallback(async () => {
    if (isReady()) {
      setReady(true);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await loadBadWords(loadOptions);
      setReady(true);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error cargando diccionarios";
      setError(errorMessage);
      console.error("Error en useCensorText:", err);
    } finally {
      setLoading(false);
    }
  }, [loadOptions]);

  // Cargar automáticamente al montar
  useEffect(() => {
    if (autoLoad) {
      load();
    }
  }, [autoLoad, load]);

  // Función para censurar texto
  const censor = useCallback(
    (text: string): CensorResult => {
      if (!ready) {
        console.warn("useCensorText: Diccionarios no cargados todavía");
        return {
          censored: text,
          matches: [],
          confidence: 0,
        };
      }

      return censorTextUtil(text);
    },
    [ready],
  );

  // Función para verificar si contiene ofensas
  const containsOffensive = useCallback(
    (text: string): boolean => {
      if (!ready) {
        return false;
      }

      return containsOffensiveUtil(text);
    },
    [ready],
  );

  // Función con debounce para inputs en tiempo real
  const censorDebounced = useCallback(
    (text: string, callback: (result: CensorResult) => void) => {
      // Cancelar timer anterior
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Crear nuevo timer
      debounceTimerRef.current = setTimeout(() => {
        if (ready) {
          const result = censorTextUtil(text);
          callback(result);
        }
      }, debounceMs);
    },
    [ready, debounceMs],
  );

  // Función para recargar diccionarios
  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    setReady(false);

    try {
      await loadBadWords({ ...loadOptions, forceRemote: true });
      setReady(true);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error recargando diccionarios";
      setError(errorMessage);
      console.error("Error recargando diccionarios:", err);
    } finally {
      setLoading(false);
    }
  }, [loadOptions]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return {
    ready,
    loading,
    error,
    censor,
    containsOffensive,
    censorDebounced,
    reload,
  };
}

/**
 * Hook simplificado que solo censura texto sin opciones avanzadas
 *
 * @example
 * ```tsx
 * function SimpleComponent() {
 *   const censor = useSimpleCensor();
 *
 *   const handleSave = (text: string) => {
 *     const cleaned = censor(text);
 *     saveToDatabase(cleaned);
 *   };
 * }
 * ```
 */
export function useSimpleCensor(): (text: string) => string {
  const { censor, ready } = useCensorText({ autoLoad: true });

  return useCallback(
    (text: string): string => {
      if (!ready) {
        return text;
      }
      return censor(text).censored;
    },
    [censor, ready],
  );
}
