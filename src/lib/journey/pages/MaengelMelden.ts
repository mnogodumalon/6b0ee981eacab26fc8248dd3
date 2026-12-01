/**
 * useMaengelMeldenPage — the workings of the public page „maengel-melden“, generated from the plan.
 *
 * Bürgerinnen und Bürger melden ohne Anmeldung einen Mangel: Ort auf der Karte antippen (das Handy darf seinen Standort vorschlagen), Kategorie, kurze Beschreibung, optional ein bis drei Fotos. Name und E-Mail sind freiwillig, bei einer E-Mail muss die Einwilligung angekreuzt werden. Bei der Kategorie Gefahr für Leib und Leben steht ganz oben deutlich der Hinweis, sofort die 112 anzurufen, die Meldung kann trotzdem abgeschickt werden. Das Feld „Bitte dieses Feld leer lassen“ ist ein versteckter Spamschutz. Die Seite zeigt als Karte alle Meldungen mit Kategorie, Beschreibung, Fotos, Datum und Status, ohne Namen, E-Mail-Adressen und interne Notizen. Erledigte Meldungen, die älter als 30 Tage sind, erscheinen nicht mehr. Nach dem Absenden erscheint die Vorgangsnummer.
 *
 * A surface draws what this returns and nothing else: it loads no config, makes no port,
 * reads no link and sends nothing itself.
 *
 *   const page = useMaengelMeldenPage();
 *   switch (page.state) { case 'open': …; case 'sent': …; case 'empty': …; … }
 *
 * States: loading · unavailable (not published, or it could not be read — `retry`) ·
 * missing-link (opened without its record, or the record is gone) · empty (nothing to answer
 * right now) · open (the visitor makes the entry) · sent (just sent — `entry.another()`).
 */
import { useEffect, useMemo, useState } from 'react';
import { fieldText, usePublicEntry, type JourneyRecord, type PublicEntryView } from '@/lib/journey';
import type { EntityKey } from '@/lib/journey/rules';
import { usePublicPage, type PublicPageBase } from '@/lib/journey/usePublicPage';
import { ENTRIES } from '@/config/entries';

export const MaengelMeldenSlug = 'maengel-melden';

export type MaengelMeldenState = 'loading' | 'unavailable' | 'missing-link' | 'empty' | 'open' | 'sent';
export type MaengelMeldenFactKey = never;

export interface MaengelMeldenFact {
  key: MaengelMeldenFactKey;
  /** the field's label in the structure */
  label: string;
  /** the value as text (dates and choices formatted); never empty — an empty field is no fact */
  text: string;
}

export interface MaengelMeldenPage {
  state: MaengelMeldenState;
  /** the link record's name, else the page's own title */
  heading: string;
  /** the page's sentence under the heading (the owner's words, Seitenverwaltung) */
  lead: string;
  /** what the page says about its link record, in the plan's order; only filled fields */
  facts: MaengelMeldenFact[];
  fact(key: MaengelMeldenFactKey): string;
  /** the link record, once read */
  record: JourneyRecord | null;
  /** the entry: the shown record, the visitor's input and send, what was sent, the entries so far */
  entry: PublicEntryView;
  retry(): void;
  base: PublicPageBase;
}

const FACTS: Array<{ key: MaengelMeldenFactKey; label: string }> = [];
const HEAD: EntityKey | null = null;
/** the design's steps: the visitor fields each step asks — [] = one card (checked against the page before the code) */
const STEPS: string[][] = [["standort"], ["kategorie", "beschreibung", "foto_1", "foto_2", "foto_3"], ["vorname", "nachname", "email", "einwilligung_email", "kontakt_pruefung"]];
/** the design's last step „Alles richtig?“ before the send */
const REVIEW = false;

export function useMaengelMeldenPage(): MaengelMeldenPage {
  const base = usePublicPage(MaengelMeldenSlug);
  const entry = usePublicEntry({ port: base.port, spec: ENTRIES[MaengelMeldenSlug], linkedId: base.linkedId, draftKey: MaengelMeldenSlug, steps: STEPS, review: REVIEW });
  // the link record: read by its id (through a record's door the parent has no collection)
  const [record, setRecord] = useState<JourneyRecord | null>(null);
  const [head, setHead] = useState<'loading' | 'ok' | 'gone' | 'error'>(HEAD ? 'loading' : 'ok');
  const [round, setRound] = useState(0);
  useEffect(() => {
    let alive = true;
    if (!HEAD || !base.port || !base.linkedId) return;
    setHead('loading');
    base.port.get(HEAD, base.linkedId)
      .then(r => { if (alive) { setRecord(r); setHead(r ? 'ok' : 'gone'); } })
      .catch(() => { if (alive) setHead('error'); });
    return () => { alive = false; };
  }, [base.port, base.linkedId, round]);
  const facts = useMemo(
    () => (record ? FACTS.map(f => ({ ...f, text: fieldText(record, f.key) })).filter(f => f.text) : []),
    [record],
  );
  const state: MaengelMeldenState = base.status === 'loading' ? 'loading'
    : base.status === 'unavailable' ? 'unavailable'
      : base.status === 'missing-link' ? 'missing-link'
        : head === 'loading' ? 'loading'
          : head === 'error' ? 'unavailable'
            : head === 'gone' ? 'missing-link'
              : entry.status === 'loading' ? 'loading'
                : entry.status === 'error' ? 'unavailable'
                  : entry.status === 'done' ? 'sent'
                    : entry.status === 'empty' ? 'empty' : 'open';
  return {
    state,
    heading: base.title,
    lead: base.description,
    facts,
    fact: key => facts.find(f => f.key === key)?.text ?? '',
    record,
    entry,
    retry: () => { setRound(n => n + 1); entry.reload(); },
    base,
  };
}
