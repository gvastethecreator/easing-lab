# Contributing

Easing Lab uses Node.js and pnpm. Keep changes focused, preserve the shared progress contract, and test the real engine path you changed.

```bash
pnpm install --frozen-lockfile
pnpm run verify
pnpm run smoke:ui
```

Use `pnpm run dev` for local work. Add or update the nearest existing test when behavior changes. Before opening a pull request, confirm that the app has no horizontal overflow at 390 px and that reduced motion still works.

See [AGENTS.md](AGENTS.md) for agent contracts and [the component guide](docs/component-guide.md) for UI seams.

