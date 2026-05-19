import { createContext, useContext, useState, ReactNode } from 'react';
import { signin as apiSignin, signup as apiSignup, AuthResponse } from '@/lib/api';

interface User {
  id: number;
  username: string;
  email: string;
}

interface AuthContextValue {
  user: User | null;
  isGuest: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  playAsGuest: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function storeAuth(response: AuthResponse) {
  localStorage.setItem('token', response.token);
  localStorage.setItem('user', JSON.stringify(response.user));
}

function loadStoredUser(): User | null {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(loadStoredUser);
  const [isGuest, setIsGuest] = useState(false);

  const isAuthenticated = user !== null || isGuest;

  async function login(username: string, password: string) {
    const res = await apiSignin(username, password);
    storeAuth(res);
    setUser(res.user);
    setIsGuest(false);
  }

  async function register(username: string, email: string, password: string) {
    const res = await apiSignup(username, email, password);
    storeAuth(res);
    setUser(res.user);
    setIsGuest(false);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsGuest(false);
  }

  function playAsGuest() {
    setIsGuest(true);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isGuest, isAuthenticated, login, register, logout, playAsGuest }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
