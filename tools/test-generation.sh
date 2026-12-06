#!/usr/bin/env bash
set -euo pipefail
# Copy the input so generation never modifies the mounted checkout.
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
cp -r /work/flashcards /work/knowledge "$scratch/"
cd "$scratch"
node --version
python --version
python /opt/flashcard-tools/test-catalog.py
node flashcards/content/build-foundations.mjs
node flashcards/content/build-processes.mjs
node flashcards/content/build-terminology.mjs
node flashcards/content/audit-fronts.mjs
node flashcards/content/validate.mjs
node --test flashcards/web/tests/*.test.mjs
# A second generation must be byte-for-byte identical.
find flashcards/content -type f -print0 | sort -z | xargs -0 sha256sum > before.sha256
node flashcards/content/build-foundations.mjs
node flashcards/content/build-processes.mjs
node flashcards/content/build-terminology.mjs
node flashcards/content/audit-fronts.mjs
sha256sum --check before.sha256
python /opt/flashcard-tools/test-rendering.py
rsvg-convert molecule.svg -o molecule.png
latexmk -pdf -interaction=nonstopmode -halt-on-error chemistry.tex
qpdf --check chemistry.pdf
pdftotext chemistry.pdf chemistry.txt
grep -q 'Markovnikov' chemistry.txt
pdftoppm -singlefile -scale-to 1200 -png chemistry.pdf chemistry-preview
if [ -d /output ]; then
  cp molecule.svg molecule.png chemistry.pdf chemistry-preview.png /output/
fi
echo 'PASS: deck generation, deterministic output, validation, web tests, RDKit SVG, and chemistry PDF.'
