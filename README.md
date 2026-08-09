# Easy Easing

Laboratorio visual para explorar, editar, comparar y copiar curvas de easing. Incluye una pestaña propia para CSS Cubic Bezier, GSAP, Motion, Anime.js y Three.js. Cada motor muestra cards de curvas y una vista previa que usa el mismo progreso normalizado.

Estado: **listo para desarrollo**. El gestor de paquetes vigente es pnpm y el árbol queda fijado en `pnpm-lock.yaml`.

## Funciones

- Editor `cubic-bezier()` con arrastre, entradas numéricas, presets, undo y redo.
- Editor multipunto para `GSAP CustomEase`.
- Catálogo de 67 curvas en CSS, Motion, Anime.js y Three.js.
- Galería propia de curvas multipunto en GSAP.
- Previews de mover, escalar, rotar y stagger; Three.js añade un canvas WebGL.
- Play/pausa global, tema claro/oscuro y selección de acento.
- Navegación de escritorio por tabs y menú compacto en pantallas pequeñas.
- Enlaces compartibles a cada laboratorio: `#cubic`, `#gsap`, `#motion`, `#animejs` y `#three`.
- Respeto por `prefers-reduced-motion` y controles con nombres accesibles.
- Pausa automática de drivers cuando la pestaña queda oculta.

## Stack

- pnpm 11.20.0 como gestor de paquetes sobre Node.js.
- React 19.2.8 y TypeScript 7.0.2.
- Vite+ 0.2.8, Vite 8.2.1 y Rolldown.
- Tailwind CSS 4.3.3 con tokens semánticos en `index.css`.
- OXC, a través de Vite+, para lint y formato.
- Vitest 4.1.10, Testing Library y happy-dom.
- GSAP 3.15.0, Motion 13.0.0, Anime.js 4.5.0 y Three.js 0.185.1.

## Inicio rápido

Requiere pnpm `>=11.20.0` y Node `>=20.19.0`.

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm run dev
```

Abre `http://localhost:3000`. El proyecto no necesita secretos ni variables de entorno.

## Tareas

| Comando                 | Uso                           | Log                               |
| ----------------------- | ----------------------------- | --------------------------------- |
| `pnpm run dev`          | Servidor local                | `logs/dev.log`                    |
| `pnpm run build`        | Build de producción           | `logs/build.log`                  |
| `pnpm run preview`      | Sirve `dist/`                 | `logs/preview.log`                |
| `pnpm run format`       | Corrige formato OXC           | `logs/format.log`                 |
| `pnpm run format:check` | Comprueba formato             | `logs/format-check.log`           |
| `pnpm run lint`         | Ejecuta Oxlint                | `logs/lint.log`                   |
| `pnpm run typecheck`    | Comprueba TypeScript          | `logs/typecheck.log`              |
| `pnpm run test`         | Suite Vitest                  | `logs/test.log`                   |
| `pnpm run coverage`     | Cobertura V8                  | `logs/coverage.log`               |
| `pnpm run deps`         | Dependencias desfasadas       | Salida de pnpm                    |
| `pnpm run deps:audit`   | Auditoría de seguridad        | Salida de pnpm                    |
| `pnpm run unused`       | Código y dependencias sin uso | `logs/unused.log`                 |
| `pnpm run metrics`      | Presupuestos del bundle       | `logs/metrics.log`                |
| `pnpm run smoke:ui`     | Cinco vistas en desktop/móvil | `.scratch/research/ui-smoke/`     |
| `pnpm run clean`        | Retira generados y residuales | Salida de Node.js                 |
| `pnpm run verify`       | Puerta completa               | `logs/verify.json` y logs previos |

VS Code expone las mismas acciones en `.vscode/tasks.json`, con nombres cortos y emojis.

`pnpm run check` valida el proyecto con Vite+ y `pnpm run verify` ejecuta la puerta completa.

Para actualizar dependencias y comprobar el árbol:

```bash
pnpm update --latest
pnpm install --frozen-lockfile --ignore-scripts
pnpm run verify
```

## Arquitectura breve

`animation/progressDrivers.ts` adapta cada motor al contrato `play`, `pause` y `dispose`. Los drivers publican progreso lineal de `0` a `1`; `AnimationPreview` aplica una sola vez la curva elegida. React gestiona estado y vistas, pero el progreso por frame vive en una ref para evitar renders continuos.

Las vistas se cargan de forma diferida. Three.js y los demás motores se importan al abrir su pestaña. `EasingPresetBrowser` comparte filtros y cards entre Cubic, Motion, Anime.js y Three.js.

## Documentación

- [Arquitectura](docs/ARQUITECTURA.md)
- [Dependencias](docs/DEPENDENCIAS.md)
- [Sistema de diseño](docs/SISTEMA_DISENO.md)
- [Guía de componentes](docs/GUIA_COMPONENTES.md)
- [Revisión general](docs/REVISION_GENERAL.md)
- [Tareas realizadas](docs/TAREAS_REALIZADAS.md)
- [Deuda técnica](docs/DEUDA_TECNICA.md)
- [Métricas](docs/METRICAS.md)
- [Mantenimiento](docs/MANTENIMIENTO.md)
- [PRD](docs/PRD.md)
- [ADR de drivers](docs/adr/0001-animation-drivers.md)

## Licencia

[MIT](LICENSE)
