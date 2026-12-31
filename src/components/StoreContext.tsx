"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { SafeUser } from "@/lib/auth";
import { AuthModal } from "./AuthModal";
import { CheckCircle2, Info, X } from "lucide-react";

interface InstalledItemState {
  itemId: string;
  isEnabled: boolean;
}

interface ToastMessage {
  id: number;
  text: string;
  tone: "success" | "info";
}

interface StoreContextValue {
  user: SafeUser | null;
  loadingUser: boolean;
  installedMap: Record<string, boolean>;
  installedCount: number;
  refreshSession: () => Promise<void>;
  setUser: (user: SafeUser | null) => void;
  toggleInstall: (
    slug: string,
    itemId: string,
    itemName: string,
    action: "install" | "uninstall" | "toggle"
  ) => Promise<{ installed: boolean; isEnabled: boolean; installCount?: number } | null>;
  openAuthModal: (initialTab?: "login" | "register") => void;
  showToast: (text: string, tone?: "success" | "info") => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [installedMap, setInstalledMap] = useState<Record<string, boolean>>({});
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<"login" | "register">("login");
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: "success" | "info" = "success") => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3600);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        user: SafeUser | null;
        installedEntries: InstalledItemState[];
      };
      setUser(data.user);
      const nextMap: Record<string, boolean> = {};
      for (const entry of data.installedEntries || []) {
        nextMap[entry.itemId] = entry.isEnabled;
      }
      setInstalledMap(nextMap);
    } catch {
      // ignore transient network failures
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            user: SafeUser | null;
            installedEntries: InstalledItemState[];
          } | null
        ) => {
          if (!active || !data) return;
          setUser(data.user);
          const nextMap: Record<string, boolean> = {};
          for (const entry of data.installedEntries || []) {
            nextMap[entry.itemId] = entry.isEnabled;
          }
          setInstalledMap(nextMap);
        }
      )
      .catch(() => {
        // ignore transient network failures
      })
      .finally(() => {
        if (active) setLoadingUser(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleInstall = useCallback(
    async (
      slug: string,
      itemId: string,
      itemName: string,
      action: "install" | "uninstall" | "toggle"
    ) => {
      try {
        const res = await fetch(`/api/items/${slug}/install`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });
        if (!res.ok) {
          showToast("Could not update installation state", "info");
          return null;
        }
        const data = (await res.json()) as {
          installed: boolean;
          isEnabled: boolean;
          installCount: number;
        };

        setInstalledMap((prev) => {
          const next = { ...prev };
          if (data.installed) {
            next[itemId] = data.isEnabled;
          } else {
            delete next[itemId];
          }
          return next;
        });

        if (action === "install" && data.installed) {
          showToast(`"${itemName}" has been added to Chrome`, "success");
        } else if (action === "uninstall" && !data.installed) {
          showToast(`"${itemName}" has been removed from Chrome`, "info");
        } else if (action === "toggle") {
          showToast(
            data.isEnabled ? `"${itemName}" enabled` : `"${itemName}" paused`,
            "info"
          );
        }

        return data;
      } catch {
        showToast("Network error while updating Chrome status", "info");
        return null;
      }
    },
    [showToast]
  );

  const openAuthModal = useCallback((initialTab: "login" | "register" = "login") => {
    setAuthInitialTab(initialTab);
    setAuthModalOpen(true);
  }, []);

  const installedCount = Object.keys(installedMap).length;

  return (
    <StoreContext.Provider
      value={{
        user,
        loadingUser,
        installedMap,
        installedCount,
        refreshSession,
        setUser,
        toggleInstall,
        openAuthModal,
        showToast,
      }}
    >
      {children}

      {authModalOpen && (
        <AuthModal
          key={authInitialTab}
          open={authModalOpen}
          initialTab={authInitialTab}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={async (nextUser) => {
            setUser(nextUser);
            setAuthModalOpen(false);
            await refreshSession();
            showToast(`Signed in as ${nextUser.name}`, "success");
          }}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 rounded-full bg-[#202124] px-4 py-2.5 text-sm font-medium text-white shadow-xl border border-white/10"
        >
          {toast.tone === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-[#81c995] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#8ab4f8] shrink-0" />
          )}
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 rounded-full p-0.5 text-white/70 hover:text-white hover:bg-white/10"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
