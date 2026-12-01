/**
 * entries — the plan's ENTRY pages as data (public-page-design, shape `entry`), generated from
 * plan + structure (`orchestrator/entries.py`).
 *
 * A page where a visitor makes ONE entry — feedback on the linked event's active question, a
 * registration through a workshop's door, a plain guest book — is not hand-built: its hook
 * (`@/lib/journey/pages/<Page>`) runs `usePublicEntry` with this spec, and everything the entry
 * carries besides the typed fields is decided here, never by a surface.
 */
import type { EntrySpec } from '@/lib/journey';

/** slug → the page's entry pattern. Empty when the plan has no such page. */
export const ENTRIES: Record<string, EntrySpec> = {
  "maengel-melden": {
    "entity": "maengelmeldungen",
    "fields": [
      {
        "key": "kategorie",
        "required": true
      },
      {
        "key": "standort",
        "required": true
      },
      {
        "key": "beschreibung",
        "required": true
      },
      {
        "key": "foto_1",
        "required": false
      },
      {
        "key": "foto_2",
        "required": false
      },
      {
        "key": "foto_3",
        "required": false
      },
      {
        "key": "vorname",
        "required": false
      },
      {
        "key": "nachname",
        "required": false
      },
      {
        "key": "email",
        "required": false
      },
      {
        "key": "einwilligung_email",
        "required": false,
        "when": {
          "field": "email",
          "values": [],
          "op": "filled"
        }
      },
      {
        "key": "kontakt_pruefung",
        "required": false
      }
    ],
    "linkRef": null,
    "shownRef": null,
    "subject": null,
    "keyField": null,
    "deviceFields": [],
    "entries": {
      "columns": [
        "kategorie",
        "standort",
        "beschreibung",
        "foto_1",
        "foto_2",
        "foto_3",
        "meldedatum",
        "status",
        "vorgangsnummer"
      ],
      "by": "none",
      "ref": null
    },
    "reads": {},
    "systemFields": [],
    "multiRef": null,
    "parent": null,
    "children": null,
    "booking": null,
    "slot": null,
    "previews": [],
    "overview": null,
    "capacity": null
  }
};
