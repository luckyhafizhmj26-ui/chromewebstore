import React, { Suspense } from "react";
import { getInstalledItemsDetailed } from "@/lib/catalog";
import { InstalledClient } from "@/components/InstalledClient";

function InstalledSkeleton() {
  return (
    <div className="mx-auto max-w-[1120px] px-4 py-8 space-y-6">
      <div className="h-24 rounded-2xl bg-[#f1f3f4] animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map((n) => (
          <div key={n} className="h-40 rounded-2xl bg-[#f1f3f4] animate-pulse" />
        ))}
      </div>
    </div>
  );
}

async function InstalledContent() {
  const items = await getInstalledItemsDetailed();
  return <InstalledClient initialItems={items} />;
}

export default function InstalledPage() {
  return (
    <Suspense fallback={<InstalledSkeleton />}>
      <InstalledContent />
    </Suspense>
  );
}
