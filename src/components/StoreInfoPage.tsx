import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface StoreInfoSection {
  heading: string;
  body: string;
}

export function StoreInfoPage({
  title,
  subtitle,
  sections,
}: {
  title: string;
  subtitle: string;
  sections: StoreInfoSection[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#0b57d0] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Discover
      </Link>

      <header className="space-y-2 pb-5 border-b border-[#e1e3e1]">
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#1f1f1f] tracking-tight">
          {title}
        </h1>
        <p className="text-sm text-[#5f6368]">{subtitle}</p>
      </header>

      <div className="space-y-6">
        {sections.map((sec) => (
          <section key={sec.heading} className="space-y-2">
            <h2 className="text-base sm:text-lg font-medium text-[#1f1f1f]">
              {sec.heading}
            </h2>
            <p className="text-sm text-[#444746] leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
