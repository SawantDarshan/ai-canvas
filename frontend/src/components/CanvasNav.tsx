import { useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { UpgradeModal } from "./UpgradeModal";
import { useAuth } from "../contexts/AuthContext";

export function CanvasNav() {
  const { user, isSubscribed, runsLeft, freeLimit, login, logout } = useAuth();
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  async function handleManage() {
    const res = await fetch("/api/billing/portal", {
      method: "POST",
      credentials: "include",
    });
    if (res.ok) {
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    }
  }

  return (
    <div className="nx-canvas-nav">
      <span className="nx-canvas-nav__logo">NEXUS</span>
      <ThemeToggle />
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {user ? (
          <>
            {isSubscribed ? (
              <>
                <span style={{ fontSize: 13, opacity: 0.8 }}>Unlimited ✦</span>
                <button className="nav-btn" onClick={handleManage}>
                  Manage
                </button>
              </>
            ) : (
              <>
                <span style={{ fontSize: 13, opacity: 0.8 }}>
                  {runsLeft} of {freeLimit} free runs left
                </span>
                <button className="nav-btn" onClick={() => setUpgradeOpen(true)}>
                  Upgrade
                </button>
              </>
            )}
            {user.picture && (
              <img
                src={user.picture}
                alt={user.name || user.email}
                title={user.email}
                style={{ width: 28, height: 28, borderRadius: "50%" }}
              />
            )}
            <button className="nav-btn" onClick={() => logout()}>
              Log out
            </button>
          </>
        ) : (
          <button className="nav-btn" onClick={login}>
            Sign in with Google
          </button>
        )}
      </div>
      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </div>
  );
}
