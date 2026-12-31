import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/about", label: "About Chrome Web Store" },
  { href: "/developer", label: "Developer Dashboard" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/help", label: "Help" },
];

export function StoreFooter() {
  return (
    <footer className="mt-6 border-t border-[#e1e3e1] bg-white">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-9 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[13px] text-[#444746]">
        {FOOTER_LINKS.map((item, idx) => (
          <span key={item.href} className="inline-flex items-center gap-3">
            {idx > 0 && (
              <span aria-hidden="true" className="text-[#5f6368]">
                •
              </span>
            )}
            <Link
              href={item.href}
              className="hover:text-[#0b57d0] hover:underline transition"
            >
              {item.label}
            </Link>
          </span>
        ))}
      </div>
    </footer>
  );
}
