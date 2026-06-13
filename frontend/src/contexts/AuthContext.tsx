import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

interface AuthUser {
  id: number;
  email: string;
  name: string | null;
  picture: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  queryCount: number;
  freeLimit: number;
  isSubscribed: boolean;
  loading: boolean;
  /** Free runs left (0 when subscribed is irrelevant — check isSubscribed). */
  runsLeft: number;
  /** True when a free user has hit the limit and is not subscribed. */
  quotaReached: boolean;
  login: () => void;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  queryCount: 0,
  freeLimit: 5,
  isSubscribed: false,
  loading: true,
  runsLeft: 5,
  quotaReached: false,
  login: () => {},
  logout: async () => {},
  refresh: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [queryCount, setQueryCount] = useState(0);
  const [freeLimit, setFreeLimit] = useState(5);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setQueryCount(data.query_count);
        setFreeLimit(data.free_limit);
        setIsSubscribed(data.is_subscribed);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(() => {
    window.location.href = "/api/auth/google/login";
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setUser(null);
    setQueryCount(0);
    setIsSubscribed(false);
  }, []);

  const runsLeft = Math.max(0, freeLimit - queryCount);
  const quotaReached = !isSubscribed && runsLeft <= 0;

  return (
    <AuthContext.Provider
      value={{
        user,
        queryCount,
        freeLimit,
        isSubscribed,
        loading,
        runsLeft,
        quotaReached,
        login,
        logout,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
