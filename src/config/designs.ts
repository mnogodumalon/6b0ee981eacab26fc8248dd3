/**
 * designs — how each planned public page LOOKS, as data (public-page-design).
 *
 * Decided by the plan's design call from the owner's words and drawn by a renderer per shape
 * (`@/components/public/DesignedVote`, `@/components/public/DesignedEntry`); the page's workings are its generated hook
 * (`@/lib/journey/pages/<Page>`). A new look is new data here — no page code changes.
 */
export interface VoteDesign {
  /** a plain title block, or an invitation: a tinted band, the occasion first */
  head: 'plain' | 'invitation';
  /** a short line above the heading */
  eyebrow: string;
  /** the sentence under the heading ('' = the page's own description) */
  lead: string;
  /** fields of the link record shown in the head, in order */
  facts: string[];
  /** the sentence above the options */
  question: string;
  /** everybody's answers side by side · one large card per option · a dense list with a bar */
  options: 'matrix' | 'cards' | 'list';
  /** how the others show on an option */
  people: 'names' | 'count' | 'hidden';
  /** the visitor's name before the options or after them */
  names: 'first' | 'last';
  /** choice key → the page's own word for it */
  choiceLabels: Record<string, string>;
  send: string;
  thanks: string;
  another: string;
  /** the closed page: the result as the page, or the table with a note */
  closed: 'result' | 'table';
  closedTitle: string;
  closedNote: string;
}

/** slug → the design of a VOTING page. Empty when the plan has no such page. */
export const DESIGNS: Record<string, VoteDesign> = {};

/** How a page where a visitor makes ONE entry looks (shape `entry`). Decided by the plan's
 *  design call; what the page does not have (a fact, a field, a list, a code) is taken out. */
export interface EntryDesign {
  /** a plain title block, or an invitation: a tinted band, the occasion first */
  head: 'plain' | 'invitation';
  /** a short line above the heading */
  eyebrow: string;
  /** the sentence under the heading ('' = the page's own description) */
  lead: string;
  /** fields of the link record shown in the head, in order */
  facts: string[];
  /** the record the visitor answers about: its title large as the page's question · a card above the form */
  subject: 'statement' | 'card';
  /** the sentence above the form */
  question: string;
  /** every visitor field, in the page's order (the design orders, it never drops one) */
  fields: string[];
  /** field → the page's label / placeholder for it ('' or absent = the structure's label, none) */
  labels: Record<string, string>;
  placeholders: Record<string, string>;
  /** '' = the renderer's own words */
  send: string;
  thanks: string;
  another: string;
  /** the device code after sending: shown (the visitor finds the entry again) or not */
  code: 'show' | 'hide';
  /** the entries so far: the list · their number · nothing */
  entries: 'list' | 'count' | 'hidden';
  /** the form in steps (each with its heading and fields, every visitor field in exactly one); [] = one card */
  steps: Array<{ title: string; fields: string[] }>;
  /** a last step „Alles richtig?“ before the send */
  review: boolean;
}

/** slug → the design of an ENTRY page. Empty when the plan has no such page. */
export const ENTRY_DESIGNS: Record<string, EntryDesign> = {
  "maengel-melden": {
    "head": "plain",
    "eyebrow": "Mängelmelder",
    "lead": "Schaden gesehen? Tippen Sie den Ort auf der Karte an und beschreiben Sie kurz, was los ist.",
    "facts": [],
    "subject": "card",
    "question": "Was möchten Sie melden?",
    "fields": [
      "standort",
      "kategorie",
      "beschreibung",
      "foto_1",
      "foto_2",
      "foto_3",
      "vorname",
      "nachname",
      "email",
      "einwilligung_email",
      "kontakt_pruefung"
    ],
    "labels": {
      "standort": "Wo ist der Mangel?",
      "kategorie": "Was für ein Mangel ist es?",
      "beschreibung": "Kurze Beschreibung",
      "foto_1": "Foto 1 (freiwillig)",
      "foto_2": "Foto 2 (freiwillig)",
      "foto_3": "Foto 3 (freiwillig)",
      "vorname": "Vorname (freiwillig)",
      "nachname": "Nachname (freiwillig)",
      "email": "E-Mail (freiwillig)"
    },
    "placeholders": {
      "standort": "Auf der Karte antippen",
      "beschreibung": "Was ist kaputt oder gefährlich?",
      "email": "name@beispiel.de"
    },
    "send": "Mangel melden",
    "thanks": "Danke für Ihre Meldung. Bitte notieren Sie sich Ihre Vorgangsnummer.",
    "another": "Weiteren Mangel melden",
    "code": "hide",
    "entries": "list",
    "steps": [
      {
        "title": "Wo",
        "fields": [
          "standort"
        ]
      },
      {
        "title": "Was",
        "fields": [
          "kategorie",
          "beschreibung",
          "foto_1",
          "foto_2",
          "foto_3"
        ]
      },
      {
        "title": "Kontakt (freiwillig)",
        "fields": [
          "vorname",
          "nachname",
          "email",
          "einwilligung_email",
          "kontakt_pruefung"
        ]
      }
    ],
    "review": false
  }
};

/** How a page visitors only READ looks (shape `list`: a directory, a map, the dates). Decided by the plan's
 *  design call, held against the page's columns before the code (`page_hooks.list_design`). */
export interface ListDesign {
  head: 'plain' | 'invitation';
  eyebrow: string;
  lead: string;
  /** cards · a dense list · a map (only a page that lists a place) */
  view: 'cards' | 'list' | 'map';
  /** the field that names a record */
  title: string;
  /** further listed fields, in order */
  details: string[];
  /** listed choice fields a visitor narrows by */
  filters: string[];
  /** a search box over the listed text fields */
  search: boolean;
  /** the sentence when nothing is to show ('' = the renderer's own) */
  empty: string;
}

/** slug → the design of a LIST page. Empty when the plan has no such page. */
export const LIST_DESIGNS: Record<string, ListDesign> = {
  "status-abfragen": {
    "head": "invitation",
    "eyebrow": "Ihre Meldung im Blick",
    "lead": "Geben Sie Ihre Vorgangsnummer ein und sehen Sie, wie weit die Bearbeitung ist.",
    "view": "list",
    "title": "vorgangsnummer",
    "details": [
      "kategorie",
      "status",
      "meldedatum",
      "erledigt_am"
    ],
    "filters": [
      "status"
    ],
    "search": true,
    "empty": "Zu dieser Vorgangsnummer haben wir keine Meldung gefunden."
  }
};
