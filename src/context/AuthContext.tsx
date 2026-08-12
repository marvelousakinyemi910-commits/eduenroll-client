import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { AuthUser } from "@/types";
import { authService, RegisterPayload } from "@/services/authService";
import { setAccessToken } from "@/lib/api";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On first load, try silently refreshing using the httpOnly cookie so a
  // page reload doesn't force a re-login.
  useEffect(() => {
    (async () => {
      try {
        const { accessToken } = await authService.refresh();
        setAccessToken(accessToken);
        const profile = await authService.profile();
        setUser(profile);
      } catch {
        setAccessToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  async function login(email: string, password: string) {
    const { user: loggedInUser, accessToken } = await authService.login(email, password);
    setAccessToken(accessToken);
    setUser(loggedInUser);
    return loggedInUser;
  }

  async function register(payload: RegisterPayload) {
    const { user: newUser, accessToken } = await authService.register(payload);
    setAccessToken(accessToken);
    setUser(newUser);
    return newUser;
  }

  async function logout() {
    await authService.logout().catch(() => {});
    setAccessToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({ user, isLoading, login, register, logout }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
