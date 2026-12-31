import { StoreInfoPage } from "@/components/StoreInfoPage";

export default function HelpPage() {
  return (
    <StoreInfoPage
      title="Help"
      subtitle="Quick answers for installing items, managing extensions, and publishing releases."
      sections={[
        {
          heading: "Installing & Managing Items",
          body: "Open any extension or theme page and click 'Add to Chrome' to add it to your active items list. Use 'My Items' (in the 9-dots launcher menu) to pause, resume, or remove installed extensions.",
        },
        {
          heading: "Publishing in the Developer Dashboard",
          body: "Sign in using the quick Demo Developer button or register a Developer account, then visit the Developer Dashboard to submit new extensions or themes and publish version updates.",
        },
      ]}
    />
  );
}
