# erp4us website

Static project website and [English and German guides](https://erp4us-org.github.io/docs/).

## Develop

Use the Node version in `.nvmrc`, npm and Python 3.

```sh
npm ci
npm run dev
```

## Build and verify

```sh
npm run verify
GITHUB_SNAPSHOT=tests/fixtures/github.json npm run build && npm run links
```

`verify` runs Prettier, the catalog lint, the unit tests and `astro check`. Format changes with `npx prettier --write <files>`.

## Content

Edit both [guide collections](src/content/docs/) together. Keep `translationKey` and `slug` aligned. English (`src/i18n/en.json`) is the source catalog; every other catalog in `src/i18n/` must have the same keys. Register new locales in `src/site.ts`. The roadmap page summarizes [ROADMAP.md](https://github.com/erp4us-org/erp4us/blob/main/ROADMAP.md) in the application repository.
