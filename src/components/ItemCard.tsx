"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Info, Star } from "lucide-react";
import type { ItemCardData } from "@/lib/catalog";
import { ItemIcon } from "./ItemIcon";
import { useStore } from "./StoreContext";

interface ItemCardProps {
  item: ItemCardData;
  showIconRow?: boolean;
}

export function ItemCard({ item, showIconRow = false }: ItemCardProps) {
  const { installedMap } = useStore();
  const isInstalled = item.id in installedMap;
  const thumbUrl = item.screenshots?.[0]?.imageUrl;

  return (
    <Link
      href={`/item/${item.slug}`}
      className="group flex flex-col rounded-[20px] bg-[#f0f4f9] hover:bg-[#e8edf5] hover:shadow-sm p-3 transition duration-200"
    >
      {/* Promo / Preview Image Area matching Chrome Web Store cards */}
      <div
        style={{ background: item.bannerGradient }}
        className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-white mb-3"
      >
        {thumbUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={thumbUrl}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ItemIcon iconName={item.iconName} iconBg={item.iconBg} size="md" />
          </div>
        )}

        {isInstalled && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-[#e6f4ea]/95 backdrop-blur-xs px-2 py-0.5 text-[10px] font-semibold text-[#137333] shadow-xs">
            <CheckCircle2 className="w-3 h-3" />
            Added
          </span>
        )}
      </div>

      {/* Title, Optional App Icon Row (Collection view), Rating + (i), & Description */}
      {showIconRow ? (
        <div className="px-0.5 flex-1 flex flex-col gap-2.5">
          <div className="flex items-center gap-3">
            <ItemIcon
              iconName={item.iconName}
              iconBg={item.iconBg}
              size="sm"
              className="w-11 h-11 rounded-xl"
            />
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-medium text-[#1f1f1f] group-hover:text-[#0b57d0] line-clamp-1 transition">
                {item.name}
              </h3>
              <div className="mt-0.5 flex items-center gap-1 text-xs text-[#1f1f1f]">
                <span className="font-medium">
                  {item.ratingCount > 0 ? item.avgRating.toFixed(1) : "New"}
                </span>
                <Star className="w-3 h-3 fill-[#1f1f1f] text-[#1f1f1f]" />
                <Info className="w-3 h-3 text-[#5f6368] ml-0.5" aria-hidden="true" />
              </div>
            </div>
          </div>

          <p className="text-xs text-[#444746] line-clamp-3 leading-relaxed">
            {item.tagline}
          </p>
        </div>
      ) : (
        <div className="px-0.5 flex-1 flex flex-col gap-1">
          <h3 className="text-[15px] font-medium text-[#1f1f1f] group-hover:text-[#0b57d0] line-clamp-1 transition">
            {item.name}
          </h3>

          <div className="flex items-center gap-1 text-xs text-[#1f1f1f]">
            <span className="font-medium">
              {item.ratingCount > 0 ? item.avgRating.toFixed(1) : "New"}
            </span>
            <Star className="w-3 h-3 fill-[#1f1f1f] text-[#1f1f1f]" />
            <Info className="w-3 h-3 text-[#5f6368] ml-0.5" aria-hidden="true" />
          </div>

          <p className="mt-1 text-xs text-[#444746] line-clamp-2 leading-relaxed">
            {item.tagline}
          </p>
        </div>
      )}
    </Link>
  );
}
