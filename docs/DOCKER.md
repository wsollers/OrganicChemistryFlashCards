# Flashcard generation container

Build from the repository root (Docker Desktop must use Linux containers):

```powershell
docker build -t organic-chemistry-tools:latest .
```

Test the current checkout in a disposable container. The checkout is mounted read-only;
generation runs in a temporary copy. No API credentials are needed.

```powershell
New-Item -ItemType Directory -Force .deployment/docker-test
docker run --rm --network none --mount "type=bind,source=$($PWD.Path),target=/work,readonly" --mount "type=bind,source=$($PWD.Path)/.deployment/docker-test,target=/output" organic-chemistry-tools:latest bash /opt/flashcard-tools/test-generation.sh
```

This regenerates the bidirectional functional-group, vocabulary, and generic-process decks, validates
all cards, runs the web tests, checks deterministic regeneration, renders RDKit
SVG/PNG structures, and compiles/checks/rasterizes a LaTeX chemistry PDF using
mhchem and chemfig. Sample artifacts are saved in `.deployment/docker-test`.
The existing alkene/alkyne decks are validated, not regenerated from source PDFs.

To regenerate the new decks in your checkout deliberately:

```powershell
docker run --rm --network none --mount "type=bind,source=$($PWD.Path),target=/work" organic-chemistry-tools:latest node flashcards/content/build-foundations.mjs
docker run --rm --network none --mount "type=bind,source=$($PWD.Path),target=/work" organic-chemistry-tools:latest node flashcards/content/build-processes.mjs
docker run --rm --network none --mount "type=bind,source=$($PWD.Path),target=/work" organic-chemistry-tools:latest node flashcards/content/build-terminology.mjs
docker run --rm --network none --mount "type=bind,source=$($PWD.Path),target=/work" organic-chemistry-tools:latest node flashcards/content/audit-fronts.mjs
```

On Linux, use `$(pwd)` as the source and add `--user "$(id -u):$(id -g)"`
to avoid creating root-owned output. The image contains tools only, not the deck,
private source documents, Git history, deployment files, or API secrets. Package
downloads require network access during the build; generation tests run offline.

## Portable database and full-deck PDF

```powershell
docker compose run --rm cards import
docker compose run --rm cards stats
docker compose run --rm cards search Markovnikov
docker compose run --rm pdf
```

See [the database guide](../database/README.md) for annotations, backups, and
topic filtering. The PDF uses the app's existing SVG renderers, card CSS, KaTeX,
mhchem and Dagre, all bundled locally. It checks missing images, notation errors,
page count, and the stable ID/front/back ordering on every page. Each card takes
two pages; front pages use neutral card numbers and back pages retain stable IDs.
The renderer also rejects products shown on prediction fronts and reagent labels
shown on reagent-recall fronts. The export also includes a JSON page index and rendered HTML for
inspection. SQLite, content snapshots, assets and exports all stay in `database/`.
