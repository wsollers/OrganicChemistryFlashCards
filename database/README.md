# Portable card library

Run `docker compose run --rm cards import` to create `cards.sqlite3`, copy the
card data to `content/`, and snapshot the app's renderer and SVGs to `renderer/`.
Copy this whole folder to move the catalog and its rendering assets together.
Generated data, personal annotations, and PDF exports are excluded from Git.

Examples:

```sh
docker compose run --rm cards stats
docker compose run --rm cards search methyl
docker compose run --rm cards show oc.group.methyl.structure-to-name
docker compose run --rm cards annotate oc.group.methyl.structure-to-name --status needs-review --notes "Review with Duncan" --tags substituents
docker compose run --rm cards backup
docker compose run --rm pdf
```

SQLite is embedded in the tools container; no database server is required. Import
is repeatable: stable IDs retain annotations, changed content gains a revision,
and removed cards become inactive rather than being deleted. Source JSON remains
authoritative. Annotations do not alter the live deck or spaced-repetition history.
Search covers prompt, answer, topic and tags. `backup` creates a consistent database
snapshot; copy the complete folder while containers are stopped for a full backup.

The default PDF includes all active cards, one front page immediately followed by
one back page. `docker compose run --rm pdf --topic "Common substituents"` exports
one topic. Output and a page-to-card index are saved under `exports/`.
Cards marked archived are still exported unless `--exclude-archived` is passed.
