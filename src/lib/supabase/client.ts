import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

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
