# Dependencias

Revisión: **2026-08-09**. pnpm `11.20.0` y `pnpm-lock.yaml` gobiernan el árbol. `pnpm outdated`
queda vacío, `pnpm audit` reporta cero vulnerabilidades y `pnpm peers check` no encuentra conflictos.

## Producción

| Paquete              | Versión | Uso                                |
| -------------------- | ------: | ---------------------------------- |
| `animejs`            |   4.5.0 | Driver Anime.js                    |
| `gsap`               |  3.15.0 | Drivers, editores, cards y plugins |
| `motion`             |  13.0.0 | Driver Motion                      |
| `react`, `react-dom` |  19.2.8 | UI y montaje de la SPA             |
| `three`              | 0.185.1 | Driver temporal y preview WebGL    |

## Desarrollo

| Paquete                            | Versión |
| ---------------------------------- | ------: |
| `@tailwindcss/vite`, `tailwindcss` |   4.3.3 |
| `@testing-library/dom`             |  10.4.1 |
| `@testing-library/jest-dom`        |   7.0.0 |
| `@testing-library/react`           |  16.3.2 |
| `@types/node`                      |  26.2.0 |
| `@types/react`                     | 19.2.18 |
| `@types/react-dom`                 |  19.2.4 |
| `@types/three`                     | 0.185.4 |
| `@vitejs/plugin-react`             |   6.0.5 |
| `@vitest/coverage-v8`, `vitest`    |  4.1.10 |
| `happy-dom`                        | 20.11.2 |
| `knip`                             |  6.32.0 |
| `typescript`                       |   7.0.2 |
| `vite`                             |   8.2.1 |
| `vite-plus`                        |   0.2.8 |

OXC llega por Vite+. Knip ignora `animejs`, `motion` y `three` sólo en la detección de dependencias
porque se importan dinámicamente; sus archivos, tipos, tests y build siguen dentro de los gates.

## Changelogs revisados en esta actualización

| Cambio                             | Fuente oficial                                                                                                                                           | Valor y migración aplicada                                                                                                                                                       |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `motion` 12.43.0 → 13.0.0          | [Changelog 13.0.0](https://github.com/motiondivision/motion/blob/main/CHANGELOG.md#1300-2026-08-05)                                                      | Retira el peer opcional `@emotion/is-prop-valid` y corrige finales SVG. El proyecto usa `animate()` numérico y no requiere `MotionConfig`; tipos, driver y navegador pasan.      |
| `vite-plus` 0.2.6 → 0.2.8          | [Comparación 0.2.6…0.2.8](https://github.com/voidzero-dev/vite-plus/compare/v0.2.6...v0.2.8)                                                             | Actualiza OXC y el toolchain. El migrador completo se probó, pero su alias core no incluyó el binding Rolldown de Windows; se conserva Vite directo y se documenta la excepción. |
| `vite` 8.2.0 → 8.2.1               | [Changelog 8.2.1](https://github.com/vitejs/vite/blob/v8.2.1/packages/vite/CHANGELOG.md#small821httpsgithubcomvitejsvitecomparev820v821-2026-08-06small) | Corrige chunk maps, inyección del cliente y una repetición del visitor CSS; además usa un `Set` para chunks CSS puros. No exige cambio de configuración.                         |
| `knip` 6.29.0 → 6.32.0             | [Release 6.32.0](https://github.com/webpro-nl/knip/releases/tag/knip%406.32.0)                                                                           | Mejora el análisis de código muerto. `knip --production` sigue limpio con los imports dinámicos declarados.                                                                      |
| `happy-dom` 20.11.1 → 20.11.2      | [Release 20.11.2](https://github.com/capricorn86/happy-dom/releases/tag/v20.11.2)                                                                        | Patch del DOM de pruebas, sin migración publicada; 36 tests pasan.                                                                                                               |
| `@types/node` 26.1.2 → 26.2.0      | [Historial oficial](https://github.com/DefinitelyTyped/DefinitelyTyped/commits/master/types/node)                                                        | Tipos de Node actuales; TypeScript 7 pasa sin cambios de runtime.                                                                                                                |
| `@types/react` 19.2.17 → 19.2.18   | [Historial oficial](https://github.com/DefinitelyTyped/DefinitelyTyped/commits/master/types/react)                                                       | Correcciones de tipos React; no cambia el contrato público del producto.                                                                                                         |
| `@types/react-dom` 19.2.3 → 19.2.4 | [Historial oficial](https://github.com/DefinitelyTyped/DefinitelyTyped/commits/master/types/react-dom)                                                   | Correcciones de tipos DOM para React 19; typecheck y tests pasan.                                                                                                                |
| `@types/three` 0.185.1 → 0.185.4   | [Historial oficial](https://github.com/DefinitelyTyped/DefinitelyTyped/commits/master/types/three)                                                       | Ajustes de tipos r185; preview WebGL y lifecycle pasan en navegador.                                                                                                             |

Los paquetes sin cambio de versión se contrastaron con el registro durante `pnpm outdated`; no se
les atribuyen migraciones nuevas.

## Política

1. Ejecutar `pnpm outdated`.
2. Leer notas oficiales, incluidos saltos mayores.
3. Ejecutar `pnpm update --latest`.
4. Repetir frozen install, peers, audit, `pnpm run verify` y `pnpm run smoke:ui`.
5. Actualizar esta tabla y registrar excepciones con el error reproducido.
