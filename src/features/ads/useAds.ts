/**
 * Hook para consumir el contexto de anuncios
 */

import { useContext } from "react";
import { AdsContext } from "./AdsProvider";
import type { AdsContextValue } from "./ads.types";

export function useAds(): AdsContextValue {
  const context = useContext(AdsContext);
  if (!context) {
    throw new Error("useAds must be used within AdsProvider");
  }
  return context;
}
