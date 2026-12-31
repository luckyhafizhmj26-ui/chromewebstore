"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { ItemCardData } from "@/lib/catalog";
import { ItemIcon } from "./ItemIcon";

interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  bgColor: string;
  patternColor: string;
  items: ItemCardData[];
}

export function HeroCarousel({
  spotlightItems,
}: {
  spotlightItems: ItemCardData[];
}) {
  const [activeIndex, setActiveIndex] = useState(1); // Start on slide 2 ("Every day is Earth Day") or cycle all 4
  const [paused, setPaused] = useState(false);

  const extensionsOnly = spotlightItems.filter((i) => i.type === "EXTENSION");
  const themesOnly = spotlightItems.filter((i) => i.type === "THEME");

  const padToSix = (primary: ItemCardData[]) => {
    const combined = [...primary];
    for (const item of spotlightItems) {
      if (combined.length >= 6) break;
      if (!combined.some((x) => x.id === item.id)) {
        combined.push(item);
      }
    }
    return combined.slice(0, 6);
  };

  const slides: HeroSlide[] = [
    {
      id: "ai-essentials",
      title: "Work smarter with AI & Workflow",
      subtitle: "Write clearer, summarize meetings, and automate tasks in Chrome",
      ctaLabel: "See collection",
      ctaHref: "/collection/ai-essentials",
      bgColor: "#d3e3fd",
      patternColor: "#b8d0fb",
      items: padToSix(extensionsOnly),
    },
    {
      id: "earth-day",
      title: "Every day is Earth Day",
      subtitle: "Plant trees, shop sustainably, and more",
      ctaLabel: "See collection",
      ctaHref: "/collection/recommended",
      bgColor: "#6be0a9",
      patternColor: "#80e6b7",
      items: padToSix(spotlightItems),
    },
    {
      id: "color-themes",
      title: "Color themes by Chrome",
      subtitle: "With love from the Chrome team ♥",
      ctaLabel: "See collection",
      ctaHref: "/themes?category=colors",
      bgColor: "#fcf0d8",
      patternColor: "#f5e3be",
      items: padToSix(themesOnly),
    },
    {
      id: "dev-favorites",
      title: "Developer Tools Favorites",
      subtitle: "Inspect layouts, debug APIs, and build faster right in Chrome",
      ctaLabel: "See collection",
      ctaHref: "/extensions?category=developer-tools",
      bgColor: "#e8def8",
      patternColor: "#d9c8f4",
      items: padToSix(extensionsOnly.slice().reverse()),
    },
  ];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const current = slides[activeIndex];

  return (
    <section
      style={{ backgroundColor: current.bgColor }}
      className="relative rounded-3xl overflow-hidden min-h-[290px] sm:min-h-[316px] flex flex-col items-center justify-center px-6 py-9 sm:py-11 text-[#1f1f1f] transition-colors duration-300"
    >
      {/* Subtle Background Puzzle Silhouette Pattern matching chromewebstore.google.com */}
      <svg
        viewBox="0 0 1200 320"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
      >
        <g fill={current.patternColor}>
          {/* Left puzzle shapes */}
          <path d="M-20 40 h140 v60 a28 28 0 1 1 0 56 v60 h-140 z" opacity="0.7" />
          <circle cx="165" cy="60" r="42" opacity="0.55" />
          <rect x="38" y="210" width="130" height="120" rx="18" opacity="0.6" />
          {/* Center-bottom subtle arches */}
          <circle cx="380" cy="295" r="76" opacity="0.65" />
          <circle cx="790" cy="285" r="88" opacity="0.65" />
          {/* Right puzzle shapes */}
          <path d="M980 20 h240 v260 h-240 v-70 a34 34 0 1 0 0 -68 z" opacity="0.65" />
          <circle cx="950" cy="110" r="46" opacity="0.5" />
          <rect x="860" y="180" width="120" height="140" rx="22" opacity="0.45" />
        </g>
      </svg>

      {/* Centered Content */}
      <div className="relative z-10 max-w-3xl mx-auto text-center space-y-3">
        <h1 className="text-[26px] sm:text-[34px] font-semibold tracking-tight text-[#1f1f1f] leading-tight">
          {current.title}
        </h1>
        <p className="text-sm sm:text-[15px] text-[#1f1f1f]/85">
          {current.subtitle}
        </p>

        {/* Centered App Icon Tiles Row */}
        <div className="pt-4 pb-3 flex flex-wrap items-center justify-center gap-3.5 sm:gap-5">
          {current.items.map((item) => (
            <Link
              key={item.id}
              href={`/item/${item.slug}`}
              title={item.name}
              className="group transition-transform duration-200 hover:-translate-y-1 focus:outline-none"
            >
              <ItemIcon
                iconName={item.iconName}
                iconBg={item.iconBg}
                size="md"
                className="w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-[18px] shadow-md ring-2 ring-white/70 group-hover:shadow-lg transition"
              />
            </Link>
          ))}
        </div>

        {/* Centered Outline Pill Button */}
        <div className="pt-1">
          <Link
            href={current.ctaHref}
            className="inline-flex items-center justify-center rounded-full border border-[#3c4043] px-5 py-2 text-xs sm:text-sm font-medium text-[#1f1f1f] hover:bg-black/5 transition"
          >
            {current.ctaLabel}
          </Link>
        </div>
      </div>

      {/* Bottom-Right Minimal Carousel Controls: < 2 / 4 > || */}
      <div className="relative z-10 md:absolute md:right-6 md:bottom-4 mt-6 md:mt-0 flex items-center gap-2 text-xs font-medium text-[#1f1f1f]">
        <button
          type="button"
          onClick={() =>
            setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
          }
          aria-label="Previous spotlight"
          className="rounded-full p-1.5 hover:bg-black/10 transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <span className="tabular-nums px-1">
          {activeIndex + 1} / {slides.length}
        </span>

        <button
          type="button"
          onClick={() =>
            setActiveIndex((prev) => (prev + 1) % slides.length)
          }
          aria-label="Next spotlight"
          className="rounded-full p-1.5 hover:bg-black/10 transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={paused ? "Play carousel" : "Pause carousel"}
          className="rounded-full p-1.5 hover:bg-black/10 transition cursor-pointer ml-0.5"
        >
          {paused ? (
            <Play className="w-3.5 h-3.5 fill-current" />
          ) : (
            <Pause className="w-3.5 h-3.5 fill-current" />
          )}
        </button>
      </div>
    </section>
  );
}
