import { supabase } from '../supabaseClient';

export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return { token: data.session?.access_token, user: data.user };
}

export async function register(name, email, password, role) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
        role,
      },
    },
  });

  if (error) throw error;
  return { token: data.session?.access_token, user: data.user };
}

export async function getMe() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return { user: data.user };
}
