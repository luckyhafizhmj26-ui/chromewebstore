"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Code,
  ExternalLink,
  Eye,
  FileCode2,
  Globe,
  HardDrive,
  History,
  Info,
  Lock,
  Mail,
  MessageSquarePlus,
  PauseCircle,
  PlayCircle,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Star,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import type { ItemCardData } from "@/lib/catalog";
import {
  extractDisplayHost,
  formatCompactCount,
  formatDateShort,
  formatRelativeUpdate,
  safeJsonParse,
} from "@/lib/utils";
import { ItemIcon } from "./ItemIcon";
import { useStore } from "./StoreContext";

interface PermissionEntry {
  name: string;
  level: "Low" | "Medium" | "High";
  description: string;
}

interface ReviewEntry {
  id: string;
  rating: number;
  comment: string;
  developerReply: string | null;
  developerRepliedAt: string | null;
  helpfulCount: number;
  createdAt: string;
  user: {
    id: string;
    name: string;
    avatarColor: string;
  };
}

export interface SerializedItemDetail {
  id: string;
  slug: string;
  name: string;
  type: string;
  tagline: string;
  description: string;
  iconBg: string;
  iconName: string;
  bannerGradient: string;
  accentColor: string;
  isFeatured: boolean;
  isEditorsPick: boolean;
  version: string;
  sizeLabel: string;
  languages: string;
  installCount: number;
  avgRating: number;
  ratingCount: number;
  websiteUrl: string | null;
  supportEmail: string | null;
  updatedAt: string;
  category: {
    id: string;
    name: string;
    slug: string;
    type: string;
  };
  developer: {
    id: string;
    name: string;
    publisherName: string | null;
    websiteUrl: string | null;
    isVerifiedPublisher: boolean;
    avatarColor: string;
  };
  screenshots: Array<{
    id: string;
    title: string;
    caption: string;
    imageUrl: string;
    sortOrder: number;
  }>;
  versions: Array<{
    id: string;
    version: string;
    changelog: string;
    manifestJson: string;
    createdAt: string;
  }>;
  privacyPractice: {
    permissionsJson: string;
    dataCollectedJson: string;
    sellsData: boolean;
    usesDataBeyondPurpose: boolean;
    privacyPolicyUrl: string | null;
    declarationNote: string;
  } | null;
  reviews: ReviewEntry[];
}

export function ItemDetailClient({
  item,
  relatedItems,
}: {
  item: SerializedItemDetail;
  relatedItems: ItemCardData[];
}) {
  const { user, installedMap, toggleInstall, openAuthModal, showToast } =
    useStore();

  const isInstalled = item.id in installedMap;
  const isEnabled = installedMap[item.id] ?? true;

  const [installCount, setInstallCount] = useState(item.installCount);
  const [installing, setInstalling] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [showThemePreview, setShowThemePreview] = useState(item.type === "THEME");
  const [showManifest, setShowManifest] = useState(false);

  // Reviews live state
  const [reviews, setReviews] = useState<ReviewEntry[]>(item.reviews);
  const [avgRating, setAvgRating] = useState(item.avgRating);
  const [ratingCount, setRatingCount] = useState(item.ratingCount);
  const [myRating, setMyRating] = useState(5);
  const [myComment, setMyComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [helpfulVoted, setHelpfulVoted] = useState<Record<string, boolean>>({});

  const permissions = useMemo(
    () =>
      safeJsonParse<PermissionEntry[]>(
        item.privacyPractice?.permissionsJson,
        []
      ),
    [item.privacyPractice?.permissionsJson]
  );

  const dataCollected = useMemo(
    () =>
      safeJsonParse<string[]>(item.privacyPractice?.dataCollectedJson, []),
    [item.privacyPractice?.dataCollectedJson]
  );

  const ratingDistribution = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    for (const r of reviews) {
      if (r.rating >= 1 && r.rating <= 5) {
        counts[5 - r.rating] += 1;
      }
    }
    return counts;
  }, [reviews]);

  async function handleInstallAction(action: "install" | "uninstall" | "toggle") {
    setInstalling(true);
    const result = await toggleInstall(item.slug, item.id, item.name, action);
    if (result && typeof result.installCount === "number") {
      setInstallCount(result.installCount);
    }
    setInstalling(false);
  }

  async function handleShare() {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.name, url: shareUrl });
        return;
      }
    } catch {
      // fall through to clipboard copy
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Link copied to clipboard", "success");
    } catch {
      showToast("Ready to share: " + shareUrl, "info");
    }
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      openAuthModal("login");
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/items/${item.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: myRating, comment: myComment }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not submit review", "info");
        return;
      }

      const savedReview: ReviewEntry = {
        ...data.review,
        createdAt: data.review.createdAt,
        developerRepliedAt: data.review.developerRepliedAt,
      };

      setReviews((prev) => {
        const filtered = prev.filter((r) => r.user.id !== savedReview.user.id);
        return [savedReview, ...filtered];
      });
      setAvgRating(data.avgRating);
      setRatingCount(data.ratingCount);
      setMyComment("");
      showToast("Your review has been saved", "success");
    } catch {
      showToast("Failed to submit review", "info");
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleHelpful(reviewId: string) {
    if (helpfulVoted[reviewId]) return;
    setHelpfulVoted((prev) => ({ ...prev, [reviewId]: true }));
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
      )
    );
    await fetch(`/api/reviews/${reviewId}/helpful`, { method: "POST" });
  }

  async function handleDeveloperReply(reviewId: string) {
    if (!replyDraft.trim()) return;
    try {
      const res = await fetch(`/api/reviews/${reviewId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: replyDraft }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not post reply", "info");
        return;
      }
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? {
                ...r,
                developerReply: data.review.developerReply,
                developerRepliedAt: data.review.developerRepliedAt,
              }
            : r
        )
      );
      setReplyOpenId(null);
      setReplyDraft("");
      showToast("Developer reply published", "success");
    } catch {
      showToast("Network error while replying", "info");
    }
  }

  const isItemOwner = user?.id === item.developer.id || user?.role === "ADMIN";
  const latestVersion = item.versions[0];
  const activeScreenshot = item.screenshots[slideIndex];
  const publisherLabel = item.developer.publisherName || item.developer.name;
  const displayHost = extractDisplayHost(
    item.websiteUrl || item.developer.websiteUrl,
    publisherLabel
  );

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
      {/* Main 2-Column Chrome Web Store Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* LEFT PRIMARY CONTENT (col-span-9) */}
        <div className="lg:col-span-9 space-y-8 min-w-0">
          {/* Header Block matching official Chrome Web Store layout */}
          <section className="space-y-5">
            {/* Row 1: Icon + H1 Title + Add to Chrome CTA */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
              <div className="flex items-start gap-4 sm:gap-5 min-w-0">
                <ItemIcon
                  iconName={item.iconName}
                  iconBg={item.iconBg}
                  size="md"
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl mt-0.5"
                />
                <div className="min-w-0">
                  <h1 className="text-2xl sm:text-[32px] font-semibold text-[#1f1f1f] tracking-tight leading-snug">
                    {item.name}
                  </h1>
                  {item.isFeatured && (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#e8f0fe] px-2.5 py-0.5 text-[11px] font-semibold text-[#0b57d0]">
                      <Award className="w-3 h-3" />
                      Featured
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 pt-1">
                {!isInstalled ? (
                  <button
                    type="button"
                    disabled={installing}
                    onClick={() => handleInstallAction("install")}
                    className="rounded-full bg-[#0b57d0] px-7 py-2.5 text-sm font-medium text-white hover:bg-[#0842a0] shadow-xs disabled:opacity-60 transition cursor-pointer"
                  >
                    {installing ? "Adding..." : "Add to Chrome"}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={installing}
                      onClick={() => handleInstallAction("toggle")}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                        isEnabled
                          ? "bg-[#e6f4ea] border-[#a8dab5] text-[#137333]"
                          : "bg-[#fef7e0] border-[#fde293] text-[#b06000]"
                      }`}
                    >
                      {isEnabled ? (
                        <>
                          <PauseCircle className="w-4 h-4" />
                          Active
                        </>
                      ) : (
                        <>
                          <PlayCircle className="w-4 h-4" />
                          Paused
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={installing}
                      onClick={() => handleInstallAction("uninstall")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#dadce0] bg-white px-5 py-2 text-xs sm:text-sm font-medium text-[#b3261e] hover:bg-[#fce8e6] transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove from Chrome
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Row 2: Divider-Separated Stats Bar (Domain | 4.9 ★ / ratings | 5K / users | This week / latest update) */}
            <div className="flex flex-wrap items-center gap-y-3 text-sm">
              {/* Publisher Domain */}
              <div className="pr-5 sm:pr-6 flex items-center gap-1.5">
                {item.websiteUrl || item.developer.websiteUrl ? (
                  <a
                    href={item.websiteUrl || item.developer.websiteUrl || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0b57d0] hover:underline font-normal"
                  >
                    {displayHost}
                  </a>
                ) : (
                  <span className="text-[#0b57d0] font-normal">
                    {publisherLabel}
                  </span>
                )}
                {item.developer.isVerifiedPublisher && (
                  <ShieldCheck
                    className="w-4 h-4 text-[#0b57d0]"
                    aria-label="Verified publisher"
                  />
                )}
              </div>

              <div className="h-9 w-px bg-[#e1e3e1]" />

              {/* Rating + Count */}
              <div className="px-5 sm:px-6 flex flex-col">
                <div className="flex items-center gap-1 text-base sm:text-lg font-medium text-[#1f1f1f]">
                  <span>{ratingCount > 0 ? avgRating.toFixed(1) : "New"}</span>
                  <Star className="w-4 h-4 fill-[#1f1f1f] text-[#1f1f1f]" />
                  <span
                    title="Ratings and reviews are verified from Chrome Web Store users"
                    className="text-[#5f6368] cursor-help"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </span>
                </div>
                <a
                  href="#reviews"
                  className="text-xs text-[#0b57d0] hover:underline"
                >
                  {ratingCount} {ratingCount === 1 ? "rating" : "ratings"}
                </a>
              </div>

              <div className="h-9 w-px bg-[#e1e3e1]" />

              {/* Users Count */}
              <div className="px-5 sm:px-6 flex flex-col">
                <span className="text-base sm:text-lg font-medium text-[#1f1f1f]">
                  {formatCompactCount(installCount)}
                </span>
                <span className="text-xs text-[#5f6368]">users</span>
              </div>

              <div className="h-9 w-px bg-[#e1e3e1]" />

              {/* Latest Update */}
              <div className="pl-5 sm:pl-6 flex flex-col">
                <span className="text-base sm:text-lg font-medium text-[#1f1f1f]">
                  {formatRelativeUpdate(item.updatedAt)}
                </span>
                <span className="text-xs text-[#5f6368]">latest update</span>
              </div>
            </div>

            {/* Row 3: Type Chip + Category Chip + Share Button */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href={item.type === "THEME" ? "/themes" : "/extensions"}
                className="rounded-lg border border-[#c4c7c5] bg-white px-3 py-1 text-xs font-medium text-[#444746] hover:bg-[#f1f3f4] transition"
              >
                {item.type === "THEME" ? "Theme" : "Extension"}
              </Link>
              <Link
                href={`${item.type === "THEME" ? "/themes" : "/extensions"}?category=${item.category.slug}`}
                className="rounded-lg border border-[#c4c7c5] bg-white px-3 py-1 text-xs font-medium text-[#444746] hover:bg-[#f1f3f4] transition"
              >
                {item.category.name}
              </Link>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium text-[#0b57d0] hover:bg-[#e8f0fe] transition cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                Share
              </button>

              {item.type === "THEME" && (
                <button
                  type="button"
                  onClick={() => setShowThemePreview((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#dadce0] px-3 py-1 text-xs font-medium text-[#444746] hover:bg-[#f1f3f4] transition cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {showThemePreview ? "Hide Live Preview" : "Preview Theme Live"}
                </button>
              )}
            </div>
          </section>

          {/* Live Interactive Theme Simulator (only for Themes) */}
          {item.type === "THEME" && showThemePreview && (
            <section className="rounded-3xl border border-[#e1e3e1] overflow-hidden shadow-xs">
              <div className="px-5 py-3 bg-[#f8f9fa] border-b border-[#e1e3e1] flex items-center justify-between text-xs font-medium text-[#5f6368]">
                <span>Interactive Chrome Browser Theme Simulator</span>
                <span className="inline-flex items-center gap-1.5 text-[#1f1f1f]">
                  <span
                    style={{ backgroundColor: item.accentColor }}
                    className="w-3 h-3 rounded-full inline-block"
                  />
                  Accent {item.accentColor}
                </span>
              </div>
              <div style={{ background: item.bannerGradient }} className="p-6 sm:p-10">
                <div className="mx-auto max-w-3xl rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-black/20 backdrop-blur-md">
                  <div className="bg-black/35 px-4 pt-3 flex items-center gap-3">
                    <div className="flex items-center gap-1.5 pb-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ea4335]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#fbbc04]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#34a853]" />
                    </div>
                    <div className="rounded-t-xl bg-white/95 px-4 py-1.5 text-xs font-semibold text-[#1f1f1f] flex items-center gap-2">
                      <span
                        style={{ backgroundColor: item.accentColor }}
                        className="w-2 h-2 rounded-full"
                      />
                      New Tab — {item.name}
                    </div>
                    <div className="rounded-t-xl bg-white/15 px-4 py-1.5 text-xs text-white/80">
                      Chrome Web Store
                    </div>
                  </div>
                  <div className="bg-white/95 px-4 py-2.5 flex items-center gap-3 border-b border-black/10">
                    <div className="flex-1 rounded-full bg-[#f1f3f4] px-4 py-1.5 text-xs text-[#5f6368]">
                      Search Google or type a URL
                    </div>
                    <span
                      style={{ backgroundColor: item.accentColor }}
                      className="px-3 py-1 rounded-full text-[11px] font-semibold text-white"
                    >
                      Theme Active
                    </span>
                  </div>
                  <div className="py-12 px-6 text-center text-white space-y-4">
                    <p className="text-3xl font-bold tracking-tight drop-shadow-sm">
                      {item.name}
                    </p>
                    <div className="mx-auto max-w-md rounded-full bg-white px-5 py-3 text-left text-xs text-[#5f6368] shadow-lg">
                      Search the web with your customized New Tab...
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Screenshots Carousel */}
          {item.screenshots.length > 0 && (
            <section className="space-y-3">
              <div className="relative rounded-3xl border border-[#e1e3e1] bg-[#f8f9fa] overflow-hidden">
                <div className="aspect-[16/9] w-full relative flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeScreenshot?.imageUrl}
                    alt={activeScreenshot?.title || item.name}
                    className="w-full h-full object-contain"
                  />
                  {item.screenshots.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIndex(
                            (prev) =>
                              (prev - 1 + item.screenshots.length) %
                              item.screenshots.length
                          )
                        }
                        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 hover:bg-white p-2.5 shadow-md text-[#1f1f1f] transition cursor-pointer"
                        aria-label="Previous screenshot"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIndex(
                            (prev) => (prev + 1) % item.screenshots.length
                          )
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 hover:bg-white p-2.5 shadow-md text-[#1f1f1f] transition cursor-pointer"
                        aria-label="Next screenshot"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>
                <div className="px-5 py-2.5 bg-white border-t border-[#e1e3e1] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5f6368]">
                  <span>{activeScreenshot?.caption}</span>
                  <span>
                    {slideIndex + 1} / {item.screenshots.length}
                  </span>
                </div>
              </div>

              {item.screenshots.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {item.screenshots.map((sc, idx) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      className={`shrink-0 w-32 h-20 rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                        idx === slideIndex
                          ? "border-[#0b57d0] shadow-sm"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={sc.imageUrl}
                        alt={sc.title}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Overview */}
          <section className="space-y-3 pt-2 border-t border-[#e1e3e1]">
            <h2 className="text-xl font-semibold text-[#1f1f1f]">Overview</h2>
            <p className="text-sm sm:text-base font-medium text-[#1f1f1f]">
              {item.tagline}
            </p>
            <div className="text-sm sm:text-[15px] text-[#3c4043] whitespace-pre-line leading-relaxed">
              {item.description}
            </div>

            {latestVersion && (
              <div className="mt-4 rounded-2xl border border-[#e1e3e1] bg-[#f8f9fa] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#1f1f1f]">
                    <History className="w-4 h-4 text-[#0b57d0]" />
                    <span>Latest Release — v{latestVersion.version}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowManifest((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#dadce0] hover:bg-[#f1f3f4] px-3 py-1 text-xs font-medium text-[#1f1f1f] transition cursor-pointer"
                  >
                    <Code className="w-3.5 h-3.5" />
                    {showManifest ? "Hide Manifest V3" : "Inspect Manifest V3"}
                  </button>
                </div>
                <p className="text-xs text-[#5f6368]">{latestVersion.changelog}</p>
                {showManifest && (
                  <pre className="rounded-xl bg-[#0f172a] text-[#e2e8f0] p-4 text-xs font-mono overflow-x-auto">
                    {latestVersion.manifestJson}
                  </pre>
                )}
              </div>
            )}
          </section>

          {/* Details Grid (Compact Official Style) */}
          <section className="space-y-4 pt-4 border-t border-[#e1e3e1]">
            <h2 className="text-xl font-semibold text-[#1f1f1f]">Details</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-2xl border border-[#e1e3e1] bg-white p-5 text-xs">
              <div className="space-y-1">
                <p className="text-[#5f6368] flex items-center gap-1.5">
                  <FileCode2 className="w-3.5 h-3.5" /> Version
                </p>
                <p className="font-semibold text-[#1f1f1f]">{item.version}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[#5f6368] flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5" /> Updated
                </p>
                <p className="font-semibold text-[#1f1f1f]">
                  {formatDateShort(item.updatedAt)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-[#5f6368] flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5" /> Size
                </p>
                <p className="font-semibold text-[#1f1f1f]">{item.sizeLabel}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[#5f6368] flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" /> Languages
                </p>
                <p className="font-semibold text-[#1f1f1f]">{item.languages}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-[#444746]">
              <span>
                Developer:{" "}
                <strong className="text-[#1f1f1f]">{publisherLabel}</strong>
              </span>
              {item.websiteUrl && (
                <a
                  href={item.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#0b57d0] hover:underline font-medium"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Website
                </a>
              )}
              {item.supportEmail && (
                <span className="inline-flex items-center gap-1 text-[#5f6368]">
                  <Mail className="w-3.5 h-3.5" />
                  {item.supportEmail}
                </span>
              )}
            </div>
          </section>

          {/* Privacy Practices */}
          <section className="space-y-4 pt-4 border-t border-[#e1e3e1]">
            <h2 className="text-xl font-semibold text-[#1f1f1f]">
              Privacy practices
            </h2>
            <div className="rounded-2xl border border-[#e1e3e1] bg-white p-6 space-y-5">
              <div className="flex items-start gap-3 rounded-xl bg-[#e6f4ea] p-4 text-[#137333]">
                <Lock className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm space-y-1">
                  <p className="font-semibold">Publisher Data Disclosure</p>
                  <p className="text-[#1e4620]">
                    {item.privacyPractice?.declarationNote ||
                      "The publisher certifies your data is never sold to third parties."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-[#e1e3e1] p-3.5 flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#137333] shrink-0" />
                  <span className="text-[#3c4043]">
                    {item.privacyPractice?.sellsData
                      ? "May sell data to third parties"
                      : "Does NOT sell user data to third parties"}
                  </span>
                </div>
                <div className="rounded-xl border border-[#e1e3e1] p-3.5 flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#137333] shrink-0" />
                  <span className="text-[#3c4043]">
                    {item.privacyPractice?.usesDataBeyondPurpose
                      ? "Used outside core item purpose"
                      : "Only used for core item functionality"}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#1f1f1f] mb-2.5">
                  Requested Browser Permissions ({permissions.length})
                </h3>
                {permissions.length === 0 ? (
                  <p className="text-xs text-[#5f6368] rounded-xl bg-[#f8f9fa] p-3.5 border border-[#e1e3e1]">
                    No special Chrome API permissions requested.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {permissions.map((perm) => (
                      <div
                        key={perm.name}
                        className="rounded-xl border border-[#e1e3e1] p-3.5 bg-[#f8f9fa]"
                      >
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-mono font-semibold text-[#0b57d0]">
                            {perm.name}
                          </code>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              perm.level === "High"
                                ? "bg-[#fce8e6] text-[#b3261e]"
                                : perm.level === "Medium"
                                  ? "bg-[#fef7e0] text-[#b06000]"
                                  : "bg-[#e6f4ea] text-[#137333]"
                            }`}
                          >
                            {perm.level} access
                          </span>
                        </div>
                        <p className="text-xs text-[#5f6368] mt-1">
                          {perm.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#1f1f1f] mb-2">
                  Data Handling Categories
                </h3>
                {dataCollected.length === 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f3f4] px-3 py-1 text-xs font-medium text-[#3c4043]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#137333]" />
                    No personal data collected
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {dataCollected.map((entry) => (
                      <span
                        key={entry}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f3f4] px-3 py-1 text-xs font-medium text-[#3c4043]"
                      >
                        <ShieldAlert className="w-3.5 h-3.5 text-[#5f6368]" />
                        {entry}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Reviews & Ratings */}
          <section id="reviews" className="space-y-4 pt-4 border-t border-[#e1e3e1]">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-[#1f1f1f]">
                Ratings & reviews
              </h2>
              <span className="text-xs text-[#5f6368]">
                {ratingCount} {ratingCount === 1 ? "review" : "reviews"}
              </span>
            </div>

            <div className="rounded-2xl border border-[#e1e3e1] bg-white p-6 space-y-6">
              {/* Summary Bars */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center pb-6 border-b border-[#f1f3f4]">
                <div className="sm:col-span-4 text-center sm:border-r border-[#f1f3f4] sm:pr-6">
                  <p className="text-5xl font-bold text-[#1f1f1f]">
                    {ratingCount > 0 ? avgRating.toFixed(1) : "—"}
                  </p>
                  <div className="flex items-center justify-center gap-1 mt-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(avgRating)
                            ? "fill-[#fbbc04] text-[#fbbc04]"
                            : "text-[#dadce0]"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-[#5f6368] mt-1">
                    out of 5 ({ratingCount} total)
                  </p>
                </div>

                <div className="sm:col-span-8 space-y-1.5">
                  {[5, 4, 3, 2, 1].map((star, idx) => {
                    const count = ratingDistribution[idx];
                    const pct =
                      ratingCount > 0
                        ? Math.round((count / ratingCount) * 100)
                        : 0;
                    return (
                      <div key={star} className="flex items-center gap-3 text-xs">
                        <span className="w-4 text-right font-medium text-[#444746]">
                          {star}
                        </span>
                        <div className="flex-1 h-2.5 rounded-full bg-[#f1f3f4] overflow-hidden">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full rounded-full bg-[#0b57d0]"
                          />
                        </div>
                        <span className="w-8 text-right text-[#5f6368]">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Write Review Form */}
              <form
                onSubmit={handleSubmitReview}
                className="rounded-2xl bg-[#f8f9fa] border border-[#e1e3e1] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1f1f1f]">
                    {user ? `Write a review as ${user.name}` : "Rate & review this item"}
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setMyRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-0.5 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 transition ${
                            star <= myRating
                              ? "fill-[#fbbc04] text-[#fbbc04]"
                              : "text-[#dadce0] hover:text-[#fbbc04]"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={2}
                  required
                  minLength={5}
                  value={myComment}
                  onChange={(e) => setMyComment(e.target.value)}
                  placeholder="Share how this extension or theme works for your workflow..."
                  className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0b57d0]"
                />

                <div className="flex items-center justify-between gap-3">
                  {!user ? (
                    <span className="text-xs text-[#5f6368]">
                      Sign in required to publish a review
                    </span>
                  ) : (
                    <span className="text-xs text-[#5f6368]">
                      Your previous review for this item will be updated if one exists
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="rounded-full bg-[#0b57d0] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0842a0] disabled:opacity-60 transition cursor-pointer"
                  >
                    {submittingReview
                      ? "Saving..."
                      : user
                        ? "Submit Review"
                        : "Sign in to Review"}
                  </button>
                </div>
              </form>

              {/* Review List */}
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-sm text-[#5f6368] text-center py-4">
                    No reviews yet. Be the first to review {item.name}!
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="pt-4 border-t border-[#f1f3f4] first:border-t-0 first:pt-0 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            style={{ backgroundColor: rev.user.avatarColor }}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          >
                            {rev.user.name.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#1f1f1f]">
                              {rev.user.name}
                            </p>
                            <div className="flex items-center gap-2">
                              <div className="flex items-center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-3.5 h-3.5 ${
                                      star <= rev.rating
                                        ? "fill-[#fbbc04] text-[#fbbc04]"
                                        : "text-[#dadce0]"
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-[11px] text-[#5f6368]">
                                {formatDateShort(rev.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleHelpful(rev.id)}
                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition cursor-pointer ${
                              helpfulVoted[rev.id]
                                ? "border-[#0b57d0] bg-[#e8f0fe] text-[#0b57d0]"
                                : "border-[#dadce0] text-[#5f6368] hover:bg-[#f1f3f4]"
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                            Helpful ({rev.helpfulCount})
                          </button>

                          {isItemOwner && !rev.developerReply && (
                            <button
                              type="button"
                              onClick={() => {
                                setReplyOpenId(
                                  replyOpenId === rev.id ? null : rev.id
                                );
                                setReplyDraft("");
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-[#dadce0] px-3 py-1 text-xs font-medium text-[#0b57d0] hover:bg-[#e8f0fe] cursor-pointer"
                            >
                              <MessageSquarePlus className="w-3 h-3" />
                              Reply
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-sm text-[#3c4043] leading-relaxed pl-10">
                        {rev.comment}
                      </p>

                      {rev.developerReply && (
                        <div className="ml-10 rounded-xl bg-[#f8f9fa] border-l-4 border-[#0b57d0] p-3.5 text-xs space-y-1">
                          <p className="font-semibold text-[#0b57d0]">
                            Response from {publisherLabel}
                          </p>
                          <p className="text-[#3c4043]">{rev.developerReply}</p>
                        </div>
                      )}

                      {replyOpenId === rev.id && (
                        <div className="ml-10 flex items-center gap-2">
                          <input
                            type="text"
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder="Write official publisher reply..."
                            className="flex-1 rounded-xl border border-[#dadce0] px-3 py-1.5 text-xs outline-none focus:border-[#0b57d0]"
                          />
                          <button
                            type="button"
                            onClick={() => handleDeveloperReply(rev.id)}
                            className="rounded-full bg-[#0b57d0] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0842a0] cursor-pointer"
                          >
                            Post
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT SIDEBAR: "You might also like..." (col-span-3) */}
        <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-[#1f1f1f]">
            You might also like...
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {relatedItems.map((rel) => {
              const thumbUrl = rel.screenshots?.[0]?.imageUrl;
              return (
                <Link
                  key={rel.id}
                  href={`/item/${rel.slug}`}
                  className="group block rounded-2xl border border-[#e1e3e1] bg-white p-3 hover:shadow-md hover:border-[#c4c7c5] transition"
                >
                  <div
                    style={{ background: rel.bannerGradient }}
                    className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-black/5 mb-3 relative"
                  >
                    {thumbUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={thumbUrl}
                        alt={rel.name}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ItemIcon
                          iconName={rel.iconName}
                          iconBg={rel.iconBg}
                          size="md"
                        />
                      </div>
                    )}
                  </div>

                  <h3 className="text-sm font-semibold text-[#1f1f1f] group-hover:text-[#0b57d0] truncate transition">
                    {rel.name}
                  </h3>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-[#5f6368]">
                    <span className="font-medium text-[#1f1f1f]">
                      {rel.ratingCount > 0 ? rel.avgRating.toFixed(1) : "New"}
                    </span>
                    <Star className="w-3 h-3 fill-[#1f1f1f] text-[#1f1f1f]" />
                    <span>({rel.ratingCount})</span>
                    <span className="text-[#dadce0]">•</span>
                    <span className="truncate">{rel.category.name}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
