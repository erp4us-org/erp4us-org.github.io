import { createHash } from "node:crypto";
import type { APIRoute } from "astro";
import { guidePath, snapshots, type Guide } from "../../../../docs";
import { catalogs, type Locale } from "../../../../site";

// Only explicitly marked user guidance is eligible for public how-to answers.
function passages(guides: Guide[], version: string) {
  const index = new Map();
  for (const { body, data } of guides) {
    if (!data.help || data.audience !== "user") continue;
    const { id, anchor } = data.help;
    const section = body?.split(`<a id="${anchor}"></a>`);
    const match = section?.[1]
      ?.trimStart()
      .match(/^## ([^\n]+)\n\n([^\n]+)(?:\n|$)/);
    if (!match || section?.length !== 2 || index.has(id))
      throw Error(`Expected a unique heading and plain text summary for ${id}`);
    const [, heading, text] = match;
    index.set(id, {
      heading,
      text,
      audience: data.audience,
      path: `${guidePath(data.locale, version, data.slug)}#${anchor}`,
      digest: createHash("sha256").update(match[0]).digest("hex"),
    });
  }
  return Object.fromEntries(index);
}

export async function getStaticPaths() {
  const paths = [];
  for (const locale of Object.keys(catalogs) as Locale[]) {
    for (const [version, guides] of await snapshots(locale)) {
      paths.push({
        params: { locale, version },
        props: { sections: passages(guides, version) },
      });
    }
  }
  return paths;
}

export const GET: APIRoute = ({ params, props }) =>
  Response.json({ ...params, sections: props.sections });
