import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import sitemap from "@astrojs/sitemap";
export default defineConfig({
  markdown: { shikiConfig: { theme: "github-dark-high-contrast" } },
  integrations: [
    sitemap({
      filter: (url) =>
        !new URL(url).pathname.startsWith("/de/") &&
        !/\/docs\/\d{4}\.\d+\.\d+\.\d+\//.test(new URL(url).pathname),
      i18n: { defaultLocale: "root", locales: { root: "de", en: "en" } },
    }),
    starlight({
      title: "erp4us",
      favicon: "/brand/favicon.svg",
      defaultLocale: "root",
      locales: {
        root: { label: "Deutsch", lang: "de" },
        en: { label: "English" },
      },
      disable404Route: true,
      pagefind: false,
      expressiveCode: false,
      credits: false,
    }),
  ],
  site: process.env.SITE_URL || "https://erp4us.org",
  output: "static",
  trailingSlash: "always",
});
