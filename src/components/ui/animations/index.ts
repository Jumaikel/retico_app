/**
 * Animations Module
 * Componentes de animación reutilizables para toda la aplicación
 *
 * Exportaciones:
 * - FadeIn: Animación de aparición con fade
 * - SlideUp: Animación de deslizamiento hacia arriba (ideal para modales)
 * - ScaleIn: Animación de escala (ideal para badges, botones)
 * - StaggeredList: Animación escalonada para listas
 * - getStaggerDelay: Utilidad para calcular delay en FlatList
 */

export { FadeIn } from "./FadeIn";
export { SlideUp } from "./SlideUp";
export { ScaleIn } from "./ScaleIn";
export { StaggeredList, getStaggerDelay } from "./StaggeredList";
