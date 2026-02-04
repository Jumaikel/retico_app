/**
 * Declaraciones de tipos para archivos .txt
 * Permite importar archivos de texto como módulos en TypeScript
 */

declare module '*.txt' {
  const content: string;
  export default content;
}
