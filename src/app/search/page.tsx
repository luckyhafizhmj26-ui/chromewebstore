import React, { Suspense } from "react";
import { connection } from "next/server";
import { getBrowseItems, getCategories } from "@/lib/catalog";
import { BrowseCatalogClient } from "@/components/BrowseCatalogClient";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    type?: string;
    category?: string;
    filter?: string;
    sort?: string;
    minRating?: string;
    featured?: string;
    verified?: string;
  }>;
}

function SearchSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8">
      <div className="h-24 rounded-2xl bg-[#f1f3f4] animate-pulse mb-6" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="h-48 rounded-2xl bg-[#f1f3f4] animate-pulse" />
        ))}
      </div>
    </div>
  );
}

async function SearchContent({
  searchParams,
}: {
  searchParams: SearchPageProps["searchParams"];
}) {
  await connection();
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const typeFilter =
    sp.type === "EXTENSION" || sp.type === "THEME" ? sp.type : undefined;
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
    getCategories(typeFilter),
    getBrowseItems({
      q,
      type: typeFilter,
      category: sp.category,
      sort: activeSort,
      minRating,
      featuredOnly: activeFilter === "editors-choice",
      verifiedOnly: activeFilter === "established",
      privateOnly: activeFilter === "private",
    }),
  ]);

  return (
    <BrowseCatalogClient
      basePath="/search"
      title={q ? `Search results for "${q}"` : "Search Chrome Web Store"}
      subtitle={
        q
          ? "Matching extensions and themes across titles, descriptions, categories, and publishers."
          : "Browse the entire Chrome Web Store catalog."
      }
      items={items}
      categories={categories}
      activeCategory={sp.category || "all"}
      activeFilter={activeFilter}
      activeSort={activeSort}
      hasExplicitSort={Boolean(sp.sort)}
      minRating={minRating}
      searchQuery={q}
      typeFilter={typeFilter}
    />
  );
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <SearchContent searchParams={searchParams} />
    </Suspense>
  );
}
