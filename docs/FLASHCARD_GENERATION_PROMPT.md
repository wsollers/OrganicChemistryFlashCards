# Prompt — Generate source-faithful organic chemistry flashcards

## Goal

Create organic chemistry flashcards that prepare me to answer textbook, reaction-chart, and exam questions. The front of each card should show what I would actually be given on a problem: a skeletal structure, reagents over an arrow, a target product, a stereochemical drawing, or a short notation question. The back should show the answer in the same visual context and explain the deciding feature.

Use the supplied documents as the scope. For this deck, those are the **Chapter 8 alkene reaction PDF**, the **Chapter 9 alkyne reaction PDF**, and the **combined alkene and alkyne reaction chart DOCX**. Inspect the diagrams, captions, arrow labels, reagent steps, and handwritten annotations. Preserve the source’s generic structures when it uses $R$, $R'$, or $X$. Use a named molecule when the source supplies one, or when a clearly labeled additional example teaches something the generic drawing cannot show.

## 1. Design the cards around the task the student must perform

Choose the card type that best tests the material. A reaction may support several distinct cards, but each card should have one primary job.

| Card type | Front | Back |
|---|---|---|
| **Read the notation** | Ask what a symbol means in context, such as $R$, $R'$, $X$, $X_2$, $HX$, `ROOR`, `xs`, or “1 equiv.” Text is sufficient. | Define the symbol and give a short example if it clarifies its use. |
| **Term → structure** | Give a structural term and ask for a generic drawing or ask the student to add the defining groups to a supplied skeleton. | Show a valid bond-line structure and point out the feature that makes it an example of the term. |
| **Structure → term** | Show the bond-line structure. Ask for its structural class or its name, whichever the card intends to test. | Give the term or name and identify the structural evidence. Make clear whether a class name or a systematic name was requested. |
| **Predict the product** | Show the source substrate and reagents in order above the arrow. Leave the product region blank. Ask the student to draw it. | Repeat the scheme with the product in the blank region. Show connectivity, bond order, charge, and stereochemistry as applicable. |
| **Choose the reagents** | Show the starting structure and target product. Leave the reagent area blank. | Fill in the reagents, equivalents, catalysts, and workup needed to reach that target. Accept equivalent conditions when the question allows them. |
| **Name the process** | Show the completed transformation, including the starting structure, reagents, and product. Ask for the reaction name. | Give the standard name and a short explanation of the transformation that identifies it. |
| **Locate a bond or group** | Label the relevant atoms or bonds. Ask which bond breaks, where a bond forms, or which original carbon receives a group. | Mark the location on the drawing and identify it in words. Trace the atoms into the product where that matters. |
| **Predict or read a property** | Show the scheme needed to determine regioselectivity, stereochemistry, rearrangement, or another specific property. If the student must *predict* the property, hide any product detail that reveals it. If the student must *interpret* a drawing, show that drawing. | State the property and explain it using the labeled atoms, wedges, dashes, or reagent conditions. |
| **Compare and choose** | Use the same starting structure in parallel schemes when possible. Change one condition, equivalent count, or target feature. Ask which route gives which result, or which reagent achieves a stated goal. | Reveal the schemes in the same order and explain the deciding difference. |
| **Work backward or diagnose an error** | Give cleavage fragments and ask for a compatible starting material, or show one plausible proposed product and ask what is wrong with it. | Reconstruct the relevant bond or correct the proposed structure. Explain the check the student could use to catch the error. If several starting structures fit, say so. |

**Avoid prompts that give away the transformation and then ask for an isolated label.** For example, replace “Double elimination of a vicinal dihalide: recall reagents” with a reaction scheme. If testing product prediction, show the drawn vicinal dihalide with **1. excess NaNH₂  2. H₂O** over the arrow and leave the product blank. On the back, show the terminal alkyne and identify the two original carbons that now share a triple bond.

## 2. Preserve what the sources teach

- **Chapter 8:** Use the drawn alkene and the numbered reaction paths from the chart. Treat the handwritten notes as material to test, including Markovnikov versus anti-Markovnikov outcomes, rearrangement differences between hydration routes, syn versus anti addition, cis versus trans diols, and cleavage of the original double bond.
- **Chapter 9:** Preserve the generic $R/X$ drawings for geminal and vicinal dihalides, terminal alkynes, and the other reactions where the chart uses generic groups. Preserve the distinction between one equivalent and excess reagent, terminal and internal alkynes, and partial versus complete reduction.
- **Combined chart:** Use overlapping reactions for *comparison practice*. For example, compare cold basic permanganate with oxidative cleavage, mercury-catalyzed hydration with hydroboration–oxidation, or dichlorocarbene cyclopropanation with Simmons–Smith. Show what changes when the student changes one condition.
- Record the document, page or numbered arrow, and relevant annotation for each card. Base the drawing and answer on the actual diagram, even when extracted text is sparse.
- If the source is ambiguous, flag the specific issue. Do not silently infer a stereoisomer, reagent step, or uniquely determined product from an unclear drawing.

## 3. Use this visual style

### Reaction layout

On a wide card, lay out the **substrate on the left**, **reagent steps over the reaction arrow in the middle**, and **product or blank on the right**. Align the two structures visually. On narrow screens, stack the substrate, reagents and arrow, and product in that order.

Use the same orientation and atom labels on the front and back wherever practical. Keep a blank product or reagent region visibly distinct so the student knows exactly what to supply. When comparing two routes, align the starting structures and keep route order consistent on both sides.

### Structure rendering

- Use **RDKit-generated SVGs** for specific molecules. For textbook-style generic $R/X$ drawings, use carefully authored vector diagrams when needed to reproduce the intended connectivity and labels.
- Use conventional skeletal notation. Show heteroatoms, explicit groups needed for interpretation, charges, multiple bonds, wedges, and hashed wedges clearly.
- Use LaTeX or `mhchem` where it helps render formulas and reagent sequences. Use actual chemical drawings for ring connectivity and stereochemistry.
- In the web deck, keep structures sharp and readable in light and dark modes. In a PDF, keep structures as vectors when possible and verify the result at the intended print size.
- For a reaction network, use a layered layout such as **Dagre/Sugiyama** when several pathways need to be compared. A single reaction should use a plain reaction arrow.

### Color

| Color | Meaning in the approved examples |
|---|---|
| **Blue** | Tracked atom **A**. In the Chapter 8 ring examples, this is the methyl-bearing alkene carbon. |
| **Orange** | Tracked atom **B**, the adjacent alkene carbon. |
| **Green** | Reagents and reaction arrow. |

Carry A and B into the products according to the actual atom mapping, even when the product is rotated or the ring has opened. Use a short legend if the meanings are unfamiliar. On alkynes or another substrate, define which atoms A and B identify on that card. Use **labels, bond lines, and stereochemical notation** as well as color so the card remains readable in grayscale and for someone who cannot distinguish the colors. Add a highlight when it helps answer the question, and reveal it only on the back if it would give the answer away.

## 4. Write accurate and useful answers

- Give the answer first. Follow it with one or two sentences explaining the feature that decides it. Put a longer mechanism in an optional explanation.
- **Separate regiochemistry from stereochemistry.** “OH goes to the less substituted carbon” and “H and OH add syn” answer different questions.
- **Name the groups being compared.** In the Chapter 8 hydroboration example, the newly added **H and OH** add syn. In the resulting ring, **OH and the pre-existing methyl** are trans. A card should specify which pair it asks about.
- Distinguish **syn/anti addition** from **cis/trans** or **$E/Z$** descriptions of a product. Use wedges and dashes or double-bond geometry to communicate the actual result.
- If two enantiomers are formed and only one is drawn, say **“One enantiomer shown.”** If the problem asks for all stereoisomers, show or explicitly identify them. Where stereochemistry is unspecified or the reaction does not prescribe a single outcome, avoid implying that one drawing is uniquely required.
- Show every organic product the question asks for. Include a small fragment such as CO₂ or formaldehyde when its fate is part of the learning objective.
- When an intermediate matters, show it as a separate step. For example, where the exercise asks about alkyne hydration, show the **enol** before the final carbonyl and track which original alkyne carbon becomes the carbonyl carbon.
- Accept chemically equivalent structure orientations, standard alternate names, and equivalent reagent sequences when supported by the prompt. If the task tests an exact source sequence, say **“Give the sequence shown in the chart.”**
- Write descriptive alternative text for structural images. Describe the visible bonds, labels, or geometry without supplying the classification or missing answer when that is what the card tests.

## 5. Build into the existing deck

Use the existing [wsollers/OrganicChemistryFlashCards](https://github.com/wsollers/OrganicChemistryFlashCards) repository and deck format. Put cards in the appropriate **Alkenes** or **Alkynes** topic. Use a clear topic such as **Reaction notation**, **Structure and name**, **Product drawing**, **Reaction properties**, or **Compare and choose**.

For each card, include:

- Stable ID, chapter or topic, card type, and difficulty.
- Front prompt, answer, and optional explanation.
- Source reference precise enough to find the originating reaction or note.
- Diagram assets and alternative text for each pictured side.
- Reagent sequence and the part hidden on the front, when the card uses a reaction scheme.
- The actual visual facts available to the student in any grading context. A grader must know what the student was shown and which part was hidden.

Preserve existing card IDs when improving existing cards so review history carries forward. Assign unique IDs to new cards. Update the deck manifest, curriculum, and review-level mapping together.

## 6. Review before publishing

1. **Audit coverage.** Map the source’s numbered reactions, distinct reagent variants, and meaningful handwritten notes to the cards that test them. Flag gaps and near-duplicates.
2. **Check the chemistry.** Confirm connectivity, atom mapping, reagent order, equivalents, bond orders, formal charges, and stereochemistry against the source. Check that each reference answer answers the exact question asked.
3. **Check the reveal.** Verify that the front contains every fact needed and that the answer appears only after reveal. Check product prediction, hidden reagents, structure identification, and multi-reaction comparisons.
4. **Review rendered pairs.** Show representative front-and-back previews for each card type before a large batch goes live. Include a ring with wedges and dashes, a generic $R/X$ scheme, a color-tracked bond change, and a side-by-side comparison.
5. **Check layout.** Inspect desktop, tablet, and narrow screens for clipping, tiny reagent labels, ambiguous bond lines, and horizontal overflow. If delivering PDFs, check page breaks, front/back pairing, and print readability.
6. **Validate and report.** Run deck validation and the existing tests. Report card counts, source coverage, and any remaining ambiguities. If publishing was requested, verify both the GitHub commit and the live Site release.
