import Link from "next/link";
import { Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-5">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-[#f1f3f4] text-[#5f6368] flex items-center justify-center">
        <Search className="w-7 h-7" />
      </div>
      <h1 className="text-2xl font-bold text-[#1f1f1f]">Item not found</h1>
      <p className="text-sm text-[#5f6368]">
        The extension, theme, or page you requested could not be found in this Chrome Web Store catalog.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link
          href="/"
          className="rounded-full bg-[#0b57d0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0842a0]"
        >
          Back to Discover
        </Link>
        <Link
          href="/extensions"
          className="rounded-full border border-[#dadce0] px-5 py-2.5 text-sm font-semibold text-[#1f1f1f] hover:bg-[#f1f3f4]"
        >
          Browse Extensions
        </Link>
      </div>
    </div>
  );
}
