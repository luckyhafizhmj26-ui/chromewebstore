import { StoreInfoPage } from "@/components/StoreInfoPage";

export default function TermsPage() {
  return (
    <StoreInfoPage
      title="Terms of Service"
      subtitle="Guidelines for browsing, reviewing, and publishing items in the Chrome Web Store."
      sections={[
        {
          heading: "Store Usage & Reviews",
          body: "Users may explore extensions and themes, manage personal installations, and submit constructive star ratings and reviews. Reviews should accurately describe your experience with the listing.",
        },
        {
          heading: "Publisher Standards",
          body: "Developers publishing to the store must provide accurate descriptions, valid Manifest V3 permissions, and honest privacy practice disclosures matching the functionality of their extension or theme.",
        },
      ]}
    />
  );
}
