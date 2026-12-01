/**
 * widgets/JoinQr.tsx — the plan's public pages as BOUND QR codes and links.
 *
 * @since 2026-11-26 (a QR view asked for its page by an entity the page has no link to and
 *        read „noch nicht veröffentlicht“ over a published page)
 *
 * GENERATED FROM THE PLAN — one component and one hook per public page, already tied to
 * its page. Place it; never name an entity or a slug, never call PublicPageQr or
 * usePublicPageLink yourself for a page listed here:
 *   <MaengelMeldenQr size="34vh" />   → #/public/maengel-melden (one link for everybody)
 *   <StatusAbfragenQr size="34vh" />   → #/public/status-abfragen (one link for everybody)
 * Every component takes the QR's own props (size, showLink, linkClassName …).
 */
import { PublicPageQr, usePublicPageLink, type PublicPageQrProps } from '@/components/widgets/PublicPageQr';

type QrProps = Omit<PublicPageQrProps, 'entity' | 'recordId' | 'page'>;
type ForRecord = QrProps & { recordId: string | null | undefined };

/** „maengel-melden“ — one link for everybody — Bürgerinnen und Bürger melden ohne Anmeldung einen Mangel: Ort auf der Karte antippen (das Handy darf seinen Standort vorschlagen), Kategorie, kurze Beschreibun */
export function MaengelMeldenQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="maengel-melden" {...qr} />;
}
export function useMaengelMeldenLink() {
  return usePublicPageLink('', null, 'maengel-melden');
}

/** „status-abfragen“ — one link for everybody — Wer eine Meldung abgegeben hat, gibt seine Vorgangsnummer ein und sieht den aktuellen Status seiner Meldung. Die Seite zeigt nur Vorgangsnummer, Kategorie, Meld */
export function StatusAbfragenQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="status-abfragen" {...qr} />;
}
export function useStatusAbfragenLink() {
  return usePublicPageLink('', null, 'status-abfragen');
}
