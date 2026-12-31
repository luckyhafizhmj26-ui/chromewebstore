"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  PauseCircle,
  PlayCircle,
  Puzzle,
  Trash2,
} from "lucide-react";
import type { ItemCardData } from "@/lib/catalog";
import { ItemIcon } from "./ItemIcon";
import { useStore } from "./StoreContext";

interface InstalledItemRow extends ItemCardData {
  isEnabled: boolean;
}

export function InstalledClient({
  initialItems,
}: {
  initialItems: InstalledItemRow[];
}) {
  const { toggleInstall } = useStore();
  const [items, setItems] = useState<InstalledItemRow[]>(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleToggle(item: InstalledItemRow) {
    setBusyId(item.id);
    const res = await toggleInstall(item.slug, item.id, item.name, "toggle");
    if (res) {
      setItems((prev) =>
        prev.map((row) =>
          row.id === item.id ? { ...row, isEnabled: res.isEnabled } : row
        )
      );
    }
    setBusyId(null);
  }

  async function handleUninstall(item: InstalledItemRow) {
    setBusyId(item.id);
    const res = await toggleInstall(item.slug, item.id, item.name, "uninstall");
    if (res && !res.installed) {
      setItems((prev) => prev.filter((row) => row.id !== item.id));
    }
    setBusyId(null);
  }

  return (
    <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#e1e3e1]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1f1f1f]">
            My Extensions & Themes
          </h1>
          <p className="text-sm text-[#5f6368] mt-1">
            Manage installed Chrome Web Store items, toggle active state, or remove items.
          </p>
        </div>
        <Link
          href="/extensions"
          className="inline-flex items-center justify-center rounded-full bg-[#0b57d0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0842a0] transition"
        >
          Browse More Items
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#dadce0] bg-[#f8f9fa] p-12 text-center space-y-4">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#e8f0fe] text-[#0b57d0] flex items-center justify-center">
            <Puzzle className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <p className="text-lg font-semibold text-[#1f1f1f]">
              No extensions or themes installed yet
            </p>
            <p className="text-sm text-[#5f6368] max-w-md mx-auto">
              Open any item in the store and click &ldquo;Add to Chrome&rdquo; to
              manage it here.
            </p>
          </div>
          <div className="flex justify-center gap-3">
            <Link
              href="/extensions"
              className="rounded-full bg-[#0b57d0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0842a0]"
            >
              Explore Extensions
            </Link>
            <Link
              href="/themes"
              className="rounded-full border border-[#dadce0] bg-white px-5 py-2.5 text-sm font-semibold text-[#1f1f1f] hover:bg-[#f1f3f4]"
            >
              Explore Themes
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#e1e3e1] bg-white p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="flex items-start gap-4">
                <ItemIcon
                  iconName={item.iconName}
                  iconBg={item.iconBg}
                  size="md"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/item/${item.slug}`}
                      className="text-base font-bold text-[#1f1f1f] hover:text-[#0b57d0] truncate"
                    >
                      {item.name}
                    </Link>
                    <span className="text-[11px] font-mono text-[#5f6368]">
                      v{item.version}
                    </span>
                  </div>
                  <p className="text-xs text-[#5f6368]">
                    {item.type} • {item.category.name}
                  </p>
                  <p className="text-xs text-[#444746] line-clamp-2 pt-1">
                    {item.tagline}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#f1f3f4] flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleToggle(item)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                    item.isEnabled
                      ? "bg-[#e6f4ea] border-[#a8dab5] text-[#137333]"
                      : "bg-[#fef7e0] border-[#fde293] text-[#b06000]"
                  }`}
                >
                  {item.isEnabled ? (
                    <>
                      <PauseCircle className="w-3.5 h-3.5" />
                      Enabled
                    </>
                  ) : (
                    <>
                      <PlayCircle className="w-3.5 h-3.5" />
                      Paused
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/item/${item.slug}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[#dadce0] px-3 py-1.5 text-xs font-medium text-[#444746] hover:bg-[#f1f3f4]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Details
                  </Link>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleUninstall(item)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#f6aea9] px-3 py-1.5 text-xs font-semibold text-[#b3261e] hover:bg-[#fce8e6] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
