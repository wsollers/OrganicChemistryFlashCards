"""Exercise the drawing and print toolchain without credentials or network calls."""
from pathlib import Path
from rdkit import Chem
from rdkit.Chem import Draw

for smiles in ('CC#C', 'C[C@H](O)CC', 'c1ccccc1'):
    molecule = Chem.MolFromSmiles(smiles)
    assert molecule is not None
    svg = Draw.MolToSVG(molecule)
    assert '<svg' in svg and '<path' in svg
Path('molecule.svg').write_text(svg)
Path('chemistry.tex').write_text(r'''
\documentclass{article}
\usepackage[version=4]{mhchem}
\usepackage{chemfig}
\begin{document}
\section*{Flashcard generation smoke test}
Front: What is Markovnikov addition?

Back: In addition of HX to an unsymmetrical alkene, H attaches to
the carbon bearing more hydrogens; X attaches to the more substituted carbon.
\[\ce{CH3-CH=CH2 + HBr -> CH3-CHBr-CH3}\]
Methyl substituent: \chemfig{R-CH_3}
\end{document}
''')
