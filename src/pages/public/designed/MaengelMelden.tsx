// Generated from the plan — the page „maengel-melden“: its workings are the hook, its look the design.
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { ENTRY_DESIGNS } from '@/config/designs';
import { useMaengelMeldenPage } from '@/lib/journey/pages/MaengelMelden';

export default function MaengelMelden() {
  return <DesignedEntry page={useMaengelMeldenPage()} design={ENTRY_DESIGNS['maengel-melden']} />;
}
