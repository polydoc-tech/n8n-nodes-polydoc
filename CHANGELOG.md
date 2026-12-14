# Changelog

This file starts at 0.1.7. The changes of earlier versions are in the git history between
the version tags (https://github.com/polydoc-tech/n8n-nodes-polydoc/tags). 0.1.0 is on npm
without a tag. Dates are the npm publish date, in UTC.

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
