export interface ScreenshotArtworkOptions {
  title: string;
  subtitle: string;
  badge: string;
  type: "EXTENSION" | "THEME";
  accentColor: string;
  bgStart: string;
  bgEnd: string;
  variant: 1 | 2 | 3;
  highlights: string[];
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildScreenshotSvg(opts: ScreenshotArtworkOptions): string {
  const title = escapeXml(opts.title);
  const subtitle = escapeXml(opts.subtitle);
  const badge = escapeXml(opts.badge);
  const accent = escapeXml(opts.accentColor);
  const bgStart = escapeXml(opts.bgStart);
  const bgEnd = escapeXml(opts.bgEnd);
  const h1 = escapeXml(opts.highlights[0] ?? "Instant One-Click Workflow");
  const h2 = escapeXml(opts.highlights[1] ?? "Privacy-First Local Processing");
  const h3 = escapeXml(opts.highlights[2] ?? "Manifest V3 Performance");

  if (opts.type === "THEME") {
    const isDark = opts.variant !== 2;
    const frameBg = isDark ? "#1e1f24" : accent;
    const toolbarBg = isDark ? "#2b2d34" : "#ffffff";
    const textMain = isDark ? "#f1f3f4" : "#202124";
    const cardBg = isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.88)";

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" width="1280" height="800">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bgStart}" />
      <stop offset="100%" stop-color="${bgEnd}" />
    </linearGradient>
    <linearGradient id="glow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.35" />
      <stop offset="100%" stop-color="${accent}" stop-opacity="0" />
    </linearGradient>
  </defs>
  <rect width="1280" height="800" fill="#e8eef7" />
  <rect x="64" y="48" width="1152" height="704" rx="24" fill="url(#bg)" stroke="#c7d0dc" stroke-width="2" />
  <!-- Chrome Frame -->
  <path d="M88 48 h1104 a24 24 0 0 1 24 24 v40 h-1152 v-40 a24 24 0 0 1 24 -24 z" fill="${frameBg}" />
  <circle cx="104" cy="80" r="8" fill="#ea4335" />
  <circle cx="130" cy="80" r="8" fill="#fbbc04" />
  <circle cx="156" cy="80" r="8" fill="#34a853" />
  <!-- Active Tab -->
  <path d="M200 112 v-34 a14 14 0 0 1 14 -14 h210 a14 14 0 0 1 14 14 v34 z" fill="${toolbarBg}" />
  <text x="228" y="94" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="600" fill="${textMain}">New Tab — ${title}</text>
  <!-- Toolbar -->
  <rect x="64" y="112" width="1152" height="54" fill="${toolbarBg}" />
  <rect x="200" y="123" width="840" height="32" rx="16" fill="${isDark ? "#1e1f24" : "#f1f3f4"}" />
  <text x="226" y="144" font-family="Segoe UI, Arial, sans-serif" font-size="15" fill="${isDark ? "#9aa0a6" : "#5f6368"}">Search Google or type a URL</text>
  <!-- New Tab Artwork -->
  <circle cx="1020" cy="340" r="220" fill="url(#glow)" />
  <circle cx="290" cy="600" r="180" fill="url(#glow)" />
  <!-- Google-style Center Search on New Tab -->
  <text x="640" y="340" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="56" font-weight="700" fill="#ffffff" letter-spacing="-1">${title}</text>
  <rect x="370" y="382" width="540" height="56" rx="28" fill="#ffffff" />
  <text x="414" y="416" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#5f6368">Search the web with ${title} Theme...</text>
  <!-- Shortcut Pills -->
  <g transform="translate(385, 480)">
    <rect x="0" y="0" width="112" height="96" rx="16" fill="${cardBg}" />
    <circle cx="56" cy="36" r="18" fill="${accent}" />
    <text x="56" y="76" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#ffffff">Web Store</text>
    <rect x="132" y="0" width="112" height="96" rx="16" fill="${cardBg}" />
    <circle cx="188" cy="36" r="18" fill="#34a853" />
    <text x="188" y="76" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#ffffff">Workspace</text>
    <rect x="264" y="0" width="112" height="96" rx="16" fill="${cardBg}" />
    <circle cx="320" cy="36" r="18" fill="#fbbc04" />
    <text x="320" y="76" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#ffffff">GitHub</text>
    <rect x="396" y="0" width="112" height="96" rx="16" fill="${cardBg}" />
    <circle cx="452" cy="36" r="18" fill="#ea4335" />
    <text x="452" y="76" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#ffffff">Docs</text>
  </g>
  <!-- Bottom Caption Pill -->
  <rect x="104" y="656" width="440" height="58" rx="16" fill="rgba(15,23,42,0.72)" />
  <text x="128" y="683" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="${accent}">${badge}</text>
  <text x="128" y="703" font-family="Segoe UI, Arial, sans-serif" font-size="15" fill="#f8fafc">${subtitle}</text>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" width="1280" height="800">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bgStart}" />
      <stop offset="100%" stop-color="${bgEnd}" />
    </linearGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#bg)" />
  <!-- Browser Window -->
  <rect x="76" y="56" width="1128" height="688" rx="22" fill="#ffffff" stroke="#d2dae6" stroke-width="2" />
  <path d="M98 56 h1084 a22 22 0 0 1 22 22 v42 h-1128 v-42 a22 22 0 0 1 22 -22 z" fill="#f1f3f4" />
  <circle cx="116" cy="88" r="7" fill="#ea4335" />
  <circle cx="140" cy="88" r="7" fill="#fbbc04" />
  <circle cx="164" cy="88" r="7" fill="#34a853" />
  <rect x="210" y="72" width="640" height="32" rx="16" fill="#ffffff" stroke="#dadce0" />
  <text x="234" y="93" font-family="Segoe UI, Arial, sans-serif" font-size="14" fill="#5f6368">https://workspace.example.com/project/overview</text>
  <!-- Extension Toolbar Icon Highlight -->
  <circle cx="1116" cy="88" r="16" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="2" />
  <circle cx="1116" cy="88" r="7" fill="${accent}" />
  <!-- Left Workspace Canvas -->
  <rect x="116" y="156" width="620" height="540" rx="16" fill="#f8fafc" stroke="#e2e8f0" />
  <rect x="148" y="192" width="146" height="30" rx="15" fill="${accent}" fill-opacity="0.14" />
  <text x="221" y="212" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="${accent}">${badge}</text>
  <text x="148" y="268" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" fill="#1e293b">${title}</text>
  <text x="148" y="304" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#475569">${subtitle}</text>
  <!-- Feature Cards -->
  <rect x="148" y="346" width="556" height="82" rx="14" fill="#ffffff" stroke="#e2e8f0" />
  <circle cx="184" cy="387" r="18" fill="${accent}" fill-opacity="0.16" />
  <circle cx="184" cy="387" r="7" fill="${accent}" />
  <text x="218" y="383" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="600" fill="#0f172a">${h1}</text>
  <text x="218" y="407" font-family="Segoe UI, Arial, sans-serif" font-size="14" fill="#64748b">Active on current page with instant keyboard shortcut support</text>

  <rect x="148" y="446" width="556" height="82" rx="14" fill="#ffffff" stroke="#e2e8f0" />
  <circle cx="184" cy="487" r="18" fill="#34a853" fill-opacity="0.16" />
  <circle cx="184" cy="487" r="7" fill="#34a853" />
  <text x="218" y="483" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="600" fill="#0f172a">${h2}</text>
  <text x="218" y="507" font-family="Segoe UI, Arial, sans-serif" font-size="14" fill="#64748b">Zero third-party trackers, encrypted local sync storage</text>

  <rect x="148" y="546" width="556" height="82" rx="14" fill="#ffffff" stroke="#e2e8f0" />
  <circle cx="184" cy="587" r="18" fill="#fbbc04" fill-opacity="0.2" />
  <circle cx="184" cy="587" r="7" fill="#ea8600" />
  <text x="218" y="583" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="600" fill="#0f172a">${h3}</text>
  <text x="218" y="607" font-family="Segoe UI, Arial, sans-serif" font-size="14" fill="#64748b">Lightweight service worker keeps Chrome memory usage minimal</text>

  <!-- Extension Floating Popup UI -->
  <rect x="768" y="136" width="396" height="560" rx="20" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
  <rect x="768" y="136" width="396" height="84" rx="20" fill="${accent}" />
  <rect x="768" y="186" width="396" height="34" fill="${accent}" />
  <text x="796" y="176" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" fill="#ffffff">${title}</text>
  <text x="796" y="202" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#e0f2fe">Extension Control Panel • Slide ${opts.variant}/3</text>

  <!-- Interactive Metrics Inside Extension Popup -->
  <rect x="794" y="246" width="164" height="88" rx="14" fill="#f8fafc" stroke="#e2e8f0" />
  <text x="812" y="276" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#64748b">Status</text>
  <text x="812" y="312" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#16a34a">Active</text>

  <rect x="974" y="246" width="164" height="88" rx="14" fill="#f8fafc" stroke="#e2e8f0" />
  <text x="992" y="276" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#64748b">Latency</text>
  <text x="992" y="312" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#0f172a">12 ms</text>

  <rect x="794" y="356" width="344" height="220" rx="14" fill="#f1f5f9" />
  <rect x="816" y="380" width="300" height="28" rx="8" fill="#ffffff" />
  <rect x="816" y="424" width="240" height="22" rx="6" fill="#cbd5e1" />
  <rect x="816" y="460" width="276" height="22" rx="6" fill="#cbd5e1" />
  <rect x="816" y="496" width="210" height="22" rx="6" fill="#cbd5e1" />
  <rect x="816" y="534" width="136" height="28" rx="14" fill="${accent}" />

  <rect x="794" y="600" width="344" height="52" rx="26" fill="${accent}" />
  <text x="966" y="632" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="600" fill="#ffffff">Apply in Active Tab</text>
</svg>`;
}
