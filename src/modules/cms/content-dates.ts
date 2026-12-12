import { isDeepStrictEqual } from "node:util";
import type { SiteSettings } from "./cms.entities";
import type { contactsInput } from "./cms.validation";
import type { z } from "zod";

type Contacts = z.infer<typeof contactsInput>;
type Dates = Record<string, string>;

// Older installations only have the timestamp of the settings row. Freeze it
// on the first tracked edit, then advance only the affected sections.
export function contentDates(row: SiteSettings): Dates {
  return (
    (row.data.contentDates as Dates | undefined) ?? {
      initial: row.updatedAt.toISOString(),
    }
  );
}

export function contactDates(row: SiteSettings, input: Contacts, now: string) {
  const dates = { ...contentDates(row) };
  for (const key of Object.keys(input) as (keyof Contacts)[]) {
    const previous = row.data[key];
    const next = input[key];
    if (isDeepStrictEqual(previous, next)) continue;
    if (key === "cityBriefs" || key === "serviceExamples") {
      const byKey = (value: unknown) =>
        new Map(
          (Array.isArray(value) ? value : []).map(
            (item: { city?: string; direction?: string }) =>
              [
                key === "cityBriefs" ? item.city : item.direction,
                item,
              ] as const,
          ),
        );
      const oldItems = byKey(previous),
        newItems = byKey(next);
      for (const id of new Set([...oldItems.keys(), ...newItems.keys()])) {
        if (id && !isDeepStrictEqual(oldItems.get(id), newItems.get(id)))
          dates[key + ":" + id] = now;
      }
    } else if (key.startsWith("catalog")) dates.catalog = now;
    else if (key.startsWith("work")) dates.work = now;
    else if (
      ![
        "coverHeight",
        "mobileCoverHeight",
        "galleryRatio",
        "additionalEmail",
      ].includes(key) &&
      (previous ?? "") !== (next ?? "")
    )
      dates.contacts = now;
  }
  return dates;
}
