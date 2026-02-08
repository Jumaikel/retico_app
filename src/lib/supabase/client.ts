import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import Constants from "expo-constants";

// Intentar obtener variables de process.env primero, luego de Constants
const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ||
  Constants.expoConfig?.extra?.supabaseUrl;

const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  Constants.expoConfig?.extra?.supabaseAnonKey;

let supabase: any;

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: AsyncStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      // Evitar lanzar errores cuando no hay sesión
      storageKey: "retico-auth-token",
    },
  });
} else {
  console.error(
    "⚠️ Supabase credentials not found. URL:",
    supabaseUrl,
    "Key:",
    supabaseAnonKey ? "present" : "missing",
  );

  const makeNoop = () => {
    const handler: ProxyHandler<any> = {
      get() {
        return makeNoop();
      },
      apply() {
        return Promise.resolve({});
      },
    };
    return new Proxy(() => Promise.resolve({}), handler);
  };

  supabase = makeNoop();
}

export { supabase };
export default supabase;
