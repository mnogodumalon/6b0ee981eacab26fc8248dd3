/**
 * useStatusAbfragenPage — the workings of the public list page „status-abfragen“, generated from the plan.
 *
 * Wer eine Meldung abgegeben hat, gibt seine Vorgangsnummer ein und sieht den aktuellen Status seiner Meldung. Die Seite zeigt nur Vorgangsnummer, Kategorie, Meldedatum, Status und Erledigungsdatum, keine Namen, E-Mail-Adressen oder internen Notizen.
 *
 * A surface draws what this returns and nothing else: it loads no config, makes no port and
 * reads nothing itself.
 *
 * States: loading · unavailable (not published, or the list could not be read — `retry`) · ready.
 */
import { usePublicList, type PublicListView } from '@/lib/journey/usePublicList';
import { usePublicPage, type PublicPageBase } from '@/lib/journey/usePublicPage';
import { LISTS } from '@/config/lists';
import { LIST_DESIGNS } from '@/config/designs';

export const StatusAbfragenSlug = 'status-abfragen';

export interface StatusAbfragenPage {
  state: 'loading' | 'unavailable' | 'ready';
  /** the page's own title (Seitenverwaltung) */
  heading: string;
  lead: string;
  list: PublicListView;
  retry(): void;
  base: PublicPageBase;
}

export function useStatusAbfragenPage(): StatusAbfragenPage {
  const base = usePublicPage(StatusAbfragenSlug);
  const design = LIST_DESIGNS[StatusAbfragenSlug];
  const list = usePublicList({ port: base.port, spec: LISTS[StatusAbfragenSlug], search: design.search, filters: design.filters });
  const state = base.status === 'loading' || base.status === 'missing-link' ? (base.status === 'loading' ? 'loading' : 'unavailable')
    : base.status === 'unavailable' ? 'unavailable'
      : list.status === 'loading' ? 'loading'
        : list.status === 'error' ? 'unavailable' : 'ready';
  return { state, heading: base.title, lead: base.description, list, retry: list.reload, base };
}
