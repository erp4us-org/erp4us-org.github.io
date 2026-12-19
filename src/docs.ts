import { getCollection, type CollectionEntry } from "astro:content";
import { path, type Locale } from "./site";
import { renamedGuides } from "./renamed";

// Platform tags, oldest first. Each tag identifies one immutable images.lock.
export const releases = ["2026.12.16.35", "2026.12.16.36"];
export const latest = releases[releases.length - 1]!;
export const audiences = ["user", "admin", "developer"] as const;
export type Guide = CollectionEntry<"guides">;

export function guidePath(locale: Locale, version: string, slug = "") {
  return (
    path(locale, "docs") +
    (version ? `${version}/` : "") +
    (slug ? `${slug}/` : "")
  );
}

/** Unchanged pages are shared. A dated revision replaces its predecessor only
 * from that tag onwards. The original, undated guides are the first snapshot. */
export async function snapshots(locale: Locale) {
  const entries = await getCollection(
    "guides",
    ({ data }) => data.locale === locale,
  );
  const pages = new Map<string, Guide>();
  const result = new Map<string, Guide[]>();
  for (const version of releases) {
    const changed = new Set<string>();
    for (const entry of entries) {
      const parts = entry.id.split("/");
      const since = parts.length === 2 ? releases[0] : parts[1];
      if (!since || !releases.includes(since))
        throw Error(`Unknown release: ${entry.id}`);
      if (since !== version) continue;
      const key = entry.data.translationKey;
      if (changed.has(key)) throw Error(`Duplicate revision: ${entry.id}`);
      changed.add(key);
      pages.set(key, entry);
    }
    const guides = [...pages.values()].sort(
      (a, b) => a.data.order - b.data.order,
    );
    for (const key of ["slug", "order"] as const) {
      if (new Set(guides.map((g) => g.data[key])).size !== guides.length)
        throw Error(`Duplicate ${key} in ${locale}/${version}`);
    }
    result.set(version, guides);
  }
  return result;
}

export async function handbookPaths(locale: Locale) {
  const editions = await snapshots(locale);
  return ["", ...releases].flatMap((version) => {
    const guides = editions.get(version || latest)!;
    return [undefined, ...guides].map((entry) => ({
      params: {
        guide:
          [version, entry?.data.slug].filter(Boolean).join("/") || undefined,
      },
      props: {
        locale,
        version,
        entry,
        guides,
        versions: ["", ...releases.toReversed()].map((tag) => {
          const target = editions
            .get(tag || latest)!
            .find((g) => g.data.translationKey === entry?.data.translationKey);
          return {
            tag,
            url: guidePath(locale, tag, target?.data.slug),
            index: !!entry && !target,
          };
        }),
      },
    }));
  });
}

/** Redirect stubs for renamed guides in every edition, pointing at `target`. */
export function renamedGuidePaths(target: Locale) {
  return ["", ...releases].flatMap((version) =>
    Object.entries(renamedGuides).map(([old, slug]) => ({
      params: { version: version || undefined, old },
      props: { to: guidePath(target, version, slug) },
    })),
  );
}
