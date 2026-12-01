// Generated from the plan — the page „status-abfragen“: its workings are the hook, its look the design.
import { DesignedList } from '@/components/public/DesignedList';
import { LIST_DESIGNS } from '@/config/designs';
import { LISTS } from '@/config/lists';
import { useStatusAbfragenPage } from '@/lib/journey/pages/StatusAbfragen';

export default function StatusAbfragen() {
  return <DesignedList page={useStatusAbfragenPage()} design={LIST_DESIGNS['status-abfragen']} entity={LISTS['status-abfragen'].entity} />;
}
