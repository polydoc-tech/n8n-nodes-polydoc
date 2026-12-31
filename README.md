# n8n-nodes-polydoc

An [n8n](https://n8n.io) community node for [PolyDoc](https://polydoc.tech), an EU-hosted REST API that converts HTML or URLs to **PDF** and captures **screenshots**, with best-effort **PDF/A** and **PDF/UA** output and an optional veraPDF check.

One node, three operations:

- **HTML/URL to PDF** - layout, margins, page format, page ranges, bookmarks, PDF/A for archiving, Accessible PDF (PDF/UA).
- **Capture Screenshot** - PNG / JPEG / WebP, full page, viewport and device-pixel-ratio control.
- **Generate E-Invoice** - Factur-X or ZUGFeRD, profiles `basic`, `en16931` and `extended`, with the same PDF options (for example page format A4).

Content can come from a **URL**, an inline **HTML** string, or a saved **template** (with Liquid `templateData`). The result is returned as binary data by default, or uploaded to your **cloud storage** (presigned URL) or delivered to a **webhook**.

## Installation

In n8n: **Settings → Community Nodes → Install**, then enter `n8n-nodes-polydoc`.

Self-hosted (manual):

```bash
npm install n8n-nodes-polydoc
```

## Credentials

Create a **PolyDoc API** credential with an API key from [dashboard.polydoc.tech](https://dashboard.polydoc.tech) (API Keys). Toggle **Sandbox** to test with sandbox quota (watermarked output). The key is sent as `Authorization: Bearer <key>`.

## PDF/A and PDF/UA

- **PDF/A (Archiving)** converts the PDF to level PDF/A-1b, PDF/A-2b or PDF/A-3b (HTML/URL to PDF only; an e-invoice is always PDF/A-3b).
- **PDF/UA (Accessible PDF)** makes a tagged PDF that targets PDF/UA-1. It works for e-invoices too, and together with PDF/A.

Both are best-effort. Turn on **Verify PDF/A** or **Verify PDF/UA** to have PolyDoc check the PDF with veraPDF: if it breaks a rule, the node returns an error that lists the failed rules, and no PDF. A passed check covers what a machine can check. Whether the alt text and the reading order make sense, a person has to judge.

What the rules mean and how to fix them: [docs.polydoc.tech/guides/compliance/troubleshooting](https://docs.polydoc.tech/guides/compliance/troubleshooting/).

## Anything not in the UI?

Every operation has an **Additional Fields → Advanced (JSON)** escape hatch that is deep-merged into the request body, so any API capability not surfaced as a control (e.g. `pdf.watermark`, `pdf.encryption`, `render.*`, `request.*`) is still reachable. See the full request schema at [docs.polydoc.tech](https://docs.polydoc.tech).

## Development

```bash
npm install
npm run build      # tsc + copy icons into dist/
npm run lint       # eslint-plugin-n8n-nodes-base
npm run typecheck  # tsc over nodes/, credentials/ and test/
npm test           # unit tests
```

Live smoke test against the real API (uses sandbox quota):

```bash
POLYDOC_API_KEY=api_xxx POLYDOC_TEMPLATE_ID=jlE-whg npm run test:integration
```

## License

[MIT](./LICENSE)
