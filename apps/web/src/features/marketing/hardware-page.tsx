import { PageIntro } from "./components/page-intro";
import { PageShell } from "./components/page-shell";
import { HardwareSection } from "./components/hardware-section";
import { HARDWARE_SECTION } from "./lib/hardware.content";

/** Página /hardware: equipos, reglas de acceso y garantía de instalación. */
export function HardwarePage() {
  return (
    <PageShell>
      <PageIntro
        eyebrow={HARDWARE_SECTION.eyebrow}
        title={HARDWARE_SECTION.title}
        description={HARDWARE_SECTION.description}
      />
      <HardwareSection showHeader={false} />
    </PageShell>
  );
}
