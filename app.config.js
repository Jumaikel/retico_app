/**
 * app.config.js — Configuración dinámica de Expo
 *
 * Lee TODOS los valores sensibles desde variables de entorno.
 * Los valores hardcodeados en app.json para credenciales han sido eliminados.
 *
 * Variables requeridas (configúralas en EAS Secrets o en .env local):
 *   EXPO_PUBLIC_SUPABASE_URL
 *   EXPO_PUBLIC_SUPABASE_ANON_KEY
 *   EXPO_PUBLIC_GOOGLE_MAPS_API_KEY
 *   EXPO_PUBLIC_ADMOB_APP_ID
 *   EXPO_PUBLIC_ADMOB_BANNER_ID
 *   EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID
 */

// @ts-check
/** @type {any} */
const baseConfig = require("./app.json");

// App ID público de prueba de Google: un ID inválido cierra la app al iniciar
const ADMOB_TEST_APP_ID = "ca-app-pub-3940256099942544~3347511713";

/** @type {import('expo/config').ExpoConfig} */
const config = {
  ...baseConfig.expo,

  android: {
    ...baseConfig.expo.android,
    config: {
      googleMaps: {
        // ✅ Leído desde variable de entorno — NUNCA hardcodear aquí
        apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "",
      },
    },
  },

  plugins: [
    "expo-router",
    "expo-web-browser",
    "expo-font",
    "@react-native-community/datetimepicker",
    "react-native-localize",
    [
      "expo-notifications",
      {
        icon: "./assets/icono_app.png",
        color: "#14B8A6",
      },
    ],
    [
      "react-native-google-mobile-ads",
      {
        // ✅ AdMob App ID desde variable de entorno
        androidAppId:
          process.env.EXPO_PUBLIC_ADMOB_APP_ID || ADMOB_TEST_APP_ID,
      },
    ],
  ],

  extra: {
    router: {},
    eas: {
      projectId: "0bf822c9-13d0-43a7-adc2-fcde6003a122",
    },
    // ✅ Supabase config desde variables de entorno — no hardcodeado
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || "",
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "",
  },
};

module.exports = config;
