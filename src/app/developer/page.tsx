import React, { Suspense } from "react";
import { connection } from "next/server";
import { getCategories } from "@/lib/catalog";
import { DeveloperDashboardClient } from "@/components/DeveloperDashboardClient";

function DeveloperSkeleton() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 space-y-6">
      <div className="h-28 rounded-2xl bg-[#f1f3f4] animate-pulse" />
      <div className="h-64 rounded-2xl bg-[#f1f3f4] animate-pulse" />
    </div>
  );
}

async function DeveloperContent() {
  await connection();
  const categories = await getCategories();
  return <DeveloperDashboardClient categories={categories} />;
}

export default function DeveloperPage() {
  return (
    <Suspense fallback={<DeveloperSkeleton />}>
      <DeveloperContent />
    </Suspense>
  );
}
