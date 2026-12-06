# Build from the repository root:
#   docker build -t organic-chemistry-tools .
# Start a shell with the current checkout mounted:
#   docker run --rm -it --user "$(id -u):$(id -g)" -v "$PWD:/work" organic-chemistry-tools
FROM node:22-bookworm-slim AS node
FROM python:3.12-slim-bookworm

COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && npm install --prefix /opt/flashcard-tools --omit=dev jsdom@26.1.0 katex@0.16.22 @dagrejs/dagre@1.1.5

ARG RDKIT_VERSION=2026.09.3

ENV PYTHONUNBUFFERED=1 \
    HOME=/tmp \
    TEXMFVAR=/tmp/texmf-var \
    JSDOM_PATH=/opt/flashcard-tools/node_modules/jsdom

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        chromium \
        sqlite3 \
        fonts-dejavu-core \
        ghostscript \
        latexmk \
        libfreetype6 \
        libxrender1 \
        librsvg2-bin \
        poppler-utils \
        qpdf \
        texlive-fonts-recommended \
        texlive-latex-extra \
        texlive-science \
        texlive-xetex \
    && rm -rf /var/lib/apt/lists/*

RUN python -m pip install --no-cache-dir "rdkit==${RDKIT_VERSION}" \
    && python -c "from rdkit import Chem; from rdkit.Chem import Draw; assert '<svg' in Draw.MolToSVG(Chem.MolFromSmiles('CC#C'))" \
    && kpsewhich mhchem.sty \
    && kpsewhich standalone.cls \
    && latexmk -v \
    && pdfinfo -v \
    && qpdf --version

# chemfig uses simplekv from the generic TeX collection.
RUN apt-get update \
    && apt-get install -y --no-install-recommends texlive-plain-generic \
    && rm -rf /var/lib/apt/lists/* \
    && kpsewhich simplekv.tex

WORKDIR /work
COPY tools/test-generation.sh /opt/flashcard-tools/test-generation.sh
COPY tools/test-rendering.py /opt/flashcard-tools/test-rendering.py
COPY tools/catalog.py tools/export-pdf.py tools/export-pages.mjs tools/test-catalog.py /opt/flashcard-tools/
CMD ["bash"]
