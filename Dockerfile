# Build from the repository root:
#   docker build -t organic-chemistry-tools .
# Start a shell with the current checkout mounted:
#   docker run --rm -it --user "$(id -u):$(id -g)" -v "$PWD:/work" organic-chemistry-tools
FROM python:3.12-slim-bookworm

ARG RDKIT_VERSION=2026.09.3

ENV PYTHONUNBUFFERED=1 \
    HOME=/tmp \
    TEXMFVAR=/tmp/texmf-var

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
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

WORKDIR /work
CMD ["bash"]
