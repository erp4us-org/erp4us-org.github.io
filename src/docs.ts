import { getCollection } from "astro:content";
import { path, type Locale } from "./site";

export const guidePath = (locale: Locale, slug: string) =>
  `${path(locale, "docs")}${slug}/`;

/** Operator guides in reading order; every locale has the same set. */
export const guides = async (locale?: Locale) => {
  const entries = await getCollection("docs");
  for (const key of ["slug", "translationKey", "order"] as const) {
    const ids = entries.map(({ data }) => `${data.locale}:${data[key]}`);
    if (new Set(ids).size !== ids.length)
      throw new Error(`Duplicate docs ${key}`);
  }
  return entries
    .filter(({ data }) => !locale || data.locale === locale)
    .sort((a, b) => a.data.order - b.data.order);
};
