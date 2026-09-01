<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/header/activity.svg?title=Easing+Lab&subtitle=Shape+motion+across+CSS%2C+GSAP%2C+Motion%2C+Anime.js%2C+and+Three.js&logo=css3&theme=violet&align=center&mode=dark" />
    <img alt="Easing Lab" src="https://shieldcn.dev/header/activity.svg?title=Easing+Lab&subtitle=Shape+motion+across+CSS%2C+GSAP%2C+Motion%2C+Anime.js%2C+and+Three.js&logo=css3&theme=violet&align=center&mode=light" />
  </picture>
</p>

<p align="center">
  <a href="https://github.com/gvastethecreator/easing-lab/actions/workflows/ci.yml"><img alt="CI status" src="https://shieldcn.dev/github/ci/gvastethecreator/easing-lab.svg?workflow=CI&branch=main&variant=secondary&size=xs" /></a>
  <a href="https://github.com/gvastethecreator/easing-lab/stargazers"><img alt="GitHub stars" src="https://shieldcn.dev/github/stars/gvastethecreator/easing-lab.svg?variant=secondary&size=xs" /></a>
  <a href="https://github.com/gvastethecreator/easing-lab/commits/main"><img alt="Last commit" src="https://shieldcn.dev/github/last-commit/gvastethecreator/easing-lab.svg?variant=secondary&size=xs" /></a>
  <a href="https://gvastethecreator.github.io/easing-lab/"><img alt="Open Easing Lab" src="https://shieldcn.dev/badge/demo-live-8b5cf6.svg?logo=githubpages&variant=branded&size=xs" /></a>
  <a href="LICENSE"><img alt="MIT license" src="https://shieldcn.dev/github/license/gvastethecreator/easing-lab.svg?variant=secondary&size=xs" /></a>
</p>

Easing Lab is a visual workbench for exploring, editing, comparing, and copying motion curves. One normalized progress model drives CSS Cubic Bézier, GSAP, Motion, Anime.js, and Three.js so the same curve can be judged across engines without double easing.

[Open Easing Lab](https://gvastethecreator.github.io/easing-lab/)

## Product tour

| Cubic Bézier editor                                                                                                               | GSAP CustomEase                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| <img src="docs/assets/screenshots/cubic-editor.png" alt="Easing Lab Cubic Bézier editor with motion previews and preset cards" /> | <img src="docs/assets/screenshots/gsap-custom-ease.png" alt="Easing Lab multipoint GSAP CustomEase editor" />   |
| **Motion preset browser**                                                                                                         | **Three.js preview**                                                                                            |
| <img src="docs/assets/screenshots/motion-presets.png" alt="Easing Lab Motion preset browser and code output" />                   | <img src="docs/assets/screenshots/threejs-preview.png" alt="Easing Lab Three.js easing preview and controls" /> |

## What it does

- Edit `cubic-bezier()` curves with draggable handles, numeric input, presets, undo, and redo.
- Build multipoint GSAP `CustomEase` paths.
- Browse 67 CSS, Motion, Anime.js, and Three.js curves plus a dedicated GSAP gallery.
- Compare move, scale, rotate, and stagger previews; Three.js adds a real WebGL scene.
- Copy values and engine-specific integration code.
- Share direct links with `#cubic`, `#gsap`, `#motion`, `#animejs`, and `#three`.
- Switch themes and accents without losing the active curve.
- Pause drivers automatically when the document is hidden.
- Preserve keyboard access, named controls, responsive navigation, and reduced motion.

## Quick start

Requires Node.js `>=20.19.0` and pnpm `>=12`.

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

Open `http://localhost:3000`. The project does not require secrets or environment variables.

## Engine contract

`animation/progressDrivers.ts` adapts every engine to `play`, `pause`, and `dispose`. Drivers publish linear progress from `0` to `1`; `AnimationPreview` applies the selected easing once. Per-frame progress stays in a ref, outside React render state.

| Lab      | Editing model                        | Runtime                          |
| -------- | ------------------------------------ | -------------------------------- |
| Cubic    | Two Bézier handles and numeric input | Shared DOM preview               |
| GSAP     | Multipoint `CustomEase` path         | GSAP driver                      |
| Motion   | Shared preset browser                | Motion `animate()` driver        |
| Anime.js | Shared preset browser                | Anime.js driver                  |
| Three.js | Shared preset browser                | Three.js timer and WebGL preview |

Views load on demand. The initial bundle excludes Motion, Anime.js, and Three.js until their lab opens.

## Commands

| Command                | Purpose                                                       |
| ---------------------- | ------------------------------------------------------------- |
| `pnpm run dev`         | Start the development server                                  |
| `pnpm run build`       | Build production output                                       |
| `pnpm run build:pages` | Build for `/easing-lab/` on GitHub Pages                      |
| `pnpm run verify`      | Run format, lint, types, dead-code, tests, build, and metrics |
| `pnpm run smoke:ui`    | Check all five labs in desktop and mobile Chromium            |
| `pnpm run coverage`    | Generate V8 coverage                                          |
| `pnpm run deps`        | Report outdated dependencies                                  |
| `pnpm run deps:audit`  | Audit the dependency tree                                     |
| `pnpm run clean`       | Remove bounded reproducible output                            |

## Documentation

- [Dependencies](docs/dependencies.md)
- [Component guide](docs/component-guide.md)
- [Deployment](docs/deployment.md)

## Support the work

If Easing Lab helps you shape better motion, you can sponsor continued work through [GitHub Sponsors](https://github.com/sponsors/gvastethecreator) or [Ko-fi](https://ko-fi.com/gvaste).

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) for the local gates. Report vulnerabilities through the private process in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)

