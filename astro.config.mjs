import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import sitemap from "@astrojs/sitemap";
export default defineConfig({
  integrations: [
    sitemap({
      filter: (url) =>
        !/\/docs\/\d{4}\.\d+\.\d+\.\d+\//.test(new URL(url).pathname),
      i18n: { defaultLocale: "root", locales: { root: "en", de: "de" } },
    }),
    starlight({
      title: "erp4us",
      favicon: "/brand/favicon.svg",
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        de: { label: "Deutsch" },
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
