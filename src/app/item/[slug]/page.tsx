import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getItemBySlug } from "@/lib/catalog";
import {
  ItemDetailClient,
  type SerializedItemDetail,
} from "@/components/ItemDetailClient";

interface ItemPageProps {
  params: Promise<{ slug: string }>;
}

function ItemDetailSkeleton() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="h-32 rounded-3xl bg-[#f1f3f4] animate-pulse" />
      <div className="h-96 rounded-3xl bg-[#f1f3f4] animate-pulse" />
    </div>
  );
}

async function ItemDetailLoader({
  params,
}: {
  params: ItemPageProps["params"];
}) {
  await connection();
  const { slug } = await params;
  const data = await getItemBySlug(slug);
  if (!data) {
    notFound();
  }

  const { item, relatedItems } = data;

  const serializedItem: SerializedItemDetail = {
    id: item.id,
    slug: item.slug,
    name: item.name,
    type: item.type,
    tagline: item.tagline,
    description: item.description,
    iconBg: item.iconBg,
    iconName: item.iconName,
    bannerGradient: item.bannerGradient,
    accentColor: item.accentColor,
    isFeatured: item.isFeatured,
    isEditorsPick: item.isEditorsPick,
    version: item.version,
    sizeLabel: item.sizeLabel,
    languages: item.languages,
    installCount: item.installCount,
    avgRating: item.avgRating,
    ratingCount: item.ratingCount,
    websiteUrl: item.websiteUrl,
    supportEmail: item.supportEmail,
    updatedAt: item.updatedAt.toISOString(),
    category: {
      id: item.category.id,
      name: item.category.name,
      slug: item.category.slug,
      type: item.category.type,
    },
    developer: item.developer,
    screenshots: item.screenshots,
    versions: item.versions.map((v) => ({
      id: v.id,
      version: v.version,
      changelog: v.changelog,
      manifestJson: v.manifestJson,
      createdAt: v.createdAt.toISOString(),
    })),
    privacyPractice: item.privacyPractice
      ? {
          permissionsJson: item.privacyPractice.permissionsJson,
          dataCollectedJson: item.privacyPractice.dataCollectedJson,
          sellsData: item.privacyPractice.sellsData,
          usesDataBeyondPurpose: item.privacyPractice.usesDataBeyondPurpose,
          privacyPolicyUrl: item.privacyPractice.privacyPolicyUrl,
          declarationNote: item.privacyPractice.declarationNote,
        }
      : null,
    reviews: item.reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      developerReply: r.developerReply,
      developerRepliedAt: r.developerRepliedAt
        ? r.developerRepliedAt.toISOString()
        : null,
      helpfulCount: r.helpfulCount,
      createdAt: r.createdAt.toISOString(),
      user: r.user,
    })),
  };

  return <ItemDetailClient item={serializedItem} relatedItems={relatedItems} />;
}

export default function ItemDetailPage({ params }: ItemPageProps) {
  return (
    <Suspense fallback={<ItemDetailSkeleton />}>
      <ItemDetailLoader params={params} />
    </Suspense>
  );
}
