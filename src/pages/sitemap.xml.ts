import type { APIRoute } from "astro";
import { articlePath, posts } from "../devlog";
import { handbookPaths } from "../docs";
import { catalogs, pages, path, type Locale } from "../site";
import { xml, xmlResponse } from "../xml";

export const GET: APIRoute = async ({ site }) => {
  const routes = (Object.keys(catalogs) as Locale[]).flatMap((locale) =>
    pages.map((page) => path(locale, page)),
  );
  routes.push(
    ...(await posts()).map(({ data }) => articlePath(data.locale, data.slug)),
  );
  for (const locale of Object.keys(catalogs) as Locale[]) {
    for (const { params, props } of await handbookPaths(locale))
      if (!props.version && params.guide)
        routes.push(`${path(locale, "docs")}${params.guide}/`);
  }
  return xmlResponse(
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes
      .map((route) => `<url><loc>${xml(new URL(route, site).href)}</loc></url>`)
      .join("")}</urlset>`,
  );
};
