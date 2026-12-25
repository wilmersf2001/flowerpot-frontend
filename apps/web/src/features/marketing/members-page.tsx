import { PageIntro } from "./components/page-intro";
import { PageShell } from "./components/page-shell";
import { MembersSection } from "./components/members-section";
import { MEMBERS_SECTION } from "./lib/marketing.content";

/** Página /socios: gimnasios y todos los testimonios publicados. */
export function MembersPage() {
  return (
    <PageShell>
      <PageIntro
        eyebrow={MEMBERS_SECTION.eyebrow}
        title={MEMBERS_SECTION.title}
        description={MEMBERS_SECTION.description}
      />
      <MembersSection showHeader={false} />
    </PageShell>
  );
}
