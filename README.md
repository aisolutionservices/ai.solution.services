# AI Solution Services — Website source

Private-ownership static website for AI Solution Services, maintained by Prince Gupta. Built for GitHub Pages and the existing custom domain.

## Deployment structure
- Publish the repository root. Keep `index.html`, `en/`, `hi/`, `assets/`, `style.css`, `script.js`, `assistant.js`, `assistant-data.js`, and `CNAME` in their current locations.
- Keep `CNAME` at the repository root with `aisolutionservices.in`.
- Do not rename the language folders or move assets; the site uses relative paths.
- Keep the existing GitHub Pages repository/branch deployment configuration.

## Refinements in this release
- Updated English and Hindi homepage messaging and clearer primary actions.
- Improved responsive layout, cards, keyboard focus, touch targets, media presentation and reduced-motion behavior.
- Added a visitor-controlled light/dark theme toggle that follows the device preference until changed.
- Added quick-jump navigation to the long Services pages in both languages.
- Mobile navigation closes after a visitor follows a menu link.
- Preserved existing service prices, availability, payment destinations, forms, media, assistant files and static-site architecture.

## Service and integration notes
- Website design is delivered as HTML/CSS files. Hosting, domain registration, publishing and a built-in contact form are not included; the customer handles hosting and deployment.
- Services marked “Coming soon” are not currently offered.
- No customer reviews are published yet. Do not add invented testimonials or ratings.
- The review form depends on a separately hosted Google Apps Script endpoint; its server-side code is not in this repository. Verify the endpoint and linked Sheet with a real test submission.
- Enquiry forms hand off to WhatsApp or the visitor's email app. They do not create a server-side lead record.
- The 10% package discount applies to two or more different services from the same package group in one order.

## Local checks
Run `python tests/check_site.py` from the repository root. The check validates bilingual page structure, metadata, unique IDs, local references, key pages and JavaScript syntax. For a local preview, run any static HTTP server from the repository root.

## Ownership
© 2026 AI Solution Services. All rights reserved. Source code, content and visual design are private intellectual property of Prince Gupta, except third-party assets/fonts under their respective licences.
