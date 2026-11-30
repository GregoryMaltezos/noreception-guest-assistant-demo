# NoReception — Guest Assistant Architecture Demo

NoReception is a Next.js/TypeScript guest-information web app for QR-linked hotel and short-term-rental pages. This repository is a sanitized portfolio edition of the project: it contains a functional synthetic demo property and the reusable application architecture, without real client data, credentials, branding, analytics destinations, or conversation history.

## What this demonstrates

- Property-specific routing through `/p/[propertyId]`.
- Reusable Standard and Premium page templates.
- Separation of rendering templates, client configuration, and reusable modules.
- Deterministic multilingual assistant matching for stay information and recommendations.
- Recommendation modules with exact category matching before keyword matching.
- Context-aware assistant flows, menu actions, back navigation, and language switching.
- Optional live-weather integration behind a shared provider boundary.
- Shared emergency/contact rendering and a privacy-conscious analytics example.
- Responsive guest UI with light/dark themes and keyboard-friendly controls.

The published demo is intentionally synthetic. It is not presented as a production deployment or as evidence of performance beyond the checks listed below.

## Architecture

```mermaid
flowchart TD
  QR["Property QR link"] --> Route["Next.js dynamic route /p/[propertyId]"]
  Route --> Registry["Client registry"]
  Registry --> Config["Demo property configuration"]
  Route --> Template{"Page template"}
  Config --> Template
  Template --> Assistant["Assistant chat hook"]
  Assistant --> Matching["Matching + conversation context"]
  Assistant --> Recommendations["Recommendation engine"]
  Assistant --> Weather["Optional weather module"]
  Template --> Shared["Shared UI + contact/emergency helpers"]
  Shared --> Analytics["Optional internal analytics endpoint"]
```

The central design boundary is: `Templates` decide how a page renders, `Clients` provide property data, and `Modules` implement reusable behavior. Adding a new property should primarily add configuration and data rather than duplicate page components.

## Technology stack

- Next.js 16 App Router
- React 19
- TypeScript 5
- Tailwind CSS 4
- ESLint 9 with the Next.js configuration

## Run locally

```bash
npm install
npm run dev
```

The optional `.env.example` can be copied to `.env.local` with your platform's file-copy tool before starting the server.

Open `http://localhost:3000/p/demo-hotel`.

The demo does not require API credentials. Live weather is disabled in the synthetic configuration. The optional analytics webhook is configured only through `INTERNAL_ANALYTICS_WEBHOOK_URL` and is omitted by default.

## Screenshots

The screenshots below show the synthetic `/p/demo-hotel` property used in this repository:

![Desktop guest assistant view](docs/screenshots/demo-hotel-desktop.png)

![Full-page guest assistant view](docs/screenshots/demo-hotel-full-page.png)

## Asset and dependency provenance

No client-owned images, logos, icons, or other third-party media are included. The demo branding uses inline SVG placeholders authored for this portfolio copy. Dependencies are referenced through the package manifest and lockfile rather than vendored; review their respective licenses before redistribution in a commercial product.

## Validation

Run the available checks:

```bash
npm run lint
npm run build -- --webpack
```

The checks above were run against this copy. No automated test suite was present in the source project, so no test coverage claim is made.

## Status and limitations

Implemented in this demo: routing, reusable templates, synthetic property configuration, multilingual assistant flows, recommendation matching, optional weather abstraction, contact/emergency helpers, and analytics payload sanitization.

Not included: real client properties, production credentials, real brand assets, persistent analytics storage, authentication, an automated test suite, and deployment configuration. These are deliberate publication boundaries, not claims that the source project supports them.

## AI-assisted development transparency

The source project was developed with AI coding assistants and agentic workflows. Human involvement included defining product requirements, directing implementation, choosing the template/client/module boundaries, evaluating approaches, testing behavior, reviewing integrations, identifying defects, and setting acceptance criteria. AI assistance contributed to implementation and iteration; this repository does not claim that every line was written manually by one person.

## Roadmap

- Add unit and interaction tests for assistant matching and recommendation context transitions.
- Add a documented persistence boundary for analytics with retention and consent decisions.
- Add an explicit provider interface and contract tests for live weather.
- Add a deployment example that keeps property secrets outside the repository.

## License

Released under the MIT License; see [LICENSE](LICENSE). Third-party assets and real client materials from the source project are intentionally excluded.
