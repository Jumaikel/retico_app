/**
 * Court Constants
 * Constantes para configuración de canchas
 */

export const SPORT_OPTIONS = [
  { id: 1, name: "Fútbol" },
  { id: 2, name: "Baloncesto" },
  { id: 3, name: "Tenis" },
  { id: 4, name: "Voleibol" },
  { id: 5, name: "Pádel" },
] as const;

export const DAYS = [
  { value: 1, label: "Lun" },
  { value: 2, label: "Mar" },
  { value: 3, label: "Mié" },
  { value: 4, label: "Jue" },
  { value: 5, label: "Vie" },
  { value: 6, label: "Sáb" },
  { value: 7, label: "Dom" },
] as const;

// Placeholders para imágenes mientras se implementa picker real
export const PLACEHOLDER_IMAGES = [
  "https://images.unsplash.com/photo-1641029185333-7ed62a19d5f0",
  "https://images.unsplash.com/photo-1710378844976-93a6538671ef",
  "https://images.unsplash.com/photo-1766675122854-28fc70f50132",
  "https://images.unsplash.com/photo-1519861531473-9200262188bf",
  "https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff",
];
