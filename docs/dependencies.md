# Dependencies

Reviewed: **2026-08-28**. pnpm `12.0.0` and `pnpm-lock.yaml` define the dependency tree. `pnpm outdated` is empty and `pnpm audit` reports no vulnerabilities.

## Production

| Package              | Version | Purpose                              |
| -------------------- | ------: | ------------------------------------ |
| `animejs`            |   4.5.0 | Anime.js progress driver             |
| `gsap`               |  3.15.0 | Drivers, editors, cards, and plugins |
| `motion`             |  13.1.0 | Motion progress driver               |
| `react`, `react-dom` |  19.2.8 | SPA UI and mounting                  |
| `three`              | 0.185.1 | Progress timing and WebGL preview    |

## Development

| Package                            | Version |
| ---------------------------------- | ------: |
| `@tailwindcss/vite`, `tailwindcss` |   4.3.3 |
| `@testing-library/dom`             |  10.4.1 |
| `@testing-library/jest-dom`        |   7.0.1 |
| `@testing-library/react`           |  16.3.2 |
| `@types/node`                      |  26.2.0 |
| `@types/react`                     | 19.2.18 |
| `@types/react-dom`                 |  19.2.4 |
| `@types/three`                     | 0.185.4 |
| `@vitejs/plugin-react`             |   6.0.5 |
| `@vitest/coverage-v8`, `vitest`    |  4.1.10 |
| `happy-dom`                        | 20.11.2 |
| `knip`                             |  6.32.2 |
| `typescript`                       |   7.0.2 |
| `vite`                             |   8.2.1 |
| `vite-plus`                        |   0.2.9 |

OXC arrives through Vite+. Knip ignores `animejs`, `motion`, and `three` only for dependency detection because they load dynamically; their source, types, tests, and build output still pass through the normal gates.

## Current update

| Change                                     | Reason and verification                                                      |
| ------------------------------------------ | ---------------------------------------------------------------------------- |
| `motion` 13.0.0 -> 13.1.0                  | Minor update; driver types, tests, production build, and browser paths pass. |
| `vite-plus` 0.2.8 -> 0.2.9                 | Current OXC/Vite+ toolchain; lint, format, and check pass.                   |
| `knip` 6.32.0 -> 6.32.2                    | Current dead-code analysis; `knip --production` remains clean.               |
| `@testing-library/jest-dom` 7.0.0 -> 7.0.1 | Patch update; the existing assertions pass unchanged.                        |

Vite+ still powers OXC. Direct Vite remains the tested build boundary because an earlier full Vite+ migration omitted the Windows Rolldown binding from its generated core alias.

## Update policy

1. Run `pnpm outdated`.
2. Read official release notes for meaningful or major changes.
3. Run `pnpm update --latest`.
4. Repeat frozen install, audit, `pnpm run verify`, and `pnpm run smoke:ui`.
5. Update this document and record any tested exception.
