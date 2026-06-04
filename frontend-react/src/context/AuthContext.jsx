import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import { login as apiLogin, register as apiRegister } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        setLoading(false);
        return;
      }

      if (session?.access_token) {
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (!userError && userData?.user) {
          const u = {
            id: userData.user.id,
            email: userData.user.email,
            name: userData.user.user_metadata?.name || userData.user.email,
            role: userData.user.user_metadata?.role || 'parent',
          };
          setUser(u);
          localStorage.setItem('auth_token', session.access_token);
        }
      }
      setLoading(false);
    };

    init();
  }, []);

  const login = useCallback(async (email, password) => {
    const { token, user: supabaseUser } = await apiLogin(email, password);
    if (!token || !supabaseUser) {
      throw new Error('Unable to log in');
    }

    localStorage.setItem('auth_token', token);
    const u = {
      id: supabaseUser.id,
      email: supabaseUser.email,
      name: supabaseUser.user_metadata?.name || supabaseUser.email,
      role: supabaseUser.user_metadata?.role || 'parent',
    };
    setUser(u);
    return u;
  }, []);

  const register = useCallback(async (name, email, password, role) => {
    const { token, user: supabaseUser } = await apiRegister(name, email, password, role);
    if (!token || !supabaseUser) {
      throw new Error('Unable to register');
    }

    localStorage.setItem('auth_token', token);
    const u = {
      id: supabaseUser.id,
      email: supabaseUser.email,
      name: supabaseUser.user_metadata?.name || name,
      role: supabaseUser.user_metadata?.role || role,
    };
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('auth_token');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
