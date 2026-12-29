# frontend

Vue 3 single-page app to browse OS snapshots and their diffs. What a snapshot contains (files,
registry, symbols...) is described by the manifests that the API serves: no resource is named in the
code. The contract is `../oswatcher/docs/adr/0001-resource-contract.md`.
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
| `npm run generate` | Regenerates `src/graphql-types.ts`. Needs a live API: `http://localhost:4000/graphql`, or `GRAPHQL_SCHEMA` |
| `npm run docs:dev` / `npm run docs:build` | VitePress site in `docs/` |

CI runs `format-check`, `lint`, `type-check`, `test`, `build-only` and a container smoke test
(`scripts/smoke-test.mjs`).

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
| `src/main.ts`, `src/App.vue` | Entry point; header and search modal (Ctrl+K) |
| `src/router/` | The three routes; `oldLinks.ts` redirects the parameters of the previous version |
| `src/views/` | `HomeView.vue` (branches, commit graph), `InspectorView.vue` (one commit or two), `MatrixView.vue` (heatmap, N-way comparison), `TimelineView.vue`, `CensusView.vue`, `ProvenanceView.vue` |
| `src/resources/` | Everything about resources without UI: `selector.ts`, `catalog.ts` (the manifests), `format.ts`, `api.ts` (lists), `sources.ts` (the files a resource comes from), `matrix.ts` (rows × commits), `census.ts` (values × commits), `branches.ts` (the branch of a commit, commits grouped by branch) |
| `src/renderers/` | `index.ts`: which component shows a `display`. `struct/`: the C view and its diff |
| `src/components/ResourceListing.vue` | The list behind every display: tree or flat, one commit or two |
| `src/components/` | Also `NodeDetails` (selected item), `MatrixGrid` (virtualised), `TimelineAxis`, `CensusChart` (stacked bars over their table), `CensusFilters` (which items count), `CensusItems` (what is behind a number), `ReferenceList` (since when something refers to a node: the `refs` of the manifests), `LifespanTable` (every node of a kind), `SpanBar` (branch or commits of a view), `SearchModal`, `CommitGraph` |
| `src/composables/` | `useInspectorRoute` and `useSpanRoute` (the state in the URL, and the links to every view), `useListing` (paging, opened items), `usePages`, `useAsync` |
| `src/queries.graphql` | Every GraphQL operation |
| `src/graphql-types.ts` | Generated, do not edit |
| `src/stores/` | Pinia: `manifests` (loaded once) |
| `src/tests/toyApi.ts` | A fake API with made-up resources, for the tests |

## Resources and renderers

- Tabs are the entry points of the manifests with a `display`, when the commit has such a resource.
  Entry points without one are attributes, shown in the details of the selected item.
- `src/__tests__/genericity.test.ts` fails when a resource is named outside of `src/renderers/struct/`.
- Below an opened item, or in its own page, two kinds that would look the same (both containers, or both leaves) are
  in groups named after their kind: `Catalog.groupOf`.
- A timeline or a heatmap follows an item whose file is named after its version, when the manifest has an `identity`: the API
  tells where it is in each commit (`selector` of a cell, `places` of a `Line`). A link to a commit goes there, not to the
  selector of the URL.
- `NodeDetails` is about the selected item, or without one about the container on screen when it has values. A value with the
  format `path` or `sibling` is a link: to a file of the commit, or to the item of this name in the same list.
- To add a display mode, write a component that takes `RendererProps` and add one line to `renderers`
  in `src/renderers/index.ts`. A list with something more is `ResourceListing` and its `panels` slot, as
  in `StructRenderer.vue`. An unknown display is shown as a tree.

## Routes and deep links

| Route | View |
|---|---|
| `/` | Commit graph of `branch` (the first one by default) |
| `/inspect/:commitHash` | One snapshot |
| `/inspect/:baseHash/vs/:diffeeHash` | Diff of two snapshots |
| `/heatmap` | Children of a container (rows) in every commit of a `branch` (columns) |
| `/compare` | The same matrix for the given commits (`commit`, repeated), from any branch |
| `/timeline` | Life of one item (`at`, `kind`), in a `branch` or in the given commits |
| `/census` | How many items of an entry point have each value of a property, in every commit of a `branch` or in the given ones, and which changed |
| `/provenance` | Every commit and path with the same content (`kind`, `hash`). Without `hash`: every node of a kind, with its first and last commit in each branch, and what refers to it |

The URL is the only view state. Read and change it through `useInspectorRoute`, never keep a copy. For the last five views, it is
`useSpanRoute`, which also builds the links (`matrixLink`, `timelineLink`, `censusLink`, `provenanceLink`, `inspectLink`).

| Parameter | Meaning |
|---|---|
| `branch` | Branch of the history, and of the home page |
| `at` | Selector of what is listed: `/etc`, `/bin/app::RELATIONSHIP`, `/bin/app::RELATIONSHIP/name`. It gives the tab |
| `open` (repeated) | Opened items, from `at` |
| `select`, `kind` | Selected item, from `at`, and its kind |
| `old` | When comparing: the path that the file of `at` has in the first commit, if it has another name there |
| `nocase` | The names of `at` match others that differ by case (`WINDOWS/system32` on old Windows) |
| `commit` (repeated) | Selected commits on `/`, columns of `/compare` instead of `branch` |
| `set`, `sort` | Matrix: `STABLE`/`COMMON`/`UNIQUE` rows, `churn` or `first` appearance |
| `also` (repeated) | Census: other directories to count the same thing in |
| `direct` | Census: only what is in these directories themselves, not further down |
| `where` (repeated) | Census: only the items with this value, `prop:value`, or without one, `prop`. It is the base of the shares |
| `below`, `prop` | Census: `at` is a directory and an entry point (`/usr/bin::RELATIONSHIP`). Names below each item, and the property of what they lead to. Without `prop`, it counts what is there |
| `as=shares`, `all` | Census: shares instead of counts, a row for every value |
| `known` | Census: leaves out the items without a value |
| `in`, `value` | Census: lists the items of a commit with this value, or without a value when there is no `value` |
| `base`, `target`, `was`, `now` | Census: lists the items whose value changed between two commits, from `was` to `now` only when one is there |
| `filter`, `referred` | `/provenance` without `hash`: words of any column, or of the values only for a kind with too many nodes to list them all, and only what something refers to |
| `filter`, `status` (repeated), `rows` | Part of a name, `ADDED`/`MODIFIED`/`REMOVED`, number of listed items |
| `search`, `in` (repeated), `case` | Search modal: term, titles of the tabs to search, case sensitive |

In a selector, names are escaped (`%`, `/`, `:`): build one with `childSelector`. The format is defined
by the API (`resources.graphql`). The parameters of the previous version (`tab`, `path`, `directory`,
`highlight`, `regHive`, `regPath`, `regHighlight`, `pdbTab`, `blobPath`, `symbolName`, `structName`) are
redirected.

Example: `/inspect/<hash>?branch=main&at=/etc/ssh&select=sshd_config`

## Known UI limits

- There is no file content view or content diff. Files can only be downloaded.
- An opened item lists its first 100 children. The others are in its own page (`More in ...`).
- A matrix is limited to 300,000 cells by the API: filter the symbols of a kernel by name, or compare
  fewer commits.
- A census is limited to 100 commits and 20,000 numbers by the API. It gives a colour to 8 values, and groups the
  others in grey; the many values of a number are in up to 8 ranges. A commit that was not fully analyzed by the current
  version of the extractor has no numbers: its bar is a grey box, "Partly analyzed". The given commits are grouped by
  branch when they are of several, whole branches included (`Add commits`).
- A list with more than 7 columns of properties puts them in one. A property that only repeats the name has none.
- Keys of a matrix: arrows, Page Up/Down, Home/End (with Ctrl: first and last loaded row), Enter to open.
- A census counts the items of an entry point, not what is below them: the components, not their files.
- The list of files of a tab (`From`) comes after what is on screen: there can be 30,000.
- The rows of a matrix load as you scroll. Another order than by name loads them all.
- A commit is in one group of the provenance only: the main branch, or the branch of its updates.
- Search covers one commit inside its inspector, and the whole branch elsewhere, where it can run for
  minutes. It is limited to the current tab by default.
- Unknown routes render an empty page. There is no login, settings or dark mode.

## Conventions

- Never hand-write types for GraphQL data. Add the operation to `src/queries.graphql`, run
  `npm run generate`, import from `src/graphql-types.ts`. If codegen fails, fix the cause.
- Load data with `useAsync`: it drops the answers to questions that are no longer asked.
- Composables: state in `ref()`, derived values in `computed()`, cleanup on unmount. Read an existing
  one first.
- Table action columns use `render()` with `h()`. Call `e.stopPropagation()` on their buttons so the
  row click does not fire.
