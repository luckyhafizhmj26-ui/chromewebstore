"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Code2,
  Compass,
  Download,
  LayoutGrid,
  LogOut,
  MoreVertical,
  Palette,
  Puzzle,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useStore } from "./StoreContext";
import { ItemIcon } from "./ItemIcon";
import type { ItemCardData } from "@/lib/catalog";

function ChromeLogoMark() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <clipPath id="header-cws-bag-clip">
          <rect x="5" y="7" width="38" height="34" rx="3" />
        </clipPath>
        <linearGradient id="header-cws-bag-bg" x1="0" y1="7" x2="0" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6E8EA" />
          <stop offset="28%" stopColor="#F1F3F4" />
          <stop offset="100%" stopColor="#F5F6F7" />
        </linearGradient>
      </defs>
      <rect x="5" y="7" width="38" height="34" rx="3" fill="url(#header-cws-bag-bg)" />
      <rect x="18.5" y="10.2" width="11" height="3.2" rx="1.6" fill="#FFFFFF" />
      <g clipPath="url(#header-cws-bag-clip)">
        <circle cx="24" cy="33.5" r="16" fill="#FFFFFF" />
        <path
          d="M10.63 24.71 A16 16 0 0 1 38.29 26.3 L24 26.3 A7.2 7.2 0 0 0 17.76 37.1 Z"
          fill="#EA4335"
        />
        <path
          d="M38.29 26.3 A16 16 0 0 1 23.08 49.47 L30.24 37.1 A7.2 7.2 0 0 0 24 26.3 Z"
          fill="#FBBC04"
        />
        <path
          d="M23.08 49.47 A16 16 0 0 1 10.63 24.71 L17.76 37.1 A7.2 7.2 0 0 0 30.24 37.1 Z"
          fill="#34A853"
        />
        <circle cx="24" cy="33.5" r="7.2" fill="#FFFFFF" />
        <circle cx="24" cy="33.5" r="5.6" fill="#1A73E8" />
      </g>
    </svg>
  );
}

interface TabLinkProps {
  href: string;
  exact?: boolean;
  matchPrefixes?: string[];
  children: React.ReactNode;
}

function SubNavTabInner({
  href,
  exact = false,
  matchPrefixes,
  children,
}: TabLinkProps) {
  const pathname = usePathname();
  const isActive =
    (exact ? pathname === href : pathname.startsWith(href)) ||
    Boolean(matchPrefixes?.some((prefix) => pathname.startsWith(prefix)));

  return (
    <Link
      href={href}
      className={`relative px-0.5 py-2 text-sm font-medium transition whitespace-nowrap ${
        isActive
          ? "text-[#0b57d0]"
          : "text-[#444746] hover:text-[#1f1f1f]"
      }`}
    >
      {children}
      {isActive && (
        <span className="absolute left-0 right-0 bottom-0 h-[3px] rounded-t-full bg-[#0b57d0]" />
      )}
    </Link>
  );
}

function SubNavTab(props: TabLinkProps) {
  return (
    <Suspense
      fallback={
        <Link
          href={props.href}
          className="relative px-0.5 py-2 text-sm font-medium text-[#444746] whitespace-nowrap"
        >
          {props.children}
        </Link>
      }
    >
      <SubNavTabInner {...props} />
    </Suspense>
  );
}

const PRIMARY_TABS = [
  { href: "/", label: "Discover", exact: true, matchPrefixes: ["/collection"] },
  { href: "/extensions", label: "Extensions", exact: false },
  { href: "/themes", label: "Themes", exact: false },
];

export function StoreHeader() {
  const router = useRouter();
  const { user, installedCount, openAuthModal, setUser, refreshSession, showToast } =
    useStore();

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<ItemCardData[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [appsMenuOpen, setAppsMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const appsMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
      if (appsMenuRef.current && !appsMenuRef.current.contains(e.target as Node)) {
        setAppsMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/items?q=${encodeURIComponent(trimmed)}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { items: ItemCardData[] };
        setSuggestions(data.items.slice(0, 6));
      } catch {
        // ignore search errors
      }
    }, 180);

    return () => window.clearTimeout(timer);
  }, [query]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setShowSuggestions(false);
    if (!trimmed) {
      router.push("/extensions");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setUserMenuOpen(false);
    await refreshSession();
    showToast("Signed out", "info");
  }

  return (
    <>
      {/* Sticky Top Bar (Logo + Search + Menu) — covers the Discover/Extensions/Themes row when scrolling */}
      <header className="sticky top-0 z-40 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-3 pb-2 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
          >
            <ChromeLogoMark />
            <span className="text-[21px] sm:text-[22px] font-normal tracking-[-0.015em] leading-none text-[#1f1f1f]">
              chrome web store
            </span>
          </Link>

          {/* Center Search Pill */}
          <div ref={dropdownRef} className="relative flex-1 max-w-2xl">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="w-4 h-4 text-[#444746] absolute left-4 pointer-events-none" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  const nextVal = e.target.value;
                  setQuery(nextVal);
                  if (nextVal.trim().length < 2) {
                    setSuggestions([]);
                  }
                  setShowSuggestions(true);
                }}
                placeholder="Search extensions and themes"
                aria-label="Search extensions and themes"
                className="w-full h-11 rounded-full bg-[#eef3fc] pl-11 pr-11 text-sm text-[#1f1f1f] placeholder:text-[#5f6368] border border-transparent focus:bg-white focus:border-[#dadce0] focus:shadow-md outline-none transition"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSuggestions([]);
                  }}
                  className="absolute right-3 rounded-full p-1 text-[#5f6368] hover:bg-[#e1e3e1]"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </form>

            {showSuggestions && query.trim().length >= 2 && (
              <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white border border-[#dadce0] shadow-xl overflow-hidden z-50">
                {suggestions.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-[#5f6368]">
                    No instant matches for &ldquo;{query.trim()}&rdquo;. Press Enter to search full catalog.
                  </div>
                ) : (
                  <div className="py-1.5">
                    {suggestions.map((item) => (
                      <Link
                        key={item.id}
                        href={`/item/${item.slug}`}
                        onClick={() => setShowSuggestions(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#f1f3f4] transition"
                      >
                        <ItemIcon
                          iconName={item.iconName}
                          iconBg={item.iconBg}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-medium text-[#1f1f1f] truncate">
                              {item.name}
                            </span>
                            <span className="text-[10px] font-semibold uppercase tracking-wide rounded-full px-2 py-0.5 bg-[#f1f3f4] text-[#444746]">
                              {item.type}
                            </span>
                          </div>
                          <p className="text-xs text-[#5f6368] truncate">
                            {item.tagline}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-[#444746] shrink-0">
                          ★ {item.avgRating.toFixed(1)}
                        </span>
                      </Link>
                    ))}
                    <Link
                      href={`/search?q=${encodeURIComponent(query.trim())}`}
                      onClick={() => setShowSuggestions(false)}
                      className="block border-t border-[#f1f3f4] px-4 py-2.5 text-xs font-semibold text-[#0b57d0] hover:bg-[#f8f9fa]"
                    >
                      See all results for &ldquo;{query.trim()}&rdquo; →
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: More Menu (⋮) + App Launcher Grid (:::) + Sign in / Avatar */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div ref={appsMenuRef} className="relative flex items-center gap-1">
              <Link
                href="/developer"
                aria-label="Developer Dashboard & Store Tools"
                title="Developer Dashboard"
                className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4] hover:text-[#1f1f1f] transition"
              >
                <MoreVertical className="w-5 h-5" />
              </Link>

              <button
                type="button"
                onClick={() => setAppsMenuOpen((prev) => !prev)}
                aria-label="Store apps and tools"
                title="Store apps, My Items & Developer Dashboard"
                className="relative rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4] hover:text-[#1f1f1f] transition cursor-pointer"
              >
                <LayoutGrid className="w-5 h-5" />
                {installedCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0b57d0]" />
                )}
              </button>

              {appsMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-white border border-[#dadce0] shadow-xl p-3 z-50">
                  <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#5f6368]">
                    Chrome Store Workspace
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/installed"
                      onClick={() => setAppsMenuOpen(false)}
                      className="flex flex-col items-center justify-center gap-1.5 rounded-xl p-3 bg-[#f8f9fa] hover:bg-[#e8f0fe] text-center transition"
                    >
                      <Download className="w-5 h-5 text-[#0b57d0]" />
                      <span className="text-xs font-semibold text-[#1f1f1f]">
                        My Items ({installedCount})
                      </span>
                    </Link>
                    <Link
                      href="/developer"
                      onClick={() => setAppsMenuOpen(false)}
                      className="flex flex-col items-center justify-center gap-1.5 rounded-xl p-3 bg-[#f8f9fa] hover:bg-[#e8f0fe] text-center transition"
                    >
                      <Code2 className="w-5 h-5 text-[#137333]" />
                      <span className="text-xs font-semibold text-[#1f1f1f]">
                        Developer
                      </span>
                    </Link>
                    <Link
                      href="/"
                      onClick={() => setAppsMenuOpen(false)}
                      className="flex flex-col items-center justify-center gap-1.5 rounded-xl p-3 bg-[#f8f9fa] hover:bg-[#e8f0fe] text-center transition"
                    >
                      <Compass className="w-5 h-5 text-[#444746]" />
                      <span className="text-xs font-medium text-[#1f1f1f]">
                        Discover
                      </span>
                    </Link>
                    <Link
                      href="/themes"
                      onClick={() => setAppsMenuOpen(false)}
                      className="flex flex-col items-center justify-center gap-1.5 rounded-xl p-3 bg-[#f8f9fa] hover:bg-[#e8f0fe] text-center transition"
                    >
                      <Palette className="w-5 h-5 text-[#8430ce]" />
                      <span className="text-xs font-medium text-[#1f1f1f]">
                        Themes
                      </span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  aria-label="Account menu"
                  className="flex items-center gap-1.5 rounded-full p-0.5 hover:ring-4 hover:ring-[#f1f3f4] transition cursor-pointer"
                >
                  <span
                    style={{ backgroundColor: user.avatarColor }}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold text-white"
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-[#5f6368] mr-1" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-[#dadce0] shadow-xl py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-[#f1f3f4]">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold text-[#1f1f1f] truncate">
                          {user.name}
                        </p>
                        {user.isVerifiedPublisher && (
                          <ShieldCheck className="w-4 h-4 text-[#0b57d0] shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-[#5f6368] truncate">{user.email}</p>
                      <span className="mt-1.5 inline-block rounded-full bg-[#e8f0fe] px-2 py-0.5 text-[10px] font-semibold text-[#0b57d0]">
                        {user.role === "DEVELOPER"
                          ? user.publisherName || "Developer"
                          : "Chrome Store User"}
                      </span>
                    </div>

                    <Link
                      href="/installed"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#444746] hover:bg-[#f1f3f4]"
                    >
                      <Puzzle className="w-4 h-4" />
                      My Extensions & Themes ({installedCount})
                    </Link>
                    <Link
                      href="/developer"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#444746] hover:bg-[#f1f3f4]"
                    >
                      <Code2 className="w-4 h-4" />
                      Developer Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#b3261e] hover:bg-[#fce8e6]/60 text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="rounded-full bg-[#0b57d0] px-5 py-2 text-sm font-medium text-white hover:bg-[#0842a0] transition cursor-pointer"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Sub-Navigation Tabs Row — scrolls up and tucks under the sticky top bar */}
      <div className="relative z-30 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 flex items-center">
          <nav className="flex items-center gap-7 sm:pl-3" aria-label="Main navigation">
            {PRIMARY_TABS.map((tab) => (
              <SubNavTab
                key={tab.href}
                href={tab.href}
                exact={tab.exact}
                matchPrefixes={"matchPrefixes" in tab ? tab.matchPrefixes : undefined}
              >
                {tab.label}
              </SubNavTab>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}
