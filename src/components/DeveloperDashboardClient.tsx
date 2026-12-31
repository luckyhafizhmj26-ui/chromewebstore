"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Code2,
  Edit3,
  ExternalLink,
  Eye,
  Plus,
  Rocket,
  ShieldCheck,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { useStore } from "./StoreContext";
import { ItemIcon } from "./ItemIcon";
import { formatDateShort, formatUserCount } from "@/lib/utils";
import type { CategorySummary } from "./BrowseCatalogClient";

interface DeveloperItemRow {
  id: string;
  slug: string;
  name: string;
  type: string;
  tagline: string;
  iconBg: string;
  iconName: string;
  version: string;
  status: string;
  installCount: number;
  avgRating: number;
  ratingCount: number;
  updatedAt: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
}

const ACCENT_SWATCHES = [
  "#0b57d0",
  "#137333",
  "#7c3aed",
  "#e11d48",
  "#d97706",
  "#0284c7",
  "#1e293b",
];

const ICON_OPTIONS = [
  "Puzzle",
  "Sparkles",
  "Code2",
  "ShieldCheck",
  "Layers",
  "Braces",
  "Terminal",
  "Timer",
  "ShoppingBag",
  "MessageSquare",
  "Gamepad2",
  "Moon",
  "Palette",
  "Mountain",
  "Zap",
];

const PERMISSION_PRESETS = [
  {
    name: "activeTab",
    level: "Low" as const,
    description: "Grants temporary access to the active tab when invoked.",
  },
  {
    name: "storage",
    level: "Low" as const,
    description: "Stores settings and user preferences locally in Chrome.",
  },
  {
    name: "scripting",
    level: "Medium" as const,
    description: "Runs extension UI overlays on the active web page.",
  },
  {
    name: "tabs",
    level: "Medium" as const,
    description: "Reads open tab URLs and titles for workspace grouping.",
  },
  {
    name: "notifications",
    level: "Low" as const,
    description: "Shows Chrome desktop notifications for alerts.",
  },
];

export function DeveloperDashboardClient({
  categories,
}: {
  categories: CategorySummary[];
}) {
  const { user, loadingUser, openAuthModal, refreshSession, showToast } =
    useStore();

  const [items, setItems] = useState<DeveloperItemRow[]>([]);
  const [loadedForUserId, setLoadedForUserId] = useState<string | null>(null);

  // Upgrade to developer state
  const [pubName, setPubName] = useState("");
  const [pubWebsite, setPubWebsite] = useState("");
  const [upgrading, setUpgrading] = useState(false);

  // Create form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [itemType, setItemType] = useState<"EXTENSION" | "THEME">("EXTENSION");
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(
    () => categories.find((c) => c.type === "EXTENSION")?.id ?? ""
  );
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [version, setVersion] = useState("1.0.0");
  const [sizeLabel, setSizeLabel] = useState("1.1 MiB");
  const [accentColor, setAccentColor] = useState("#0b57d0");
  const [iconName, setIconName] = useState("Sparkles");
  const [selectedPerms, setSelectedPerms] = useState<string[]>([
    "activeTab",
    "storage",
  ]);
  const [submitting, setSubmitting] = useState(false);

  // Release update modal state
  const [editingItem, setEditingItem] = useState<DeveloperItemRow | null>(null);
  const [nextVersion, setNextVersion] = useState("");
  const [changelog, setChangelog] = useState("");
  const [editTagline, setEditTagline] = useState("");

  const filteredCategories = categories.filter((c) => c.type === itemType);
  const effectiveCategoryId = filteredCategories.some((c) => c.id === categoryId)
    ? categoryId
    : (filteredCategories[0]?.id ?? "");

  const isDeveloper = Boolean(
    user && (user.role === "DEVELOPER" || user.role === "ADMIN")
  );
  const loadingItems = Boolean(isDeveloper && user && loadedForUserId !== user.id);

  const loadDeveloperItems = useCallback(async () => {
    if (!user || (user.role !== "DEVELOPER" && user.role !== "ADMIN")) return;
    try {
      const res = await fetch("/api/items?developerOnly=true", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as { items: DeveloperItemRow[] };
      setItems(data.items);
    } finally {
      setLoadedForUserId(user.id);
    }
  }, [user]);

  useEffect(() => {
    if (!user || (user.role !== "DEVELOPER" && user.role !== "ADMIN")) return;
    let active = true;
    fetch("/api/items?developerOnly=true", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items: DeveloperItemRow[] } | null) => {
        if (!active || !data) return;
        setItems(data.items);
      })
      .finally(() => {
        if (active) setLoadedForUserId(user.id);
      });
    return () => {
      active = false;
    };
  }, [user]);

  async function handleUpgradeDeveloper(e: React.FormEvent) {
    e.preventDefault();
    setUpgrading(true);
    try {
      const res = await fetch("/api/auth/upgrade-developer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publisherName: pubName,
          websiteUrl: pubWebsite,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not enable developer mode", "info");
        return;
      }
      await refreshSession();
      showToast("Developer account activated!", "success");
    } finally {
      setUpgrading(false);
    }
  }

  async function handleCreateItem(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const permissions =
        itemType === "THEME"
          ? []
          : PERMISSION_PRESETS.filter((p) => selectedPerms.includes(p.name));

      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: itemType,
          name,
          categoryId: effectiveCategoryId,
          tagline,
          description,
          version,
          sizeLabel,
          accentColor,
          iconName,
          permissions,
          status: "PUBLISHED",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to publish item", "info");
        return;
      }

      setName("");
      setTagline("");
      setDescription("");
      setVersion("1.0.0");
      setShowCreateForm(false);
      await loadDeveloperItems();
      showToast(`"${data.item.name}" is now live in the store!`, "success");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(item: DeveloperItemRow) {
    const nextStatus = item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/items/${item.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await loadDeveloperItems();
      showToast(
        nextStatus === "PUBLISHED"
          ? `"${item.name}" published`
          : `"${item.name}" moved to Draft`,
        "info"
      );
    }
  }

  async function handleDeleteItem(item: DeveloperItemRow) {
    const res = await fetch(`/api/items/${item.slug}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      showToast(`Deleted "${item.name}"`, "info");
    }
  }

  async function handleSaveRelease(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    const res = await fetch(`/api/items/${editingItem.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tagline: editTagline || undefined,
        newVersion: nextVersion || undefined,
        changelog: changelog || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Failed to update release", "info");
      return;
    }
    setEditingItem(null);
    await loadDeveloperItems();
    showToast("Listing updated!", "success");
  }

  if (loadingUser) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12">
        <div className="h-40 rounded-3xl bg-[#f1f3f4] animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-5">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-[#e8f0fe] text-[#0b57d0] flex items-center justify-center">
          <Code2 className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1f1f1f]">
          Chrome Web Store Developer Dashboard
        </h1>
        <p className="text-sm sm:text-base text-[#5f6368]">
          Publish extensions or themes, manage Manifest V3 versions, and inspect
          install analytics. Sign in or use our 1-click Demo Developer account.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => openAuthModal("login")}
            className="rounded-full bg-[#0b57d0] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0842a0] transition cursor-pointer"
          >
            Sign in / Quick Demo Developer
          </button>
          <button
            type="button"
            onClick={() => openAuthModal("register")}
            className="rounded-full border border-[#dadce0] px-6 py-2.5 text-sm font-semibold text-[#1f1f1f] hover:bg-[#f1f3f4] transition cursor-pointer"
          >
            Create Developer Account
          </button>
        </div>
      </div>
    );
  }

  if (user.role !== "DEVELOPER" && user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <div className="rounded-3xl border border-[#e1e3e1] bg-white p-8 space-y-5 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#e8f0fe] text-[#0b57d0] flex items-center justify-center">
            <Rocket className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#1f1f1f]">
              Activate Developer Publisher Profile
            </h1>
            <p className="text-sm text-[#5f6368] mt-1">
              You are currently signed in as <strong>{user.name}</strong> (Standard
              User). Add a publisher name to start uploading extensions and themes.
            </p>
          </div>
          <form onSubmit={handleUpgradeDeveloper} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#444746] mb-1">
                Publisher / Studio Name
              </label>
              <input
                type="text"
                required
                value={pubName}
                onChange={(e) => setPubName(e.target.value)}
                placeholder="e.g. Garuda Web Labs"
                className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b57d0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#444746] mb-1">
                Publisher Website (Optional)
              </label>
              <input
                type="url"
                value={pubWebsite}
                onChange={(e) => setPubWebsite(e.target.value)}
                placeholder="https://yourstudio.example.com"
                className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b57d0]"
              />
            </div>
            <button
              type="submit"
              disabled={upgrading}
              className="w-full rounded-full bg-[#0b57d0] py-2.5 text-sm font-semibold text-white hover:bg-[#0842a0] disabled:opacity-60 cursor-pointer"
            >
              {upgrading ? "Activating..." : "Activate Developer Access"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalInstalls = items.reduce((sum, i) => sum + i.installCount, 0);
  const ratedItems = items.filter((i) => i.ratingCount > 0);
  const avgStoreRating =
    ratedItems.length > 0
      ? (
          ratedItems.reduce((sum, i) => sum + i.avgRating, 0) / ratedItems.length
        ).toFixed(1)
      : "—";
  const totalReviews = items.reduce((sum, i) => sum + i.ratingCount, 0);

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#e1e3e1]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1f1f1f]">
              Developer Dashboard
            </h1>
            {user.isVerifiedPublisher && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f0fe] px-3 py-1 text-xs font-semibold text-[#0b57d0]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Publisher
              </span>
            )}
          </div>
          <p className="text-sm text-[#5f6368] mt-1">
            Publisher: <strong>{user.publisherName || user.name}</strong> ({user.email})
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-full bg-[#0b57d0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0842a0] shadow-xs transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {showCreateForm ? "Close Form" : "New Item"}
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#e1e3e1] bg-white p-5">
          <p className="text-xs font-medium text-[#5f6368]">Your Items</p>
          <p className="text-2xl font-bold text-[#1f1f1f] mt-1">{items.length}</p>
        </div>
        <div className="rounded-2xl border border-[#e1e3e1] bg-white p-5">
          <p className="text-xs font-medium text-[#5f6368] flex items-center gap-1">
            <Users className="w-3.5 h-3.5" /> Active Installs
          </p>
          <p className="text-2xl font-bold text-[#1f1f1f] mt-1">
            {formatUserCount(totalInstalls)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e1e3e1] bg-white p-5">
          <p className="text-xs font-medium text-[#5f6368] flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-[#fbbc04]" /> Average Rating
          </p>
          <p className="text-2xl font-bold text-[#1f1f1f] mt-1">{avgStoreRating}</p>
        </div>
        <div className="rounded-2xl border border-[#e1e3e1] bg-white p-5">
          <p className="text-xs font-medium text-[#5f6368]">Total Reviews</p>
          <p className="text-2xl font-bold text-[#1f1f1f] mt-1">{totalReviews}</p>
        </div>
      </div>

      {/* Create New Item Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateItem}
          className="rounded-3xl border border-[#c2e7ff] bg-[#f8fbff] p-6 sm:p-8 space-y-6 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#1f1f1f]">
                Submit New Extension or Theme
              </h2>
              <p className="text-xs text-[#5f6368]">
                Auto-generates Manifest V3 metadata, privacy disclosure, and preview screenshots
              </p>
            </div>
            <div className="inline-flex rounded-full bg-white border border-[#dadce0] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setItemType("EXTENSION")}
                className={`rounded-full px-4 py-1.5 transition cursor-pointer ${
                  itemType === "EXTENSION"
                    ? "bg-[#0b57d0] text-white"
                    : "text-[#444746]"
                }`}
              >
                Extension
              </button>
              <button
                type="button"
                onClick={() => setItemType("THEME")}
                className={`rounded-full px-4 py-1.5 transition cursor-pointer ${
                  itemType === "THEME"
                    ? "bg-[#0b57d0] text-white"
                    : "text-[#444746]"
                }`}
              >
                Theme
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#444746] mb-1">
                Item Name
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. QuickTab Notes"
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0b57d0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#444746] mb-1">
                Category
              </label>
              <select
                value={effectiveCategoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0b57d0]"
              >
                {filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#444746] mb-1">
                Short Tagline (shown on cards)
              </label>
              <input
                type="text"
                required
                minLength={10}
                maxLength={160}
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Instant sticky notes pinned to any website domain."
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0b57d0]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#444746] mb-1">
                Full Overview Description
              </label>
              <textarea
                rows={4}
                required
                minLength={20}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe features, keyboard shortcuts, and privacy highlights..."
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0b57d0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#444746] mb-1">
                Version
              </label>
              <input
                type="text"
                required
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="1.0.0"
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0b57d0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#444746] mb-1">
                Package Size Label
              </label>
              <input
                type="text"
                value={sizeLabel}
                onChange={(e) => setSizeLabel(e.target.value)}
                placeholder="1.1 MiB"
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0b57d0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#444746] mb-1.5">
                Icon & Accent Color
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {ACCENT_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setAccentColor(hex)}
                    style={{ backgroundColor: hex }}
                    className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                      accentColor === hex
                        ? "border-[#1f1f1f] scale-110"
                        : "border-white"
                    }`}
                    aria-label={`Select color ${hex}`}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#444746] mb-1.5">
                Icon Symbol
              </label>
              <select
                value={iconName}
                onChange={(e) => setIconName(e.target.value)}
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#0b57d0]"
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {itemType === "EXTENSION" && (
            <div>
              <label className="block text-xs font-semibold text-[#444746] mb-2">
                Manifest V3 Permissions
              </label>
              <div className="flex flex-wrap gap-2">
                {PERMISSION_PRESETS.map((perm) => {
                  const checked = selectedPerms.includes(perm.name);
                  return (
                    <button
                      key={perm.name}
                      type="button"
                      onClick={() =>
                        setSelectedPerms((prev) =>
                          checked
                            ? prev.filter((p) => p !== perm.name)
                            : [...prev, perm.name]
                        )
                      }
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition cursor-pointer ${
                        checked
                          ? "bg-[#0b57d0] border-[#0b57d0] text-white"
                          : "bg-white border-[#dadce0] text-[#444746]"
                      }`}
                    >
                      {perm.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-full border border-[#dadce0] bg-white px-5 py-2.5 text-sm font-semibold text-[#444746] hover:bg-[#f1f3f4] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#0b57d0] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0842a0] disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {submitting ? "Publishing..." : "Publish to Store"}
            </button>
          </div>
        </form>
      )}

      {/* Published Items List */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#1f1f1f]">
          Your Store Listings
        </h2>

        {loadingItems ? (
          <div className="h-32 rounded-2xl bg-[#f1f3f4] animate-pulse" />
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#dadce0] bg-[#f8f9fa] p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-[#1f1f1f]">
              You haven&apos;t published any items yet
            </p>
            <button
              type="button"
              onClick={() => setShowCreateForm(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0b57d0] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0842a0] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Publish your first extension or theme
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#e1e3e1] bg-white p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <ItemIcon
                    iconName={item.iconName}
                    iconBg={item.iconBg}
                    size="md"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/item/${item.slug}`}
                        className="text-base font-bold text-[#1f1f1f] hover:text-[#0b57d0] truncate"
                      >
                        {item.name}
                      </Link>
                      <span className="rounded-full bg-[#f1f3f4] px-2.5 py-0.5 text-[11px] font-semibold text-[#444746]">
                        {item.type}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.status === "PUBLISHED"
                            ? "bg-[#e6f4ea] text-[#137333]"
                            : "bg-[#fef7e0] text-[#b06000]"
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="text-xs text-[#5f6368] font-mono">
                        v{item.version}
                      </span>
                    </div>
                    <p className="text-xs text-[#5f6368] line-clamp-1">
                      {item.tagline}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#5f6368]">
                      <span>{item.category.name}</span>
                      <span>•</span>
                      <span>{formatUserCount(item.installCount)}</span>
                      <span>•</span>
                      <span>
                        ★ {item.ratingCount > 0 ? item.avgRating.toFixed(1) : "New"} (
                        {item.ratingCount})
                      </span>
                      <span>•</span>
                      <span>Updated {formatDateShort(item.updatedAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={`/item/${item.slug}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[#dadce0] px-3.5 py-1.5 text-xs font-medium text-[#444746] hover:bg-[#f1f3f4]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(item);
                      setEditTagline(item.tagline);
                      setNextVersion(item.version);
                      setChangelog("");
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#dadce0] px-3.5 py-1.5 text-xs font-medium text-[#0b57d0] hover:bg-[#e8f0fe] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Update Release
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(item)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#dadce0] px-3.5 py-1.5 text-xs font-medium text-[#444746] hover:bg-[#f1f3f4] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {item.status === "PUBLISHED" ? "Set Draft" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#f6aea9] px-3 py-1.5 text-xs font-medium text-[#b3261e] hover:bg-[#fce8e6] cursor-pointer"
                    aria-label={`Delete ${item.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Update Release Modal */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveRelease}
            className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-2xl border border-[#e1e3e1]"
          >
            <h3 className="text-lg font-bold text-[#1f1f1f]">
              Update {editingItem.name}
            </h3>
            <div>
              <label className="block text-xs font-semibold text-[#444746] mb-1">
                Tagline
              </label>
              <input
                type="text"
                required
                minLength={10}
                value={editTagline}
                onChange={(e) => setEditTagline(e.target.value)}
                className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2 text-sm outline-none focus:border-[#0b57d0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#444746] mb-1">
                New Version (e.g. 2.9.0)
              </label>
              <input
                type="text"
                value={nextVersion}
                onChange={(e) => setNextVersion(e.target.value)}
                className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2 text-sm outline-none focus:border-[#0b57d0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#444746] mb-1">
                Release Changelog
              </label>
              <textarea
                rows={3}
                value={changelog}
                onChange={(e) => setChangelog(e.target.value)}
                placeholder="What changed in this release?"
                className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2 text-sm outline-none focus:border-[#0b57d0]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-full border border-[#dadce0] px-4 py-2 text-xs font-semibold text-[#444746] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#0b57d0] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0842a0] cursor-pointer"
              >
                Save Update
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
