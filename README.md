# Organic Chemistry Flashcards

A source-linked organic chemistry study app adapted from [AdventuresInMathematics](https://github.com/wsollers/AdventuresInMathematics). Review history is stored separately in the study browser.

## Curriculum

The deck contains 791 cards: 270 source-linked reaction cards, 98 functional-group/substituent cards, 44 illustrated vocabulary cards, 95 generic-process cards, and 284 terminology cards covering 142 additional terms in both directions. The terminology section covers mechanisms, stereochemistry, structure language, reagents, and notation, with conceptual diagrams and examples. [Terminology index](knowledge/terminology-index.json) also points to the existing functional-group and reaction-name coverage.

Regenerate with `node flashcards/content/build-foundations.mjs`, then `node flashcards/content/build-processes.mjs`, then `node flashcards/content/build-terminology.mjs`, then `node flashcards/content/audit-fronts.mjs`.

Every card has an explicit question-side policy recorded in [the front audit](knowledge/front-audit.json). Prediction cards hide products; reagent questions hide reagents; identification cards retain their required evidence. Reverse terminology cards withhold answer-bearing diagrams and ask explicitly for either the term or the formula/abbreviation. PDF fronts show neutral card numbers rather than answer-bearing internal IDs. Card IDs remain unchanged for review-history continuity.

Generic-process cards cover all 30 pathways in the notes-derived catalog, the NBS/water variant, and the epoxide intermediate. They pair names with generic R-group schemes and connect specific examples back to their reaction families. [Coverage](knowledge/generic-process-coverage.json) records the source and card IDs for every process. The original source PDFs/DOCX are not in this checkout, so coverage is audited against the extracted catalog and existing source-linked cards.

The alkene and alkyne subjects offer reaction recall, product drawing, and comparison practice. Their 30 drawing cards cover every pathway in the reaction catalog using original skeletal diagrams generated from SMILES in `knowledge/structure-practice.json`. The supplied documents themselves are not redistributed.

Run `node flashcards/content/validate.mjs` to verify deck coverage and assets, and `node --test flashcards/web/tests/scheduler.test.mjs` to check scheduling. See [deployment notes](docs/DEPLOYMENT.md) for Sites configuration.

See [Docker generation and testing](docs/DOCKER.md) for the RDKit, LaTeX, and Node.js toolchain and an offline end-to-end smoke test.

The [portable SQLite catalog](database/README.md) indexes cards, retains revisions and annotations, and exports every card as a front page followed by its back in a PDF. The catalog, assets, and exports live together under `database/`.
