import { StoreInfoPage } from "@/components/StoreInfoPage";

export default function AboutPage() {
  return (
    <StoreInfoPage
      title="About Chrome Web Store"
      subtitle="Curated marketplace for Chrome extensions and browser themes."
      sections={[
        {
          heading: "Extensions & Themes",
          body: "Discover productivity tools, AI writing assistants, developer utilities, privacy protections, and custom browser themes designed to personalize your Chrome workflow.",
        },
        {
          heading: "Developer Ecosystem",
          body: "Publishers can submit Manifest V3 extensions and themes, push version updates with changelogs, declare transparent privacy practices, and respond directly to user reviews via the Developer Dashboard.",
        },
      ]}
    />
  );
}
