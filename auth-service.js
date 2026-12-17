import {
  isSupabaseConfigured,
  supabaseClient,
  supabaseSdkLoadFailed,
} from "./supabase-client.js";

export function getAuthUnavailableMessage() {
  if (!isSupabaseConfigured) {
    return "Supabase Project URL과 Publishable Key를 supabase-config.js에 설정해야 합니다.";
  }

  if (supabaseSdkLoadFailed || !supabaseClient) {
    return "Supabase 연결 모듈을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.";
  }

  return "";
}

function getClient() {
  if (!supabaseClient) {
    throw new Error(getAuthUnavailableMessage());
  }

  return supabaseClient;
}

export async function getCurrentSession() {
  if (!supabaseClient) {
    return null;
  }

  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    throw error;
  }
  return data.session;
}

export function subscribeToAuthChanges(onUserChange) {
  if (!supabaseClient) {
    return () => {};
  }

  const {
    data: { subscription },
  } = supabaseClient.auth.onAuthStateChange((_event, session) => {
    const user = session?.user ?? null;
    globalThis.setTimeout(() => onUserChange(user), 0);
  });

  return () => subscription.unsubscribe();
}

export async function signUp(email, password, emailRedirectTo) {
  const { data, error } = await getClient().auth.signUp({
    email,
    password,
    options: { emailRedirectTo },
  });
  if (error) {
    throw error;
  }
  return data;
}

export async function signIn(email, password) {
  const { data, error } = await getClient().auth.signInWithPassword({
    email,
    password,
  });
  if (error) {
    throw error;
  }
  return data;
}

export async function signOut() {
  const { error } = await getClient().auth.signOut();
  if (error) {
    throw error;
  }
}

export async function sendPasswordReset(email, redirectTo) {
  const { error } = await getClient().auth.resetPasswordForEmail(email, {
    redirectTo,
  });
  if (error) {
    throw error;
  }
}

export async function updatePassword(password) {
  const { data, error } = await getClient().auth.updateUser({ password });
  if (error) {
    throw error;
  }
  return data;
}
