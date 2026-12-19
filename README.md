# Not Another Business System

Static project website and [English and German guides](https://erp4us.org/docs/).

German is served at `/` and English at `/en/`. Legacy `/de/` pages use static redirects. Keep those aliases out of the sitemap.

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

Edit both [guide collections](src/content/docs/) together. Keep `translationKey` and `slug` aligned. English (`src/i18n/en.json`) is the source catalog; every other catalog in `src/i18n/` must have the same keys. Register new locales in `src/site.ts`. The roadmap page summarizes [ROADMAP.md](https://github.com/notbs-org/core/blob/main/ROADMAP.md) in the application repository.

## Publishing a handbook release

Check the Platform tag's `images.lock` against the service and Workspace revisions. Append the tag to [the release list](src/docs.ts) in the same change. The undated guides are the first edition. Put new or changed pages under `{en,de}/YYYY.MM.DD.N/` with the same translation key for revisions. Unchanged pages carry forward. `/docs/` and `/de/docs/` show the newest published edition; a release after `docs/` pins it.

For Workspace help, follow the [goods receipt example](src/content/docs/en/goods-receipt.md). Keep the help ID and anchor stable in both languages. The heading and first plain paragraph after the anchor supply the citation and answer in `/docs/help/<release>/<locale>.json`. Only marked user sections enter this index. Check the link with the matching Workspace change.
