/**
 * Text Moderation System - Index
 * 
 * Sistema completo de moderación de texto para ReTico.
 * Exporta todas las funcionalidades principales.
 */

// Core functionality
export {
  loadBadWords,
  censorText,
  containsOffensive,
  isReady,
  clearCache,
  reloadBadWords,
  type Language,
  type CensorResult,
  type LoadOptions,
} from './textModeration';

// React Hook
export {
  useCensorText,
  useSimpleCensor,
} from '../hooks/useCensorText';

// Helpers
export {
  censorFields,
  validateFields,
  censoredInsert,
  censoredUpdate,
  batchCensor,
  batchCensorObjects,
  validateAndCensor,
  validateWithThreshold,
  truncateAndCensor,
  formatCensored,
  getModerationStats,
  createCensorTransform,
  createOffensiveValidator,
} from './textModerationHelpers';

// Tests (útil para debugging)
export { default as moderationTests } from './textModerationTests';

// Re-export default helpers
export { default as moderationHelpers } from './textModerationHelpers';
