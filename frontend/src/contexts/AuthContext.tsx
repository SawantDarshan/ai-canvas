import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

interface AuthUser {
  id: number;
  email: string;
  name: string | null;
  picture: string | null;
}

type Tier = "free" | "plus" | "pro";

interface AuthContextValue {
  user: AuthUser | null;
  queryCount: number;
  tier: Tier;
  tierLabel: string;
  limit: number | null;
  isSubscribed: boolean;
  loading: boolean;
  runsLeft: number | null;
  quotaReached: boolean;
  login: () => void;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  startCheckout: (tier: "plus" | "pro") => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  queryCount: 0,
  tier: "free",
  tierLabel: "Free",
  limit: 5,
  isSubscribed: false,
  loading: true,
  runsLeft: 5,
  quotaReached: false,
  login: () => {},
  logout: async () => {},
  refresh: async () => {},
  startCheckout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [queryCount, setQueryCount] = useState(0);
  const [tier, setTier] = useState<Tier>("free");
  const [tierLabel, setTierLabel] = useState("Free");
  const [limit, setLimit] = useState<number | null>(5);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setQueryCount(data.query_count);
        setTier((data.tier as Tier) ?? "free");
        setTierLabel(data.tier_label ?? "Free");
        setLimit(data.limit === undefined ? data.free_limit ?? 5 : data.limit);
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
    setTier("free");
    setIsSubscribed(false);
  }, []);

  const startCheckout = useCallback(async (selected: "plus" | "pro") => {
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier: selected }),
    });
    if (!res.ok) return;
    const data = await res.json();
    if (!data.subscription_id || !data.key_id) return;

    const options = {
      key: data.key_id,
      subscription_id: data.subscription_id,
      handler: async (response: { razorpay_payment_id: string; razorpay_subscription_id: string; razorpay_signature: string }) => {
        await fetch("/api/billing/verify", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(response),
        });
        refresh();
      },
      modal: { ondismiss: () => {} },
    };
    new (window as any).Razorpay(options).open();
  }, [refresh]);

  const runsLeft = limit === null ? null : Math.max(0, limit - queryCount);
  const quotaReached = runsLeft !== null && runsLeft <= 0;

  return (
    <AuthContext.Provider
      value={{
        user,
        queryCount,
        tier,
        tierLabel,
        limit,
        isSubscribed,
        loading,
        runsLeft,
        quotaReached,
        login,
        logout,
        refresh,
        startCheckout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}