"use client";

import React, { useState } from "react";
import { ShieldCheck, Sparkles, UserCheck, X } from "lucide-react";
import type { SafeUser } from "@/lib/auth";

interface AuthModalProps {
  open: boolean;
  initialTab?: "login" | "register";
  onClose: () => void;
  onAuthenticated: (user: SafeUser) => void;
}

export function AuthModal({
  open,
  initialTab = "login",
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [tab, setTab] = useState<"login" | "register">(initialTab);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"USER" | "DEVELOPER">("USER");
  const [publisherName, setPublisherName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function submitCredentials(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint = tab === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        tab === "login"
          ? { email, password }
          : { name, email, password, role, publisherName, websiteUrl };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed");
        return;
      }

      onAuthenticated(data.user);
    } catch {
      setError("Network error while contacting server");
    } finally {
      setSubmitting(false);
    }
  }

  async function quickDemoLogin(demoEmail: string) {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: "password123" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Demo login failed");
        return;
      }
      onAuthenticated(data.user);
    } catch {
      setError("Network error while signing in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-[#e1e3e1] overflow-hidden">
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-[#f1f3f4]">
          <div>
            <h2
              id="auth-modal-title"
              className="text-lg font-semibold text-[#1f1f1f]"
            >
              {tab === "login"
                ? "Sign in to Chrome Web Store"
                : "Create Store Account"}
            </h2>
            <p className="text-xs text-[#5f6368] mt-0.5">
              Sync installed items, write reviews, or publish extensions
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 rounded-full bg-[#f1f3f4] p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setError(null);
              }}
              className={`rounded-full py-1.5 transition ${
                tab === "login"
                  ? "bg-white text-[#0b57d0] shadow-xs"
                  : "text-[#444746] hover:text-[#1f1f1f]"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("register");
                setError(null);
              }}
              className={`rounded-full py-1.5 transition ${
                tab === "register"
                  ? "bg-white text-[#0b57d0] shadow-xs"
                  : "text-[#444746] hover:text-[#1f1f1f]"
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-[#fce8e6] border border-[#f6aea9] px-3.5 py-2.5 text-xs font-medium text-[#b3261e]">
              {error}
            </div>
          )}

          <form onSubmit={submitCredentials} className="space-y-3">
            {tab === "register" && (
              <div>
                <label className="block text-xs font-medium text-[#444746] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Raka Pratama"
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b57d0] focus:ring-2 focus:ring-[#0b57d0]/15"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#444746] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b57d0] focus:ring-2 focus:ring-[#0b57d0]/15"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#444746] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b57d0] focus:ring-2 focus:ring-[#0b57d0]/15"
              />
            </div>

            {tab === "register" && (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("USER")}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      role === "USER"
                        ? "border-[#0b57d0] bg-[#e8f0fe] text-[#0b57d0]"
                        : "border-[#dadce0] text-[#444746] hover:bg-[#f8f9fa]"
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Standard User
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("DEVELOPER")}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      role === "DEVELOPER"
                        ? "border-[#0b57d0] bg-[#e8f0fe] text-[#0b57d0]"
                        : "border-[#dadce0] text-[#444746] hover:bg-[#f8f9fa]"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Developer
                  </button>
                </div>

                {role === "DEVELOPER" && (
                  <div className="grid grid-cols-1 gap-2.5 rounded-2xl bg-[#f8f9fa] p-3 border border-[#e1e3e1]">
                    <div>
                      <label className="block text-[11px] font-medium text-[#444746] mb-1">
                        Publisher / Studio Name
                      </label>
                      <input
                        type="text"
                        value={publisherName}
                        onChange={(e) => setPublisherName(e.target.value)}
                        placeholder="e.g. Nusantara Labs"
                        className="w-full rounded-lg border border-[#dadce0] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#0b57d0]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#444746] mb-1">
                        Website URL (Optional)
                      </label>
                      <input
                        type="url"
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        placeholder="https://studio.example.com"
                        className="w-full rounded-lg border border-[#dadce0] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#0b57d0]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#0b57d0] py-2.5 text-sm font-semibold text-white hover:bg-[#0842a0] disabled:opacity-60 transition cursor-pointer"
            >
              {submitting
                ? "Processing..."
                : tab === "login"
                  ? "Sign in"
                  : "Create Account"}
            </button>
          </form>

          {/* Instant Demo Access */}
          <div className="pt-3 border-t border-[#f1f3f4]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5f6368] mb-2">
              Quick Demo Sign-In
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => quickDemoLogin("dev@chromestore.local")}
                className="flex flex-col items-start rounded-xl border border-[#dadce0] bg-[#f8f9fa] px-3 py-2 text-left hover:border-[#0b57d0] hover:bg-[#e8f0fe]/60 transition cursor-pointer"
              >
                <span className="flex items-center gap-1 text-xs font-semibold text-[#0b57d0]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Developer
                </span>
                <span className="text-[11px] text-[#5f6368] truncate w-full">
                  Veloce Studio
                </span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => quickDemoLogin("user@chromestore.local")}
                className="flex flex-col items-start rounded-xl border border-[#dadce0] bg-[#f8f9fa] px-3 py-2 text-left hover:border-[#0b57d0] hover:bg-[#e8f0fe]/60 transition cursor-pointer"
              >
                <span className="flex items-center gap-1 text-xs font-semibold text-[#1f1f1f]">
                  <UserCheck className="w-3.5 h-3.5 text-[#137333]" />
                  Store User
                </span>
                <span className="text-[11px] text-[#5f6368] truncate w-full">
                  Budi Santoso
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
