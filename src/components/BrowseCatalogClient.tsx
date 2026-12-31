"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw } from "lucide-react";
import type { ItemCardData } from "@/lib/catalog";
import { ItemCard } from "./ItemCard";

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  type: string;
  groupName?: string | null;
  iconName: string;
  _count: { items: number };
}

export type StoreFilterKey =
  | "all"
  | "private"
  | "editors-choice"
  | "established";

const FILTER_OPTIONS: Array<{ value: StoreFilterKey; label: string }> = [
  { value: "all", label: "All" },
  { value: "private", label: "Private" },
  { value: "editors-choice", label: "Editors' Choice" },
  { value: "established", label: "Established publishers" },
];

interface BrowseCatalogClientProps {
  basePath: "/extensions" | "/themes" | "/search";
  title: string;
  subtitle: string;
  items: ItemCardData[];
  categories: CategorySummary[];
  activeCategory?: string;
  activeGroup?: string;
  activeFilter?: StoreFilterKey;
  activeSort: string;
  hasExplicitSort?: boolean;
  minRating: number;
  searchQuery?: string;
  typeFilter?: string;
}

function FilterByDropdown({
  value,
  onChange,
}: {
  value: StoreFilterKey;
  onChange: (next: StoreFilterKey) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const currentLabel =
    FILTER_OPTIONS.find((opt) => opt.value === value)?.label ?? "All";

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`relative inline-flex items-center justify-between w-[216px] h-[44px] rounded-full bg-white px-5 text-sm text-[#1f1f1f] transition cursor-pointer ${
          open
            ? "border-[1.5px] border-[#0b57d0]"
            : "border border-[#747775] hover:border-[#1f1f1f]"
        }`}
      >
        {/* Material 3 Notched Outlined Label */}
        <span
          className={`absolute -top-2.5 left-4 bg-white px-1.5 text-[11px] leading-4 ${
            open ? "text-[#0b57d0] font-medium" : "text-[#444746]"
          }`}
        >
          Filter by
        </span>

        <span className="truncate font-normal text-[#1f1f1f]">
          {currentLabel}
        </span>

        {/* Solid Triangle Indicator (▲ when open, ▼ when closed) */}
        <svg
          width="10"
          height="6"
          viewBox="0 0 10 6"
          aria-hidden="true"
          className={`shrink-0 transition-transform ${
            open ? "rotate-180 text-[#0b57d0]" : "text-[#444746]"
          }`}
        >
          <path d="M0 0.5L5 5.5L10 0.5H0Z" fill="currentColor" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Filter by"
          className="absolute right-0 mt-1 w-[216px] rounded-[6px] bg-[#f0f4f9] py-2 shadow-lg z-40 border border-[#e1e3e1]/60"
        >
          {FILTER_OPTIONS.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`block w-full text-left px-4 py-3 text-sm text-[#1f1f1f] transition cursor-pointer ${
                  selected
                    ? "bg-[#e0e3e7] font-normal"
                    : "hover:bg-[#e5e8ec] font-normal"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ColorThemesBanner({
  onExploreCollection,
}: {
  onExploreCollection: () => void;
}) {
  return (
    <section
      style={{ backgroundColor: "#fcf0d8" }}
      className="relative rounded-3xl overflow-hidden text-[#1f1f1f] min-h-[210px] sm:min-h-[236px] flex items-center"
    >
      <div className="relative z-10 px-7 py-8 sm:px-10 sm:py-10 max-w-lg space-y-2.5">
        <h2 className="text-2xl sm:text-[28px] font-medium tracking-tight text-[#1f1f1f]">
          Color themes by Chrome
        </h2>
        <p className="text-sm text-[#3c4043] leading-relaxed">
          With love from the Chrome team ♥
        </p>
        <div className="pt-3">
          <button
            type="button"
            onClick={onExploreCollection}
            className="rounded-full border border-[#444746] px-5 py-2 text-xs sm:text-sm font-medium text-[#1f1f1f] hover:bg-black/5 transition cursor-pointer"
          >
            See collection
          </button>
        </div>
      </div>

      {/* Right Blue Paint Roller & Bold Cobalt Brush Strokes */}
      <svg
        viewBox="0 0 460 240"
        className="hidden md:block absolute right-0 top-0 bottom-0 h-full w-[54%] pointer-events-none select-none"
        preserveAspectRatio="xMaxYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="paintBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e64e8" />
            <stop offset="100%" stopColor="#2870ed" />
          </linearGradient>
          <linearGradient id="rollerDark" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#133d8c" />
            <stop offset="100%" stopColor="#1b56c4" />
          </linearGradient>
        </defs>

        <g transform="rotate(-17 290 120)">
          <rect x="130" y="108" width="96" height="175" rx="6" fill="url(#paintBlue)" />
          <rect x="236" y="-40" width="94" height="320" rx="6" fill="url(#paintBlue)" />
          <rect x="336" y="-30" width="110" height="310" rx="6" fill="url(#paintBlue)" />
          <rect x="122" y="128" width="10" height="28" rx="3" fill="#2870ed" />
          <rect x="118" y="176" width="14" height="44" rx="3" fill="#2870ed" />
          <rect x="228" y="42" width="10" height="60" rx="3" fill="#2870ed" />
        </g>

        <g transform="translate(185, 84) rotate(-17)">
          <rect x="44" y="54" width="12" height="125" rx="4" fill="#9a6b3b" />
          <rect x="46" y="44" width="8" height="22" fill="#e2e8f0" />
          <path
            d="M46 44 v-16 h-60 v-18"
            fill="none"
            stroke="#ffffff"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="-18" y="-8" width="128" height="34" rx="10" fill="url(#rollerDark)" />
          <rect x="-18" y="16" width="128" height="10" rx="4" fill="#2563eb" />
        </g>
      </svg>
    </section>
  );
}

function FavoritesTrophyBanner({
  onExploreCollection,
}: {
  onExploreCollection: () => void;
}) {
  return (
    <section
      style={{
        background: "linear-gradient(110deg, #041e49 0%, #07275c 62%, #0d3678 100%)",
      }}
      className="relative rounded-3xl overflow-hidden text-white min-h-[210px] sm:min-h-[236px] flex items-center shadow-sm"
    >
      <div className="relative z-10 px-7 py-8 sm:px-10 sm:py-10 max-w-lg space-y-3">
        <h2 className="text-2xl sm:text-[28px] font-semibold tracking-tight">
          Favorites of 2026
        </h2>
        <p className="text-sm text-white/90 leading-relaxed">
          Discover the standout AI extensions that made our year
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onExploreCollection}
            className="rounded-full border border-white/75 px-5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-white/15 transition cursor-pointer"
          >
            See collection
          </button>
        </div>
      </div>

      <svg
        viewBox="0 0 420 240"
        className="hidden md:block absolute right-0 top-0 bottom-0 h-full w-[52%] pointer-events-none select-none"
        preserveAspectRatio="xMaxYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cupGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF176" />
            <stop offset="50%" stopColor="#FFD600" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id="blockGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        <rect x="70" y="0" width="38" height="22" fill="#FB923C" fillOpacity="0.7" />
        <rect x="118" y="34" width="44" height="22" fill="#7C3AED" fillOpacity="0.6" />
        <rect x="34" y="64" width="60" height="22" fill="#4338CA" fillOpacity="0.55" />
        <rect x="284" y="0" width="52" height="28" fill="#F97316" fillOpacity="0.85" />
        <rect x="340" y="28" width="44" height="26" fill="#C2410C" fillOpacity="0.75" />
        <rect x="30" y="210" width="90" height="30" fill="#EA580C" fillOpacity="0.85" />
        <rect x="120" y="196" width="56" height="44" fill="#9333EA" fillOpacity="0.6" />
        <rect x="286" y="198" width="76" height="42" fill="#FB923C" fillOpacity="0.9" />
        <rect x="362" y="176" width="58" height="64" fill="#F97316" fillOpacity="0.8" />

        <polygon
          points="154,104 166,132 194,122 178,148 206,162 176,172 184,202 156,184 134,208 136,178 106,174 130,154 114,128 142,136"
          fill="url(#blockGrad)"
        />
        <polygon
          points="336,78 346,104 372,96 356,120 384,132 356,144 364,170 338,154 316,176 318,148 290,144 312,126 296,100 324,108"
          fill="#F97316"
        />
        <polygon
          points="126,10 132,26 148,22 138,34 152,44 134,46 132,62 122,48 106,54 114,38 100,28 118,26"
          fill="#F97316"
        />

        <g transform="translate(232, 34)">
          <path
            d="M-38 14 h-14 c-8 0-12 6-12 14 c0 12 10 22 24 24"
            fill="none"
            stroke="#FACC15"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M38 14 h14 c8 0 12 6 12 14 c0 12-10 22-24 24"
            fill="none"
            stroke="#FACC15"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M-42 0 h84 v42 c0 28-18 50-42 56 c-24-6-42-28-42-56 Z"
            fill="url(#cupGold)"
          />
          <polygon
            points="0,18 6,34 23,34 10,44 15,60 0,50 -15,60 -10,44 -23,34 -6,34"
            fill="#FEF08A"
          />
          <rect x="-10" y="96" width="20" height="32" fill="#EAB308" />
          <rect x="-26" y="128" width="52" height="14" rx="4" fill="#FACC15" />
          <rect x="-36" y="142" width="72" height="16" rx="4" fill="#EAB308" />
        </g>
      </svg>
    </section>
  );
}

export function BrowseCatalogClient({
  basePath,
  title,
  subtitle,
  items,
  categories,
  activeCategory = "all",
  activeGroup,
  activeFilter = "all",
  activeSort,
  hasExplicitSort = false,
  minRating,
  searchQuery,
  typeFilter,
}: BrowseCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function updateFilter(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    // Normalize legacy featured/verified params when Filter by changes
    if ("filter" in updates) {
      params.delete("featured");
      params.delete("verified");
    }
    for (const [key, val] of Object.entries(updates)) {
      if (
        val === null ||
        val === "" ||
        val === "all" ||
        val === "false" ||
        val === "0"
      ) {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    }
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  function clearAllFilters() {
    if (basePath === "/search" && searchQuery) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push(basePath);
    }
  }

  const hasFilters =
    activeCategory !== "all" ||
    Boolean(activeGroup) ||
    activeFilter !== "all" ||
    minRating > 0 ||
    hasExplicitSort ||
    Boolean(typeFilter);

  const categoryGroups = React.useMemo(() => {
    const fallbackGroupMap: Record<string, string> = {
      communication: "Productivity",
      "developer-tools": "Productivity",
      education: "Productivity",
      tools: "Productivity",
      "workflow-planning": "Productivity",
      "art-design-ext": "Lifestyle",
      entertainment: "Lifestyle",
      games: "Lifestyle",
      household: "Lifestyle",
      "just-for-fun": "Lifestyle",
      "news-weather": "Lifestyle",
      shopping: "Lifestyle",
      "social-networking": "Lifestyle",
      travel: "Lifestyle",
      "well-being": "Lifestyle",
      accessibility: "Make Chrome Yours",
      "functionality-ui": "Make Chrome Yours",
      "privacy-security": "Make Chrome Yours",
    };
    const groups = new Map<string, CategorySummary[]>();
    for (const cat of categories) {
      const grp =
        cat.groupName ||
        (cat.type === "THEME"
          ? "Themes"
          : fallbackGroupMap[cat.slug] ?? "Productivity");
      const list = groups.get(grp) ?? [];
      list.push(cat);
      groups.set(grp, list);
    }
    return Array.from(groups.entries());
  }, [categories]);

  const showEditorialLanding =
    (basePath === "/extensions" || basePath === "/themes") && !hasFilters;

  const isThemesPage = basePath === "/themes";
  const darkThemeItems = items
    .filter((i) => i.category.slug === "dark-black")
    .slice(0, 4);
  const darkIds = new Set(darkThemeItems.map((i) => i.id));
  const otherThemesShelf = items.filter((i) => !darkIds.has(i.id)).slice(0, 4);

  const luckyShelf = isThemesPage ? darkThemeItems : items.slice(0, 4);
  const moreShelf = isThemesPage ? otherThemesShelf : items.slice(4, 8);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-4 pb-10">
      {/* Mobile Horizontal Category Strip */}
      <div className="lg:hidden mb-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => updateFilter({ category: null, group: null })}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              activeCategory === "all"
                ? "bg-[#c2e7ff] text-[#001d35]"
                : "bg-[#f1f3f4] text-[#1f1f1f]"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateFilter({ category: cat.slug, group: null })}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                activeCategory === cat.slug
                  ? "bg-[#c2e7ff] text-[#001d35]"
                  : "bg-[#f1f3f4] text-[#1f1f1f]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 items-start">
        {/* Left Pure Category Sidebar */}
        <aside className="hidden lg:block w-[205px] shrink-0">
          {basePath === "/search" && (
            <div className="space-y-2 pb-3 mb-3 border-b border-[#e1e3e1] px-3">
              <p className="text-[14px] font-medium text-[#1f1f1f]">
                Item Type
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { value: "all", label: "All" },
                  { value: "EXTENSION", label: "Extensions" },
                  { value: "THEME", label: "Themes" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      updateFilter({
                        type: opt.value === "all" ? null : opt.value,
                        category: null,
                      })
                    }
                    className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                      (typeFilter || "all") === opt.value
                        ? "bg-[#c2e7ff] text-[#001d35]"
                        : "bg-[#f1f3f4] text-[#444746] hover:bg-[#e1e3e1]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isThemesPage ? (
            <div className="space-y-0.5">
              {categories.map((cat) => {
                const isActive = activeCategory === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      updateFilter({ category: cat.slug, group: null })
                    }
                    className={`block w-full text-left rounded-full px-3.5 py-[7px] text-[13.5px] leading-5 transition cursor-pointer ${
                      isActive
                        ? "bg-[#c2e7ff] text-[#001d35] font-medium"
                        : "text-[#1f1f1f] hover:bg-[#f1f3f4] font-normal"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <div>
              {categoryGroups.map(([groupTitle, groupCats], groupIdx) => {
                const isGroupActive =
                  activeGroup === groupTitle && activeCategory === "all";
                return (
                  <React.Fragment key={groupTitle}>
                    {groupIdx > 0 && (
                      <hr className="border-t border-[#e1e3e1] my-2.5 mx-3" />
                    )}
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          updateFilter({
                            group:
                              basePath === "/extensions" ? groupTitle : null,
                            category: null,
                          })
                        }
                        className={`block w-full text-left rounded-full px-3.5 py-1.5 text-[14px] font-medium transition cursor-pointer ${
                          isGroupActive
                            ? "bg-[#c2e7ff] text-[#001d35]"
                            : "text-[#1f1f1f] hover:bg-[#f1f3f4]"
                        }`}
                      >
                        {groupTitle}
                      </button>
                      <div className="mt-0.5 space-y-0.5">
                        {groupCats.map((cat) => {
                          const isActive = activeCategory === cat.slug;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() =>
                                updateFilter({ category: cat.slug, group: null })
                              }
                              className={`block w-full text-left rounded-full px-3.5 py-[7px] text-[13.5px] leading-5 transition cursor-pointer ${
                                isActive
                                  ? "bg-[#c2e7ff] text-[#001d35] font-medium"
                                  : "text-[#1f1f1f] hover:bg-[#f1f3f4] font-normal"
                              }`}
                            >
                              {cat.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </aside>

        {/* Right Main Content Area */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {showEditorialLanding ? (
            <>
              {/* Big Page Heading */}
              <h1 className="text-[28px] sm:text-[32px] font-medium text-[#1f1f1f] tracking-tight">
                {title}
              </h1>

              {/* Hero Banner */}
              {isThemesPage ? (
                <ColorThemesBanner
                  onExploreCollection={() => updateFilter({ category: "colors" })}
                />
              ) : (
                <FavoritesTrophyBanner
                  onExploreCollection={() =>
                    updateFilter({ filter: "editors-choice" })
                  }
                />
              )}

              {/* Shelf 1 */}
              {luckyShelf.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-medium text-[#1f1f1f]">
                        {isThemesPage ? "Dark & black themes" : "Lucky, you might like"}
                      </h2>
                      {isThemesPage && (
                        <p className="text-sm text-[#5f6368] mt-0.5">
                          Darken your browser
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        isThemesPage
                          ? updateFilter({ category: "dark-black" })
                          : updateFilter({ sort: "popular" })
                      }
                      className="text-xs sm:text-sm font-medium text-[#0b57d0] hover:underline cursor-pointer shrink-0"
                    >
                      See more
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {luckyShelf.map((item) => (
                      <ItemCard key={item.id} item={item} />
                    ))}
                  </div>
                </section>
              )}

              {/* Shelf 2 */}
              {moreShelf.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-medium text-[#1f1f1f]">
                        {isThemesPage ? "Refresh your browser" : "Boost your workflow"}
                      </h2>
                      {isThemesPage && (
                        <p className="text-sm text-[#5f6368] mt-0.5">
                          Scenic gradients, artist palettes, and minimalist styles
                        </p>
                      )}
                    </div>
                    <Link
                      href={
                        isThemesPage
                          ? "/themes?sort=rating"
                          : "/extensions?category=workflow-planning"
                      }
                      className="text-xs sm:text-sm font-medium text-[#0b57d0] hover:underline shrink-0"
                    >
                      See more
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {moreShelf.map((item) => (
                      <ItemCard key={item.id} item={item} />
                    ))}
                  </div>
                </section>
              )}

              {/* Full Browsable Catalog Section */}
              {items.length > 8 && (
                <section className="space-y-4 pt-4 border-t border-[#f1f3f4]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-medium text-[#1f1f1f]">
                      Explore all {title.toLowerCase()}
                    </h2>
                    <FilterByDropdown
                      value={activeFilter}
                      onChange={(next) => updateFilter({ filter: next })}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {items.slice(8).map((item) => (
                      <ItemCard key={item.id} item={item} />
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : (
            <>
              {/* Category / Filtered / Search Header with Official Material 3 Filter by Pill */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-0.5">
                <div>
                  <h1 className="text-[28px] sm:text-[32px] font-semibold text-[#1f1f1f] tracking-tight">
                    {title}
                  </h1>
                  {basePath === "/search" && (
                    <p className="text-sm text-[#5f6368] mt-1">{subtitle}</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {hasExplicitSort && (
                    <select
                      value={activeSort}
                      onChange={(e) => updateFilter({ sort: e.target.value })}
                      aria-label="Sort items"
                      className="rounded-full border border-[#dadce0] bg-white px-4 py-2 text-xs font-medium text-[#1f1f1f] outline-none focus:border-[#0b57d0]"
                    >
                      <option value="featured">Sort: Featured</option>
                      <option value="popular">Sort: Most Users</option>
                      <option value="rating">Sort: Highest Rated</option>
                      <option value="newest">Sort: Recently Updated</option>
                    </select>
                  )}

                  <FilterByDropdown
                    value={activeFilter}
                    onChange={(next) => updateFilter({ filter: next })}
                  />
                </div>
              </div>

              {items.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[#dadce0] bg-[#f8f9fa] p-12 text-center space-y-3">
                  <p className="text-base font-semibold text-[#1f1f1f]">
                    No matching items found
                  </p>
                  <p className="text-sm text-[#5f6368] max-w-md mx-auto">
                    Try switching the &ldquo;Filter by&rdquo; dropdown to All or choosing another category.
                  </p>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0b57d0] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0842a0] transition cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {items.map((item) => (
                    <ItemCard key={item.id} item={item} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
