# Changelog

This file starts at 0.1.7. The changes of earlier versions are in the git history between
the version tags (https://github.com/polydoc-tech/n8n-nodes-polydoc/tags). 0.1.0 is on npm
without a tag. Dates are the npm publish date, in UTC.

## 0.1.10 - 2026-12-31

- HTML/URL to PDF has a PDF/A (Archiving) field with the levels PDF/A-1b, PDF/A-2b and
  PDF/A-3b. HTML/URL to PDF and Generate E-Invoice have a PDF/UA (Accessible PDF) switch.
  Before, both options needed Advanced (JSON). Workflows that set them there keep working,
  and Advanced (JSON) wins over the fields.
- Verify PDF/A and Verify PDF/UA have PolyDoc check the PDF with veraPDF. If it breaks a
  rule, the node returns an error that lists the failed rules, and no PDF.
- When the PolyDoc API refuses a request, the node shows the API's own message. Before, n8n
  showed a generic text such as "Your request is invalid or could not be processed by the
  service". This also makes the field names added in 0.1.8 visible inside n8n.
- Generate E-Invoice no longer offers the profiles Minimum and Basic WL. The PolyDoc API
  refuses both, so a workflow that uses one already fails: choose Basic, EN 16931 or
  Extended instead.

## 0.1.9 - 2026-12-14

- The node and its credential have an icon for n8n's light and dark themes. The credential
  had no icon before.
- The node can be used as a tool by n8n's AI Agent node (`usableAsTool`).
- The node declares its input and output with `NodeConnectionTypes.Main` from
  `n8n-workflow`.
- Source, Standard, Profile, Invoice Data and Delivery are marked as required fields.
- The codex file names the node `n8n-nodes-polydoc.polyDoc`.

## 0.1.8 - 2026-12-14

- When the PolyDoc API rejects a request at validation, the error message now names each
  failing field and the reason. A missing issue date ends in
  `(eInvoice.invoice.issueDate: must have required property 'issueDate')`. Before, the
  message said only "Request validation failed".

## 0.1.7 - 2026-10-26

- Generate E-Invoice shows the PDF Options, so the page format, margins and the other
  layout options of the PDF can be set there too.
- The workflow templates in `templates/` were reworked. They are in the repository, not in
  the npm package.
