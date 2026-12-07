# Dependencies

One line per dependency (S-08): what it is for, licence, and why nothing already present does the job. Exact versions live in pnpm-lock.yaml.

| Package | Where | Purpose | Licence |
|---------|-------|---------|---------|
| typescript | root | One compiler version for API and web. Pinned to 6.0.x because typescript-eslint supports TypeScript below 6.1 | Apache-2.0 |
| eslint, typescript-eslint | root | Lint rules that fail the build | MIT |
| dependency-cruiser | root | Enforces the import boundaries | MIT |
| vitest | root | Unit test runner | MIT |
| @types/node | root | Node typings, matched to the Node 24 line | MIT |
| next (16.4.6) | apps/web | Web framework chosen in decision N1: server-rendered public pages, the /api rewrite and middleware. A static Vite app cannot do the rewrite on its host. Typechecks and builds under TypeScript 6.0.3. Raised from 16.4.3 to 16.4.6 (published 2026-11-09, past the release-age check) for the advisories fixed in 16.4.5 (D-1) | MIT |
| react, react-dom (19.3.1) | apps/web | Required by Next.js; pinned to the version Next's peer range accepts | MIT |
| @types/react, @types/react-dom (19.3.0) | apps/web | Typings for React 19 under strict TypeScript | MIT |
| @nestjs/common (12.3.2) | apps/api | The API framework chosen in the Protocol: pipes, filters and routing for the one-gate architecture. Node 20 or later | MIT |
| class-validator (0.15.1), class-transformer (0.5.1) | apps/api | DTO validation with whitelist and forbidNonWhitelisted (C-02); required peers of @nestjs/common | MIT |
| reflect-metadata (0.2.2) | apps/api | Metadata that Nest and the validators read; required peer of @nestjs/common | Apache-2.0 |
| rxjs (7.8.2) | apps/api | Required peer of @nestjs/common | Apache-2.0 |
| @nestjs/core, @nestjs/platform-express (12.3.2) | apps/api | The Nest runtime and its Express HTTP adapter, versions matched to @nestjs/common. Node 20 or later | MIT |
| helmet (8.3.0) | apps/api | Security headers before the first deploy (P-07). Published 2026-07-12, past the release-age check | MIT |
| @nestjs/throttler (6.7.1) | apps/api | Global rate limiter and per-route limits (P-07, D-003). Published 2026-09-24, past the release-age check. In-memory store: per instance, resets on restart | MIT |
| pg (8.23.1) | apps/api | PostgreSQL driver under TypeORM. Published 2026-09-30, past the release-age check | MIT |
| typeorm (1.1.2) | apps/api | DataSource, pooled connection and later migrations (Backend document). No entities yet; synchronize and migrationsRun are always off. Published 2026-10-08, past the release-age check | MIT |
| @tanstack/react-query (5.104.2) | apps/web | Server-state cache and query client; the Frontend document keeps server data in TanStack Query only, and the legacy app used it. A release over two weeks old: 5.105.1 was published on 2026-11-01 | MIT |
| Outfit typeface file (an asset, not a package), from @fontsource-variable/outfit 5.3.0, published 2026-07-19 | apps/web | The design's font. One committed variable file, src/styles/fonts/outfit-latin-wght-normal.woff2 (32292 bytes, SHA-256 6c18d579fd87c3776be068b762cbc83fde3acb543d49eabd3ade842eb987e887), downloaded from https://cdn.jsdelivr.net/npm/@fontsource-variable/outfit@5.3.0/files/outfit-latin-wght-normal.woff2 and loaded with next/font/local, so a build never needs the network; next/font/google was the alternative. Its licence text sits beside it (OUTFIT-LICENSE.txt, SHA-256 0e5fcef5d93bfcae273c11c00f0bb453d3b5491860e1ac8b658767b7577c938f). Latin subset: no capital Y with diaeresis and no U+202F. Upkeep: download a newer release, update both checksums and this line | OFL-1.1 (SIL Open Font License 1.1) |
| jsdom (30.1.3) | apps/web | A browser-like page for component tests. Each spec opts in with a vitest-environment comment, so the root test configuration does not change. Published 2026-10-15, past the release-age check; 31.0.1 (2026-11-13) was the alternative. Needs Node 22.22.2, 24.15 or later; the repo runs Node 24 | MIT |
| @testing-library/react (16.3.3), @testing-library/dom (10.4.2) | apps/web | Renders a component and finds it by role and name, as a person or a screen reader would; the dom package is its required peer. Published 2026-08-27 and 2026-09-13, past the release-age check | MIT |
| @testing-library/user-event (14.6.8) | apps/web | Real click and keyboard sequences in component tests (a native button needs focus and Enter). No dependencies. Published 2026-10-13; releases 14.6.9 to 14.6.14 came in a burst after it, so I stayed on 14.6.8 | MIT |

CSS approach: plain CSS. The design tokens are CSS variables in apps/web/src/styles/tokens.css, a copy of design/tokens/tokens.css kept equal by a test, and each component gets a CSS Module. No styling package (F-P1 choices 1 and 2).
