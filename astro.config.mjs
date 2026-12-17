import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
export default defineConfig({
  integrations: [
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
  site: process.env.SITE_URL || "https://erp4us-org.github.io",
  output: "static",
  trailingSlash: "always",
});
