import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getCollectionBySlug } from "@/lib/catalog";
import { ItemCard } from "@/components/ItemCard";

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
}

const CHART_TABS = [
  { slug: "trending", label: "Trending" },
  { slug: "popular", label: "Popular" },
  { slug: "new-and-notable", label: "New and notable" },
];

function CollectionSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-10 pb-12 space-y-8">
      <div className="mx-auto max-w-md space-y-2 text-center">
        <div className="h-9 w-64 mx-auto rounded-xl bg-[#f1f3f4] animate-pulse" />
        <div className="h-5 w-44 mx-auto rounded-lg bg-[#f1f3f4] animate-pulse" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
          <div key={n} className="h-64 rounded-[20px] bg-[#f1f3f4] animate-pulse" />
        ))}
      </div>
    </div>
  );
}

async function CollectionContent({ params }: CollectionPageProps) {
  await connection();
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-9 pb-14 space-y-8">
      {/* Clean Centered Header matching chromewebstore.google.com/collection/... */}
      <header className="text-center space-y-2">
        <h1 className="text-[28px] sm:text-[32px] font-semibold text-[#1f1f1f] tracking-tight">
          {collection.title}
        </h1>
        <p className="text-sm text-[#444746]">{collection.subtitle}</p>

        {collection.isChart && (
          <div className="pt-3 flex flex-wrap items-center justify-center gap-2">
            {CHART_TABS.map((tab) => {
              const active = tab.slug === slug;
              return (
                <Link
                  key={tab.slug}
                  href={`/collection/${tab.slug}`}
                  className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition ${
                    active
                      ? "bg-[#c2e7ff] text-[#001d35]"
                      : "bg-[#f1f3f4] text-[#444746] hover:bg-[#e1e3e1]"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        )}
      </header>

      {/* 5-Column Collection Grid with App Icon + Title + Rating + 3-line Tagline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {collection.items.map((item) => (
          <ItemCard key={item.id} item={item} showIconRow />
        ))}
      </div>
    </div>
  );
}

export default function CollectionPage(props: CollectionPageProps) {
  return (
    <Suspense fallback={<CollectionSkeleton />}>
      <CollectionContent {...props} />
    </Suspense>
  );
}
