import { useMemo, useState } from 'react';
import { format, differenceInCalendarDays, parseISO } from 'date-fns';
import { IconAlertTriangle, IconPlus, IconInbox, IconUsersGroup } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor } from '@/config/plan';
import type { EnrichedMaengelmeldungen } from '@/types/enriched';
import { LOOKUP_OPTIONS } from '@/types/app';
import { lookupKey } from '@/lib/formatters';
import { tx, appLabel } from '@/i18n';
import { useClock, gruss, namen, undoToast } from '@/lib/polish';
import { Button } from '@/components/ui/button';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { KanbanWidget, type KanbanCard, type KanbanColumn, type KanbanTone } from '@/components/widgets/KanbanWidget';
import { ChartWidget, type ChartRow } from '@/components/widgets/ChartWidget';
import { MaengelMeldenQr } from '@/components/widgets/JoinQr';

type Filter = 'all' | 'neu' | 'ohneTeam';

const NEXT_STATUS: Record<string, string> = { neu: 'in_pruefung', in_pruefung: 'beauftragt', beauftragt: 'erledigt' };

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type !== 'maengelmeldungen') return undefined;
      const go = advanceAction(top.record);
      return go ?? undefined;
    },
  });
  const clock = useClock();
  const [filter, setFilter] = useState<Filter>('all');
  const enriched: EnrichedMaengelmeldungen[] = crud.enriched.maengelmeldungen;

  const statusOf = (r: EnrichedMaengelmeldungen) => lookupKey(r.fields.status) ?? 'neu';
  const isOpen = (r: EnrichedMaengelmeldungen) => !['erledigt', 'abgelehnt'].includes(statusOf(r));
  const hasTeam = (r: EnrichedMaengelmeldungen) => !!r.fields.bauhof_team;
  const isDanger = (r: EnrichedMaengelmeldungen) => lookupKey(r.fields.kategorie) === 'gefahr_leib_leben';
  const dateOf = (r: EnrichedMaengelmeldungen) => r.fields.meldedatum ?? r.createdat ?? '';

  function advanceAction(r: EnrichedMaengelmeldungen): { label: string; onClick: () => void } | null {
    const next = NEXT_STATUS[statusOf(r)];
    if (!next) return null;
    const go = flowActionFor('maengelmeldungen', 'status', r.record_id, next);
    if (!go) return null;
    const label = next === 'in_pruefung' ? tx('Prüfen') : next === 'beauftragt' ? tx('Beauftragen') : tx('Abschließen');
    return { label, onClick: go };
  }

  // Sichtbar: nicht erledigt, oder Erledigung < 30 Tage her; älteste zuerst
  const visible = useMemo(() => {
    const today = parseISO(format(clock, 'yyyy-MM-dd'));
    return enriched
      .filter(r => {
        if (statusOf(r) !== 'erledigt') return true;
        if (!r.fields.erledigt_am) return true;
        return differenceInCalendarDays(today, parseISO(r.fields.erledigt_am.slice(0, 10))) < 30;
      })
      .sort((a, b) => dateOf(a).localeCompare(dateOf(b)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enriched, clock]);

  const open = visible.filter(isOpen);
  const neu = open.filter(r => statusOf(r) === 'neu');
  const ohneTeam = open.filter(r => !hasTeam(r));
  const danger = open.filter(isDanger);

  const shown = visible.filter(r => filter === 'all' ? true : filter === 'neu' ? statusOf(r) === 'neu' : isOpen(r) && !hasTeam(r));

  const columns: KanbanColumn[] = (LOOKUP_OPTIONS['maengelmeldungen']?.['status'] ?? []).map(o => ({ key: o.key, label: o.label }));

  const cards: KanbanCard[] = [...shown]
    .sort((a, b) => Number(isDanger(b) && isOpen(b)) - Number(isDanger(a) && isOpen(a)) || dateOf(a).localeCompare(dateOf(b)))
    .map(r => {
      const st = statusOf(r);
      const tone: KanbanTone = st === 'erledigt' ? 'success' : st === 'neu' ? 'primary' : 'default';
      const when = dateOf(r) ? format(parseISO(dateOf(r)), 'dd.MM.') : '';
      return {
        id: `maengel:${r.record_id}`,
        column: st,
        title: r.fields.kategorie?.label ?? tx('Ohne Kategorie'),
        subtitle: [when, r.bauhof_teamName, r.fields.beschreibung].filter(Boolean).join(' · ').slice(0, 90),
        tone,
      };
    });

  const openDetailById = (id: string) => {
    const r = enriched.find(x => x.record_id === id);
    if (r) crud.maengelmeldungen.openDetail(r);
  };

  const moveCard = (cardId: string, newColumn: string) => {
    const rid = cardId.split(':')[1];
    if (!rid) return;
    const go = flowActionFor('maengelmeldungen', 'status', rid, newColumn);
    if (go) { go(); undoToast(tx('Statuswechsel im Ablauf öffnen')); return; }
    return tx('Diesen Statuswechsel bitte über die Meldung selbst vornehmen.');
  };

  const oldest = open[0];
  const chartRows: ChartRow<EnrichedMaengelmeldungen>[] = open.map(r => ({ id: `maengel:${r.record_id}`, data: r }));

  // Kontextzeile — nennt in jedem Zweig Dinge, nicht nur Zahlen
  const kat = (r: EnrichedMaengelmeldungen) => r.fields.kategorie?.label ?? tx('Meldung');
  let context: string;
  if (visible.length === 0) {
    context = tx('Noch keine Meldungen — sobald jemand über die öffentliche Seite meldet, erscheint sie hier.');
  } else if (danger.length > 0) {
    context = tx`Achtung: ${namen(danger.map(kat))} wartet auf dich.`;
  } else if (neu.length > 0) {
    context = tx`Neu eingegangen: ${namen(neu.map(kat))}.`;
  } else if (oldest) {
    context = tx`Am längsten offen: ${kat(oldest)} vom ${oldest.fields.meldedatum ? format(parseISO(oldest.fields.meldedatum), 'dd.MM.') : ''}.`;
  } else {
    context = tx('Alles abgearbeitet — keine offenen Meldungen.');
  }

  const dangerAction = danger[0] ? advanceAction(danger[0]) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{context}</p>
        </div>
        {crud.maengelmeldungen.canWrite && (
          <Button onClick={() => crud.maengelmeldungen.openCreate({ status: 'neu', meldedatum: format(clock, "yyyy-MM-dd'T'HH:mm") })}>
            <IconPlus size={16} className="shrink-0" />
            <span>{tx('Meldung erfassen')}</span>
          </Button>
        )}
      </div>

      <DashboardGrid
        variant="wide"
        hero={danger.length > 0 && (
          <HeroBanner
            icon={<IconAlertTriangle size={18} />}
            action={dangerAction ?? { label: tx('Meldung öffnen'), onClick: () => crud.maengelmeldungen.openDetail(danger[0]) }}
          >
            <b>{tx`Gefahr für Leib und Leben: ${danger[0].fields.beschreibung ?? ''}`}</b>
            {danger.length > 1 ? ` ${tx`(+${danger.length - 1} weitere)`}` : ''}
          </HeroBanner>
        )}
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Neu, ungeprüft')}
              value={neu.length}
              icon={<IconInbox size={18} className="text-muted-foreground" />}
              tone={neu.length > 0 ? 'primary' : 'default'}
              onClick={() => setFilter(f => f === 'neu' ? 'all' : 'neu')}
              active={filter === 'neu'}
            />
            <StatStripItem
              title={tx('Ohne Bauhof-Team')}
              value={ohneTeam.length}
              icon={<IconUsersGroup size={18} className="text-muted-foreground" />}
              tone={ohneTeam.length > 0 ? 'warning' : 'default'}
              onClick={() => setFilter(f => f === 'ohneTeam' ? 'all' : 'ohneTeam')}
              active={filter === 'ohneTeam'}
            />
          </StatStrip>
        }
        primary={
          <KanbanWidget
            cards={cards}
            columns={columns}
            defaultCollapsed={['abgelehnt']}
            onCardClick={c => openDetailById(c.id.split(':')[1] ?? '')}
            onCardMove={moveCard}
            onAddCard={crud.maengelmeldungen.canWrite ? (col => crud.maengelmeldungen.openCreate({ status: col, meldedatum: format(clock, "yyyy-MM-dd'T'HH:mm") })) : undefined}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Wartet am längsten')}
              items={open.slice(0, 5).map(r => {
                const go = advanceAction(r);
                const days = dateOf(r) ? differenceInCalendarDays(clock, parseISO(dateOf(r))) : 0;
                return {
                  id: r.record_id,
                  title: kat(r),
                  secondLine: (
                    <>
                      <span className="font-medium">{r.fields.status?.label}</span>
                      <span className="text-muted-foreground"> · {days <= 0 ? tx('heute gemeldet') : tx`seit ${days} Tagen`}{r.bauhof_teamName ? ` · ${r.bauhof_teamName}` : ''}</span>
                    </>
                  ),
                  action: go ?? undefined,
                };
              })}
              onItemClick={openDetailById}
              empty={{ text: tx('Keine offenen Meldungen — alles erledigt.') }}
            />
            <ChartWidget<EnrichedMaengelmeldungen>
              title={tx('Offene Meldungen je Bauhof-Team')}
              rows={chartRows}
              dimension={{ kind: 'category', accessor: r => r.data.bauhof_teamName || null, label: appLabel('bauhof_teams') }}
            />
            <div className="overflow-hidden rounded-[27px] bg-card p-5 shadow-lg">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{tx('Öffentliche Seite')}</h3>
              <p className="mt-1 mb-3 text-sm text-muted-foreground">{tx('Link oder QR-Code zum Melden von Mängeln und zur Karte.')}</p>
              <MaengelMeldenQr size={140} />
            </div>
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
