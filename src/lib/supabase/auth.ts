import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { supabase } from "./client";

WebBrowser.maybeCompleteAuthSession();

function parseHashParams(url: string) {
  const hash = url.split("***REMOVED***")[1] ?? "";
  const params = new URLSearchParams(hash);
  return {
    access_token: params.get("access_token") ?? "",
    refresh_token: params.get("refresh_token") ?? "",
  };
}

export async function signInWithGoogleOAuth() {
  const redirectUri = AuthSession.makeRedirectUri({
    scheme: "retico",
    path: "auth/callback",
  });

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: redirectUri,
    },
  });

  if (error) throw error;
  if (!data?.url) throw new Error("No se recibió URL de OAuth desde Supabase.");

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUri);

  if (result.type !== "success" || !result.url) {
    throw new Error("Login cancelado o sin URL de retorno.");
  }

  const callbackUrl = result.url;

  if (callbackUrl.includes("***REMOVED***access_token=")) {
    const { access_token, refresh_token } = parseHashParams(callbackUrl);

    if (!access_token || !refresh_token) {
      throw new Error("Tokens incompletos en callback (hash).");
    }

    const { error: setErr } = await supabase.auth.setSession({
      access_token,
      refresh_token,
    });
    if (setErr) throw setErr;
    return;
  }

  if (callbackUrl.includes("code=")) {
    const { error: exErr } = await supabase.auth.exchangeCodeForSession(
      callbackUrl
    );
    if (exErr) throw exErr;
    return;
  }

  throw new Error("Callback sin access_token ni code.");
}
