# Organic Chemistry Flashcards

A source-linked organic chemistry study app adapted from [AdventuresInMathematics](https://github.com/wsollers/AdventuresInMathematics). Review history is stored separately in the study browser.

## Curriculum

The deck contains 222 cards based on the supplied Chapter 8 and 9 reaction PDFs and the combined alkene and alkyne reaction chart. Both subjects offer reaction recall, product drawing, and comparison practice. The 30 drawing cards cover every pathway in the reaction catalog using original skeletal diagrams generated from SMILES in `knowledge/structure-practice.json`. The supplied documents themselves are not redistributed.

Run `node flashcards/content/validate.mjs` to verify deck coverage and assets, and `node --test flashcards/web/tests/scheduler.test.mjs` to check scheduling. See [deployment notes](docs/DEPLOYMENT.md) for Sites configuration.
