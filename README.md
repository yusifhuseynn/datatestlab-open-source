# DataTestLab · Open Source Edition

**A browser-based practice engine for aspiring data analysts.**

[Original platform](https://datatestlab.vercel.app) · [Author portfolio](https://yusifhuseynn.github.io)

DataTestLab provides an Azerbaijani-language assessment experience across Excel, SQL, Python and Power BI. This standalone public edition demonstrates the assessment engine using 80 newly generated synthetic practice questions. The original platform's proprietary question collection (2,000+ questions, as described by its author) is not included.

## Features

- Four subject areas, 20 questions per session (15 multiple choice, 5 fill-in).
- Randomized question and option ordering, difficulty-based selection.
- 30-minute timer, question navigation and unanswered-question warning.
- Automatic scoring out of 100 and answer explanations.
- Responsive interface with light and dark themes.
- No account, email, API key or analytics tracking required.

## Quick start

Requires Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To build: `npm run build`. To test question selection: `node --test`.

## Architecture

```text
src/App.jsx          Assessment interface and scoring
src/questions.js     Synthetic examples and question selection
src/index.css        Global styling
tests/               Question-selection tests
```

React, Vite and Tailwind CSS. All demo scoring happens in the browser; this is a practice tool, not a secure examination or certification system. Demo answers are intentionally visible in source code.

## Privacy and scope

The public edition excludes the original question bank, production analytics identifiers, email delivery and external AI scoring endpoints. The original hosted product is separate; do not deploy this demo over it. Never put proprietary questions or credentials in a public repository or frontend bundle.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md). Maintainer: Yusif Huseynov.

License: the maintainer must select and add an open-source license before publication. No license grant is implied by this draft.
