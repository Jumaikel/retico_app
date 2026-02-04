/**
 * Metro configuration for React Native
 * Configurado para soportar archivos .txt para diccionarios de moderación
 * 
 * https://facebook.github.io/metro/docs/configuration
 */

const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Agregar .txt a las extensiones de assets
config.resolver.assetExts.push('txt');

module.exports = config;
