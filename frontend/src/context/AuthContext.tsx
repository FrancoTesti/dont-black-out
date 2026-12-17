import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  handleLoadSession,
  handleLogin,
  handleLogout,
  handleRegister,
} from '@/handlers/auth.handler';
import { SESSION_EXPIRED_EVENT } from '@/services/api';
import type { LoginPayload, RegisterPayload } from '@/services/auth.service';
import type { PublicUser } from '@/types/api';

interface AuthContextValue {
  user: PublicUser | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    handleLoadSession().then((loaded) => {
      if (active) {
        setUser(loaded);
        setLoading(false);
      }
    });

    const onExpired = () => setUser(null);
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => {
      active = false;
      window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
    };
  }, []);

  const login = async (payload: LoginPayload) => {
    const logged = await handleLogin(payload);
    setUser(logged);
  };

  const register = async (payload: RegisterPayload) => {
    const created = await handleRegister(payload);
    setUser(created);
  };

  const logout = async () => {
    await handleLogout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
