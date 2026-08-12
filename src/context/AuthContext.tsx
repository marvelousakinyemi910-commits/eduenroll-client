import { createContext, useContext, useEffect, useMemo, useRef, useState, ReactNode } from "react";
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
  const ignoreRefreshResult = useRef(false);

  // On first load, try silently refreshing using the httpOnly cookie so a
  // page reload doesn't force a re-login.
  useEffect(() => {
    let canceled = false;

    (async () => {
      try {
        if (import.meta.env.DEV) console.debug("[AuthContext] refresh start");
        const { accessToken } = await authService.refresh();
        if (canceled || ignoreRefreshResult.current) return;
        if (import.meta.env.DEV) console.debug("[AuthContext] refresh success", accessToken);
        setAccessToken(accessToken);
        const profile = await authService.profile();
        if (canceled || ignoreRefreshResult.current) return;
        setUser(profile);
      } catch (err) {
        if (canceled || ignoreRefreshResult.current) return;
        if (import.meta.env.DEV) console.debug("[AuthContext] refresh failed", err);
        setAccessToken(null);
        setUser(null);
      } finally {
        if (canceled || ignoreRefreshResult.current) return;
        setIsLoading(false);
      }
    })();

    return () => {
      canceled = true;
    };
  }, []);

  async function login(email: string, password: string) {
    ignoreRefreshResult.current = true;
    const { user: loggedInUser, accessToken } = await authService.login(email, password);
    if (import.meta.env.DEV) console.debug("[AuthContext] login success", { email, role: loggedInUser.role });
    setAccessToken(accessToken);
    setUser(loggedInUser);
    setIsLoading(false);
    return loggedInUser;
  }

  async function register(payload: RegisterPayload) {
    ignoreRefreshResult.current = true;
    const { user: newUser, accessToken } = await authService.register(payload);
    setAccessToken(accessToken);
    setUser(newUser);
    setIsLoading(false);
    return newUser;
  }

  async function logout() {
    ignoreRefreshResult.current = true;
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
