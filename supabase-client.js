import {
  SUPABASE_PROJECT_URL,
  SUPABASE_PUBLISHABLE_KEY,
} from "./supabase-config.js";

const projectUrl = SUPABASE_PROJECT_URL.trim();
const publishableKey = SUPABASE_PUBLISHABLE_KEY.trim();

export const isSupabaseConfigured = Boolean(projectUrl && publishableKey);
export let supabaseClient = null;
export let supabaseSdkLoadFailed = false;

if (isSupabaseConfigured && typeof document !== "undefined") {
  try {
    const sdk = await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      script.async = true;
      script.onload = () => {
        if (globalThis.supabase?.createClient) {
          resolve(globalThis.supabase);
        } else {
          reject(new Error("Supabase SDK did not expose createClient."));
        }
      };
      script.onerror = () => reject(new Error("Supabase SDK failed to load."));
      document.head.append(script);
    });

    supabaseClient = sdk.createClient(projectUrl, publishableKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
      },
    });
  } catch (error) {
    supabaseSdkLoadFailed = true;
    console.error("Supabase SDK를 초기화하지 못했습니다.", error);
  }
}
