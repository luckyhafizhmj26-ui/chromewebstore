import React, { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  Accessibility,
  Brush,
  Clapperboard,
  Info,
  ShoppingBag,
  Star,
  Wrench,
} from "lucide-react";
import { getDiscoverData, type ItemCardData } from "@/lib/catalog";
import { HeroCarousel } from "@/components/HeroCarousel";
import { ItemCard } from "@/components/ItemCard";
import { ItemIcon } from "@/components/ItemIcon";

const TOP_CATEGORIES = [
  {
    name: "Shopping",
    href: "/extensions?category=shopping",
    cardBg: "#dce4f7",
    circleBg: "#b6c7ee",
    icon: "shopping",
  },
  {
    name: "Entertainment",
    href: "/extensions?category=entertainment",
    cardBg: "#eceeef",
    circleBg: "#d8dcdf",
    icon: "entertainment",
  },
  {
    name: "Tools",
    href: "/extensions?category=tools",
    cardBg: "#d7edff",
    circleBg: "#8ac7f7",
    icon: "tools",
  },
  {
    name: "Art & Design",
    href: "/extensions?category=art-design-ext",
    cardBg: "#d7f3de",
    circleBg: "#80d998",
    icon: "art",
  },
  {
    name: "Accessibility",
    href: "/extensions?category=accessibility",
    cardBg: "#eceeef",
    circleBg: "#c8cdd1",
    icon: "accessibility",
  },
] as const;

function TopCategoryIcon({
  kind,
}: {
  kind: (typeof TOP_CATEGORIES)[number]["icon"];
}) {
  switch (kind) {
    case "shopping":
      return (
        <ShoppingBag className="w-[18px] h-[18px] text-[#1f1f1f]" strokeWidth={1.9} />
      );
    case "entertainment":
      return (
        <Clapperboard className="w-[18px] h-[18px] text-[#1f1f1f]" strokeWidth={1.9} />
      );
    case "tools":
      return (
        <Wrench className="w-[18px] h-[18px] text-[#1f1f1f]" strokeWidth={1.9} />
      );
    case "art":
      return (
        <Brush className="w-[18px] h-[18px] text-[#1f1f1f]" strokeWidth={1.9} />
      );
    case "accessibility":
      return (
        <Accessibility className="w-[18px] h-[18px] text-[#1f1f1f]" strokeWidth={1.9} />
      );
  }
}

function TopChartsColumn({
  title,
  items,
  seeMoreHref,
}: {
  title: string;
  items: ItemCardData[];
  seeMoreHref: string;
}) {
  return (
    <div className="rounded-2xl bg-[linear-gradient(180deg,#f7fafe_0%,#f0f4f9_22%,#edf2f8_100%)] px-6 pt-7 pb-6 min-h-[408px] flex flex-col justify-between">
      <div>
        <h3 className="text-[20px] font-normal text-[#1f1f1f] leading-7 mb-5">
          {title}
        </h3>

        <div className="space-y-2">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/item/${item.slug}`}
              className="group flex items-center gap-5 rounded-xl px-2.5 py-2.5 -mx-2.5 hover:bg-[#e2e7eb] transition"
            >
              <ItemIcon
                iconName={item.iconName}
                iconBg={item.iconBg}
                size="md"
                className="w-12 h-12 rounded-xl"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium text-[#1f1f1f] group-hover:text-[#0b57d0] truncate leading-snug transition">
                  {item.name}
                </p>
                <p className="text-xs text-[#444746] truncate mt-0.5">
                  {item.category.name}
                </p>
                <div className="flex items-center gap-1 text-xs text-[#1f1f1f] mt-1">
                  <span className="font-medium">
                    {item.ratingCount > 0 ? item.avgRating.toFixed(1) : "New"}
                  </span>
                  <Star className="w-3 h-3 fill-[#1f1f1f] text-[#1f1f1f]" />
                  <Info className="w-3 h-3 text-[#5f6368] ml-0.5" aria-hidden="true" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="pt-5">
        <Link
          href={seeMoreHref}
          className="text-[13px] font-medium text-[#0b57d0] hover:underline"
        >
          See more
        </Link>
      </div>
    </div>
  );
}

function EclipseBanner() {
  return (
    <section className="relative rounded-[28px] bg-[#202124] overflow-hidden text-white min-h-[212px] sm:min-h-[238px] flex items-center">
      <div className="relative z-10 px-7 py-8 sm:px-12 sm:py-10 max-w-lg space-y-2.5">
        <h2 className="text-[24px] sm:text-[28px] font-[620] tracking-tight text-white">
          Eclipse your screen
        </h2>
        <p className="text-sm text-[#e8eaed] leading-relaxed">
          Dim the lights with our dark mode selections
        </p>
        <div className="pt-3">
          <Link
            href="/collection/eclipse-your-screen"
            className="inline-flex items-center justify-center rounded-full border border-[#8e918f] px-5 py-2 text-xs sm:text-sm font-medium text-[#e8eaed] hover:bg-white/10 transition"
          >
            See collection
          </Link>
        </div>
      </div>

      {/* Right Night Sky Arch flush with bottom edge (no bottom gap) */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute right-10 lg:right-16 bottom-0 w-[340px] h-[202px] rounded-t-[170px] bg-[#0b0c0e] overflow-hidden pointer-events-none select-none"
      >
        <svg viewBox="0 0 340 202" className="w-full h-full">
          {/* Four-point stars */}
          <path
            d="M84 44 Q86 58 100 60 Q86 62 84 76 Q82 62 68 60 Q82 58 84 44 Z"
            fill="#ffffff"
          />
          <path
            d="M158 82 Q160 98 176 100 Q160 102 158 118 Q156 102 140 100 Q156 98 158 82 Z"
            fill="#ffffff"
          />
          <path
            d="M108 134 Q110 148 124 150 Q110 152 108 166 Q106 152 92 150 Q106 148 108 134 Z"
            fill="#ffffff"
          />
          <circle cx="280" cy="48" r="2.5" fill="#ffffff" opacity="0.7" />
          <circle cx="62" cy="122" r="2" fill="#ffffff" opacity="0.6" />
          {/* Bright Crescent Moon */}
          <path
            d="M236 34 A56 56 0 1 0 290 128 A44 44 0 1 1 236 34 Z"
            fill="#ffffff"
          />
        </svg>
      </div>
    </section>
  );
}

function DiscoverSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-4 pb-10 space-y-8">
      <div className="h-[300px] rounded-3xl bg-[#f1f3f4] animate-pulse" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="h-[72px] rounded-2xl bg-[#f1f3f4] animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="h-52 rounded-2xl bg-[#f1f3f4] animate-pulse" />
        ))}
      </div>
    </div>
  );
}

async function DiscoverContent() {
  await connection();
  const { collections, featuredSpotlight, topCharts } = await getDiscoverData();

  const recommendedCollection = collections.find((c) => c.slug === "recommended");
  const extendCollection = collections.find((c) => c.slug === "extend-your-browser");
  const classroomCollection = collections.find((c) => c.slug === "transform-your-classroom");

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-4 pb-6 space-y-9">
      {/* Hero Spotlight Carousel */}
      <HeroCarousel spotlightItems={featuredSpotlight} />

      {/* Top categories */}
      <section className="space-y-6">
        <h2 className="text-[26px] sm:text-[28px] font-[620] text-[#1f1f1f] tracking-tight">
          Top categories
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {TOP_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={cat.href}
              style={{ backgroundColor: cat.cardBg }}
              className="group flex items-center justify-between gap-3 rounded-2xl px-5 py-4 hover:brightness-95 hover:shadow-xs transition duration-150"
            >
              <span className="text-[15px] font-medium text-[#1f1f1f] truncate">
                {cat.name}
              </span>
              <span
                style={{ backgroundColor: cat.circleBg }}
                className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform"
              >
                <TopCategoryIcon kind={cat.icon} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recommended for you */}
      {recommendedCollection && (
        <section className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[26px] sm:text-[28px] font-[620] text-[#1f1f1f] tracking-tight">
              {recommendedCollection.title}
            </h2>

            <Link
              href={`/collection/${recommendedCollection.slug}`}
              className="text-xs sm:text-sm font-medium text-[#0b57d0] hover:underline shrink-0"
            >
              See more
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {recommendedCollection.items.slice(0, 5).map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Top charts (3-column widget: Trending | Popular | New and notable) */}
      <section className="space-y-6">
        <h2 className="text-[26px] sm:text-[28px] font-[620] text-[#1f1f1f] tracking-tight">
          Top charts
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TopChartsColumn
            title="Trending"
            items={topCharts.trending}
            seeMoreHref="/collection/trending"
          />
          <TopChartsColumn
            title="Popular"
            items={topCharts.popular}
            seeMoreHref="/collection/popular"
          />
          <TopChartsColumn
            title="New and notable"
            items={topCharts.newAndNotable}
            seeMoreHref="/collection/new-and-notable"
          />
        </div>
      </section>

      {/* Extend your browser (5-card shelf with subtitle + See more) */}
      {extendCollection && (
        <section className="space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[26px] sm:text-[28px] font-[620] text-[#1f1f1f] tracking-tight">
                {extendCollection.title}
              </h2>
              <p className="text-sm text-[#444746] mt-1">
                {extendCollection.subtitle}
              </p>
            </div>

            <Link
              href={`/collection/${extendCollection.slug}`}
              className="pt-2 text-xs sm:text-sm font-medium text-[#0b57d0] hover:underline shrink-0"
            >
              See more
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {extendCollection.items.slice(0, 5).map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Eclipse your screen Dark Mode Banner */}
      <EclipseBanner />

      {/* Transform your classroom (bottom-most shelf above footer) */}
      {classroomCollection && (
        <section className="space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[26px] sm:text-[28px] font-[620] text-[#1f1f1f] tracking-tight">
                {classroomCollection.title}
              </h2>
              <p className="text-sm text-[#444746] mt-1">
                {classroomCollection.subtitle}
              </p>
            </div>

            <Link
              href={`/collection/${classroomCollection.slug}`}
              className="pt-2 text-xs sm:text-sm font-medium text-[#0b57d0] hover:underline shrink-0"
            >
              See more
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {classroomCollection.items.slice(0, 5).map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<DiscoverSkeleton />}>
      <DiscoverContent />
    </Suspense>
  );
}
