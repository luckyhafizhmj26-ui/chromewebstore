import React, { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getBrowseItems, getCategories } from "@/lib/catalog";
import { BrowseCatalogClient } from "@/components/BrowseCatalogClient";

export const metadata: Metadata = {
  title: "Chrome Web Store - Themes",
};

interface ThemesPageProps {
  searchParams: Promise<{
    category?: string;
    group?: string;
    filter?: string;
    sort?: string;
    minRating?: string;
    featured?: string;
    verified?: string;
  }>;
}

function ThemesSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8">
      <div className="h-24 rounded-2xl bg-[#f1f3f4] animate-pulse mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-3 h-80 rounded-2xl bg-[#f1f3f4] animate-pulse" />
        <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-64 rounded-2xl bg-[#f1f3f4] animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

async function ThemesContent({
  searchParams,
}: {
  searchParams: ThemesPageProps["searchParams"];
}) {
  await connection();
  const sp = await searchParams;
  const activeSort =
    sp.sort === "popular" || sp.sort === "rating" || sp.sort === "newest"
      ? sp.sort
      : "featured";
  const minRating = Number(sp.minRating || "0") || 0;

  const activeFilter =
    sp.filter === "private" ||
    sp.filter === "editors-choice" ||
    sp.filter === "established"
      ? sp.filter
      : sp.featured === "true"
        ? "editors-choice"
        : sp.verified === "true"
          ? "established"
          : "all";

  const [categories, items] = await Promise.all([
    getCategories("THEME"),
    getBrowseItems({
      type: "THEME",
      category: sp.category,
      group: sp.group,
      sort: activeSort,
      minRating,
      featuredOnly: activeFilter === "editors-choice",
      verifiedOnly: activeFilter === "established",
      privateOnly: activeFilter === "private",
    }),
  ]);

  const activeCategoryObj = categories.find((c) => c.slug === sp.category);

  return (
    <BrowseCatalogClient
      basePath="/themes"
      title={activeCategoryObj ? activeCategoryObj.name : "Themes"}
      subtitle={
        activeCategoryObj?.description ||
        "Personalize Chrome with minimalist dark modes, scenic horizons, and studio palettes."
      }
      items={items}
      categories={categories}
      activeCategory={sp.category || "all"}
      activeGroup={sp.group}
      activeFilter={activeFilter}
      activeSort={activeSort}
      hasExplicitSort={Boolean(sp.sort)}
      minRating={minRating}
    />
  );
}

export default function ThemesPage({ searchParams }: ThemesPageProps) {
  return (
    <Suspense fallback={<ThemesSkeleton />}>
      <ThemesContent searchParams={searchParams} />
    </Suspense>
  );
}
