import { StoreInfoPage } from "@/components/StoreInfoPage";

export default function PrivacyPage() {
  return (
    <StoreInfoPage
      title="Privacy Policy"
      subtitle="Transparent data disclosures and permission controls across every store listing."
      sections={[
        {
          heading: "Publisher Privacy Disclosures",
          body: "Every extension listing includes a dedicated Privacy practices section detailing requested Chrome API permissions, whether user data is collected, and publisher certification that data is never sold to third parties.",
        },
        {
          heading: "Local Session & Cookie Storage",
          body: "Authentication sessions use HTTP-only signed tokens, while guest install previews are stored locally in browser cookies so you can test adding, pausing, and removing items safely.",
        },
      ]}
    />
  );
}
