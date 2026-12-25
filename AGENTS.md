# frontend

Vue 3 single-page app to browse OS snapshots (filesystem, registry, symbols) and their diffs.
Stack: TypeScript, Naive UI, Apollo Client, Pinia, D3, Monaco, Vite.

## Run

The app needs a running API. Start the Compose stack first:
[`../oswatcher/AGENTS.md`](../oswatcher/AGENTS.md) (repo `OSWatcher/oswatcher`). Then:

```bash
npm install
VITE_OSWATCHER_API_URI=http://localhost:4000 npm run dev
```

CI builds with Node 21.

| Command | Notes |
|---|---|
| `npm run build` | `type-check` and `build-only` in parallel |
| `npm run build-only` | Vite build without the typecheck |
| `npm run preview` | Serve the build |
| `npm test` | Vitest, single run, no API needed |
| `npm run type-check` | `vue-tsc` |
| `npm run lint` | ESLint with `--fix`: **it edits files** |
| `npm run format` / `npm run format-check` | Prettier on `src/` |
| `npm run ccode` | `format`, `lint`, `type-check` |
| `npm run generate` | Regenerates `src/graphql-types.ts`. Needs a live API on `localhost:4000` |
| `npm run docs:dev` / `npm run docs:build` | VitePress site in `docs/` |

CI runs `format-check`, `lint`, `type-check`, `build-only` and a container smoke test
(`scripts/smoke-test.mjs`). It does not run `npm test`.

## Environment

| Variable | Default | Meaning |
|---|---|---|
| `VITE_OSWATCHER_API_URI` | none in dev (the app throws at load); `http://localhost:4000/` in the container | API **base** URL. The code appends `graphql` and `/blob/<hash>?filename=<name>`, and derives the WebSocket URL from it |

Vite resolves this at build time. The Docker image is therefore built with the placeholder
`__OSW_API_URI__`, which `docker-entrypoint.sh` replaces with the variable's value at container start.
Changing the API URL of a container needs a restart, not a rebuild. The container serves on port 8080.

## Code map

| Path | Contents |
|---|---|
| `src/main.ts`, `src/App.vue` | Entry point; header and global search modal (Ctrl+K) |
| `src/router/index.ts` | The three routes |
| `src/views/` | `HomeView.vue` (commit graph), `InspectorView.vue` (single and comparison) |
| `src/components/` | `FilesystemInspector`, `RegistryInspector`, `PDBInspector`, `GitLogPanel`, `DiffStatusFilter` |
| `src/composables/` | Data loading and state behind each inspector |
| `src/queries.ts` | Every GraphQL operation |
| `src/graphql-types.ts` | Generated, do not edit |
| `src/graphql-client.ts` | Apollo client: HTTP, and WebSocket for subscriptions |
| `src/stores/` | Pinia stores: branch, commit selection, search context |

## Routes and deep links

| Route | View |
|---|---|
| `/` | Commit graph |
| `/inspect/:commitHash` | One snapshot |
| `/inspect/:baseHash/vs/:diffeeHash` | Diff of two snapshots |

Inspector query parameters:

- All tabs: `branch`, `tab=filesystem|registry|pdb`
- Filesystem: `directory` (or the older `path`), `highlight`
- Registry: `regHive=SAM|SECURITY|SOFTWARE|SYSTEM|DEFAULT`, `regPath`, `regHighlight`
- Symbols: `pdbTab=symbols|structs`, `blobPath`, `symbolName`, `structName`

Example: `/inspect/<hash>?branch=windows&tab=pdb&pdbTab=structs&blobPath=/Windows/System32/ntoskrnl.exe&structName=_EPROCESS`

## Known UI limits

- The branch dropdown shows only `windows` and `ubuntu-server`, hard-coded in
  `src/composables/useFetchHomeData.ts`. Update branches open from the orange `+` in the graph.
- There is no file content view or content diff. Files can only be downloaded.
- In-page navigation (tab, directory, hive, binary) does not update the URL.
- The symbol and struct filter searches loaded rows only (1000 symbols, 400 structs per page). Use
  `symbolName` or `structName` in the URL, or the search modal, to reach the others.
- "Export Full Tree" stops at 10000 entries without a warning.
- The Registry and Symbols tabs appear only after a capability query, which takes several seconds on
  Windows commits. In comparison mode only the base commit is checked.
- Without a `branch`, the history modal sends no query and reports no changes.
- Search covers one commit inside an inspector, and the whole branch on `/`, where it can run for minutes.
- Unknown routes render an empty page. There is no login, settings or dark mode.

## Conventions

- Never hand-write types for GraphQL data. Add the operation to `src/queries.ts`, run
  `npm run generate`, import from `src/graphql-types.ts`. If codegen fails, fix the cause.
- Composables: state in `ref()`, derived values in `computed()`, cleanup on unmount. Read an existing
  one first.
- `InspectorView` provides `openGitLog`; inspector components `inject` it.
- Table action columns use `render()` with `h()`. Call `e.stopPropagation()` on their buttons so the
  row click does not fire.
- The API returns diff statuses `NEW`/`MOD`/`DEL`; filesystem rows use `NEW`/`MODIFIED`/`DELETED`
  (`src/utils/filesystem.ts`).

`docs/reference/architecture.md` and `docs/dev/` still describe removed files and views. Trust `src/`.
