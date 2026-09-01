# Component guide

## Editors

`CurveEditor` edits two Bézier points and receives the active engine. `MultiPointCurveEditor` edits GSAP paths. Both use `EditorLayout`, `ScrubbableInput`, `DraggableHandle`, history, and `AnimationPreview`.

Editors receive state from their view. They must not create drivers or import animation engines.

## Cards and catalogs

`UniversalGraphCard` is the base card. `EasingPresetBrowser` combines filters with `EasingGallery` for Cubic, Motion, Anime.js, and Three.js. `GSAPGallery` adapts its catalog to the same card.

When adding a preset:

1. Add data to `constants.ts` or `gsapConstants.ts`.
2. Keep the id unique and provide a name, type, category, and curve.
3. Verify selection, copy output, and the graph card.
4. Run tests and inspect the mobile layout.

## Engines

`useMasterProgressAnimation` creates a `ProgressDriver`. A new engine requires updates to types, tabs, the driver switch, its view, sample code, dependencies, tests, and documentation.

`AnimationPreview` applies the curve to linear progress. `ThreePreview` only renders for Three.js and disposes all resources on unmount.

## Navigation

`Header` uses `VIEW_TABS` as its single source. Desktop shows tabs; mobile shows a `menuitemradio` menu. The global button controls play and pause.

## Controls

- Every button declares `type="button"`.
- Inputs have an `id`, `name`, limits, and an accessible name.
- Per-frame changes use refs and styles outside React state.
- Every third-party effect returns cleanup.
- New motion respects reduced-motion preferences.

## Tests

Snapshots cover preview and card structure. Interaction tests cover editors, dragging, history, drivers, and catalogs. Real-browser verification also covers tabs, responsive layouts, and WebGL.
