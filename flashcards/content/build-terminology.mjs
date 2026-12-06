// Original definitions for terminology used in the notes-derived decks.
import fs from 'node:fs';
import {prepareCard} from './front-policy.mjs';
const root=new URL('./',import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(new URL(p,root),'utf8'));
const write=(p,v)=>fs.writeFileSync(new URL(p,root),JSON.stringify(v,null,2)+'\n');
// id | term | definition | schematic/example labels (semicolon-separated)
const sections={
'Mechanisms & reaction language':`
substrate|Substrate|The starting molecule whose structure is being changed in a reaction.|starting molecule;reagents;changed molecule
reagent|Reagent|A substance supplied to cause a chemical change; it may supply atoms, remove atoms, or enable the transformation.|C=C;HBr added;C–C with H and Br
product|Product|A substance formed by the reaction. A reaction can produce more than one organic or inorganic substance.|starting material;reaction;new substance
intermediate|Reaction intermediate|A species formed in one step and consumed in a later step. It has a finite lifetime, unlike a transition state.|starting material;short-lived species;final material
mechanism|Reaction mechanism|A stepwise account of bond changes and electron movement that explains how reactants become products.|electron movement;bond changes;products
nucleophile|Nucleophile|An electron-pair donor that forms a bond to an electron-poor atom. Negative charge is common but not required; water can also act in this role.|electron pair donor;electron-poor center;new bond
electrophile|Electrophile|An electron-pair acceptor at the atom where a new bond forms. A positively charged carbon or a polarized neutral molecule can provide such a site.|electron-poor center;accepts pair;new bond
carbocation|Carbocation|An organic ion with a positively charged carbon. A typical three-coordinate carbon has an empty p orbital and can undergo rearrangement.|three carbon bonds;C⁺;empty p orbital
carbanion|Carbanion|An organic ion with a negatively charged carbon bearing an electron pair. It can act as a base or an electron-pair donor.|carbon lone pair;C⁻;bond formation
radical|Radical|A species with an unpaired electron. Radical-chain addition of HBr is different from the carbocation pathway.|unpaired electron;C·;radical chain
radical-initiator|Radical initiator|A substance that generates the first radicals needed to start a chain reaction, often by homolytic bond breaking.|RO–OR;heat or light;2 RO·
homolysis|Homolytic bond cleavage|Breaking a bond so that each fragment receives one of its two bonding electrons, producing radicals.|A–B;one electron each;A· + B·
heterolysis|Heterolytic bond cleavage|Breaking a bond so that one fragment receives both bonding electrons, producing ions from a neutral bond.|A–B;both electrons to B;A⁺ + B⁻
halonium|Halonium ion|A positively charged halogen bridging two carbon atoms in a three-membered intermediate; it helps explain anti addition during alkene halogenation.|carbon 1;bridging X⁺;carbon 2
bromonium|Bromonium ion|The bromine-bridged member of the halonium-ion family, formed during typical Br₂ addition to an alkene.|C=C + Br₂;bridging Br⁺;ring opening
carbocation-rearrangement|Carbocation rearrangement|A neighboring H or carbon group migrates with its bonding electrons, moving the positive charge and sometimes changing the carbon skeleton.|adjacent H or group;1,2 shift;new C⁺ location
hydride-shift|1,2-Hydride shift|Migration of H with its electron pair from a neighboring carbon to a carbocation center. The positive charge moves to the carbon that lost H.|neighboring C–H;H and pair migrate;charge moves
alkyl-shift|1,2-Alkyl shift|Migration of a carbon substituent with its bonding pair to a neighboring carbocation, changing connectivity and moving the positive charge.|neighboring C–C;group migrates;new carbon skeleton
leaving-group|Leaving group|An atom or group that departs with the bonding electron pair during substitution or elimination.|C–Br;bond pair leaves;Br⁻
sn2|SN2 substitution|A concerted substitution in which an electron-pair donor attacks as a leaving group departs. Backside attack inverts a stereogenic reaction center.|Nu⁻ + C–X;one concerted step;C–Nu + X⁻
e2|E2 elimination|A concerted elimination in which a base removes a β hydrogen while a leaving group departs and a double bond forms; anti-periplanar geometry is usually favored.|base removes H;X leaves;C=C forms
dehydrohalogenation|Dehydrohalogenation|Elimination of H and halogen from a substrate to create a multiple bond; two such eliminations can make an alkyne.|C–C with H and X;loss of HX;C=C
alkylation|Alkylation|Introducing an alkyl group into a molecule. Acetylide reaction with an appropriate alkyl halide forms a new carbon–carbon bond.|R–C≡C⁻;CH₃–I;R–C≡C–CH₃
cleavage|Bond cleavage|Breaking a specified bond. Oxidative cleavage of an alkene breaks the bond between its original double-bond carbons, rather than merely lowering its bond order.|C=C connection;connection broken;two C=O sites
ring-opening|Ring opening|Breaking a ring bond to give a less cyclic or acyclic structure. Opening an epoxide and cleaving a cyclic alkene are different examples.|closed ring;one bond broken;open structure
tautomer|Tautomer|One of a pair of interconverting constitutional isomers that differ in proton position and double-bond placement, such as an enol and a carbonyl compound.|C=C–OH;proton and π shift;C–C=O
resonance|Resonance structures|Alternative electron-placement drawings of the same species with the same atom connectivity. They are not separate molecules in equilibrium.|fixed atom positions;different electron marks;one species
protonation|Protonation|Addition of H⁺ to a species by bonding to an available electron pair.|electron pair;H⁺ added;new X–H bond
deprotonation|Deprotonation|Removal of H⁺ by a base; the original bond electrons remain with the atom that was bonded to H.|R–C≡C–H;base removes H⁺;R–C≡C⁻
acid|Brønsted acid|A proton donor. Acidic hydration conditions supply H⁺ to activate an alkene or other reaction site.|H–A;H⁺ transfer;A⁻
base|Brønsted base|A proton acceptor. Amide ion can remove the terminal proton from an alkyne.|NH₂⁻;accepts H⁺;NH₃
catalyst|Catalyst|A species that provides a faster reaction pathway and is regenerated overall. It does not change the equilibrium constant.|consumed in a step;regenerated later;used again
poisoned-catalyst|Poisoned catalyst|A catalyst whose activity is deliberately reduced by additives, allowing a selective partial reaction such as stopping alkyne reduction at an alkene.|active metal;activity reduced;partial reduction
solvent|Solvent|The medium in which a reaction takes place. Its ability to dissolve, donate protons, or attack intermediates can affect the outcome.|reactants dissolved;liquid medium;reaction environment
nonnucleophilic|Nonnucleophilic medium|A reaction medium that does not significantly compete as an electron-pair donor to the relevant intermediate under the conditions used.|Br₂ + alkene;medium does not attack;Br on both carbons
workup|Workup|Treatment after the principal reaction steps to quench reagents, convert intermediates, or isolate products. The workup can determine the final functional group.|reaction mixture;water or other treatment;isolated product
reductive-workup|Reductive workup|Post-reaction treatment with reducing conditions. Following alkene ozonolysis, it typically gives aldehydes or ketones instead of further oxidizing aldehydes.|after O₃;DMS or Zn treatment;aldehyde or ketone
oxidant|Oxidizing agent|A species that accepts electrons overall while another species is oxidized; in these notes it can introduce C–O bonds or cause oxidative cleavage.|organic substrate;electron acceptor;oxidized product
reductant|Reducing agent|A species that supplies reducing equivalents while another species is reduced, often increasing C–H bonding in the organic product.|organic substrate;reducing equivalents;reduced product
concerted|Concerted reaction|A reaction step in which the relevant bond changes occur in a single elementary event, without a discrete intermediate between those changes.|bond formation;one event;bond breaking
stepwise|Stepwise reaction|A transformation proceeding through multiple elementary steps with at least one intermediate between reactants and products.|reactants;intermediate;products
transition-state|Transition state|The highest-energy configuration along an elementary reaction step; it is not an isolable reaction intermediate.|reactants;energy maximum;products
chain-reaction|Chain reaction|A sequence in which a reactive species is regenerated during propagation, allowing many substrate molecules to react after initiation.|initiation;repeated propagation;termination
initiation|Initiation|The step or steps that generate the reactive carriers needed to begin a chain reaction.|RO–OR;bond splits;radicals appear
propagation|Propagation|Chain steps that consume a reactive carrier and generate another carrier, maintaining the chain.|radical reacts;product forms;new radical
termination|Termination|A step that removes reactive chain carriers without regenerating them, ending that chain.|radical A;radical B;paired-electron product
regioisomer|Regioisomer|One of the constitutional isomers differing in the position at which a reaction occurred, such as OH on one versus the other alkene carbon.|OH on carbon 1;versus;OH on carbon 2
major-product|Major product|The product formed in the greatest amount under the specified conditions. Showing it does not imply other products are impossible.|product A: more;product B: less;compare amounts
minor-product|Minor product|A product formed in a smaller amount than the main product under the same conditions.|product A: more;product B: less;smaller fraction
equilibrium|Chemical equilibrium|A dynamic state in which forward and reverse reaction rates are equal; concentrations remain constant but need not be equal.|forward reaction;equal rates;reverse reaction
`,
'Stereochemistry & structure language':`
regioselectivity|Regioselectivity|Preference for reaction at one of the possible positions in a molecule. It addresses where groups attach, rather than which face they approach.|group on carbon 1;or;group on carbon 2
stereochemistry|Stereochemistry|The three-dimensional arrangement of atoms and how that arrangement affects or results from reactions.|same connectivity;different spatial layout;different behavior
stereoselectivity|Stereoselectivity|Preferential formation of one stereoisomer over another from a given starting material.|one starting material;unequal amounts;two stereoisomers
stereospecificity|Stereospecificity|A relationship in which different substrate stereoisomers lead to different product stereoisomers because of the reaction pathway.|substrate geometry A;distinct outcome;substrate geometry B
nonstereospecific|Nonstereospecific reaction|A reaction that does not enforce a unique substrate-to-product stereochemical mapping. This does not necessarily mean every possible product forms equally.|starting geometry;more than one outcome;check actual selectivity
cis|Cis|Specified substituents lie on the same side of a ring or double bond where that comparison is defined. This describes a structure, not an addition mechanism.|group above plane;same side;group above plane
trans|Trans|Specified substituents lie on opposite sides of a ring or double bond where that comparison is defined. This is different from naming anti addition.|group above plane;opposite sides;group below plane
e-geometry|E alkene configuration|The higher-priority substituent on each double-bond carbon lies on the opposite side from the other higher-priority substituent, using CIP priority rules.|high priority left: up;C=C;high priority right: down
z-geometry|Z alkene configuration|The higher-priority substituents on the two double-bond carbons lie on the same side, using CIP priority rules.|high priority left: up;C=C;high priority right: up
cip-priority|CIP priority|A sequence-rule ranking of substituents for assigning stereochemical descriptors. Compare atomic numbers at the first point of difference, with special rules for isotopes and multiple bonds.|compare attached atoms;first difference;rank substituents
stereoisomer|Stereoisomer|A molecule with the same atom connectivity as another but a different spatial arrangement that defines a distinct isomer.|same bonds;different 3D arrangement;distinct isomer
constitutional-isomer|Constitutional isomer|A compound with the same molecular formula as another but different atom connectivity.|same atom counts;different connections;different structure
enantiomer|Enantiomer|One of two molecules that are mirror images and cannot be superimposed. An achiral starting material can produce a pair of these under achiral conditions.|molecule;mirror image;cannot overlap
diastereomer|Diastereomer|A stereoisomer that is not the mirror image of the other stereoisomer. Cis/trans pairs can belong to this category.|same connectivity;not mirror images;different stereoisomers
racemic|Racemic mixture|An equal-molar mixture of two enantiomers. Showing one enantiomer in a reaction scheme may stand for both when the stated conditions produce the pair.|enantiomer A: 50%;enantiomer B: 50%;equal mixture
chiral|Chiral|Not superimposable on the mirror image. A tetrahedral carbon with four different substituents is a common source of this property.|object;mirror reflection;no perfect overlap
achiral|Achiral|Superimposable on the mirror image. The absence of a labeled stereocenter alone is not a complete test for this property.|object;mirror reflection;perfect overlap possible
stereocenter|Stereogenic center|An atom where exchanging two substituents generates a stereoisomer; a tetrahedral carbon with four different groups is a common example.|tetrahedral C;four different groups;swap two groups
wedge|Solid-wedge bond|A drawing convention for a bond projecting toward the viewer from the drawing plane.|drawing plane;bond toward viewer;solid triangle
dash|Hashed-wedge bond|A drawing convention for a bond projecting away from the viewer behind the drawing plane.|drawing plane;bond away from viewer;hashed triangle
skeletal|Skeletal (bond-line) formula|A drawing in which unlabeled line ends and corners represent carbon atoms and carbon-bound H atoms are usually implied by valence; heteroatoms are shown.|unlabeled corner = C;lines = bonds;H on C usually omitted
substituent|Substituent|An atom or group attached to the main structural framework in the description being used; methyl on a ring is one example.|main framework;attached group;CH₃ on a ring
more-substituted|More substituted alkene carbon|The double-bond carbon bearing more directly attached carbon substituents compared with the other alkene carbon. Count carbon groups, not simply all non-H atoms.|R₂C=CH₂;left: two C groups;right: zero C groups
primary-carbon|Primary carbon|A carbon bonded directly to one other carbon. In a primary alkyl halide, this is the carbon bearing the halogen.|R–CH₂–X;one C neighbor;count carbon neighbors
secondary-carbon|Secondary carbon|A carbon bonded directly to two other carbons. A halogen-bearing carbon in R–CH(X)–R′ has this classification.|R–CH(X)–R′;two C neighbors;count carbon neighbors
tertiary-carbon|Tertiary carbon|A carbon bonded directly to three other carbons. A tertiary alkyl halide is usually unsuitable for acetylide SN2 alkylation.|R₃C–X;three C neighbors;crowded reaction center
steric-hindrance|Steric hindrance|Reduced access to a reaction site because nearby atoms or groups occupy space; it helps explain why crowded alkyl halides resist SN2 attack.|incoming reagent;crowded carbon;blocked approach
sigma-bond|Sigma bond|A bond with electron density along the internuclear axis; a single bond is normally of this type, and multiple bonds contain one of these components.|nucleus;axial overlap;nucleus
pi-bond|Pi bond|A bond component produced by sideways orbital overlap, with electron density on opposite sides of the internuclear axis.|parallel p orbitals;sideways overlap;density above and below
sp|sp hybridization|A localized bonding model with two hybrid orbitals arranged approximately 180° apart, as at the carbons of a simple alkyne.|R–C≡C–R′;linear geometry;180°
sp2|sp² hybridization|A localized bonding model with three coplanar hybrid orbitals and approximately 120° angles, as at a simple alkene carbon.|three planar directions;120°;remaining p orbital
sp3|sp³ hybridization|A localized bonding model with four approximately tetrahedral directions, as at a saturated carbon with four single bonds.|four bond directions;tetrahedral;about 109.5°
saturated|Saturated hydrocarbon|A hydrocarbon containing only carbon–carbon single bonds. A cycloalkane can be saturated even though it contains a ring.|C–C–C;single C–C bonds;no C=C or C≡C
unsaturated|Unsaturated hydrocarbon|A hydrocarbon containing carbon–carbon multiple bonding, such as an alkene or alkyne.|C=C or C≡C;multiple bonding;addition possible
alkane|Alkane|An acyclic saturated hydrocarbon with only single bonds. These are products of complete hydrogenation of simple alkenes or alkynes.|CH₃–CH₂–CH₃;C–C single bonds;hydrocarbon
enol|Enol|A compound with OH directly attached to a carbon of a C=C bond. It can interconvert with a carbonyl compound by tautomerization.|C=C–OH;OH on alkene carbon;carbonyl tautomer
acetylide|Acetylide anion|The carbon-centered conjugate base obtained by removing H⁺ from a terminal alkyne; it can form a C–C bond with a suitable alkyl halide.|R–C≡C–H;remove H⁺;R–C≡C⁻
vinyl-halide|Vinyl halide|A compound with halogen directly attached to a double-bond carbon. One HX addition to an alkyne can produce this class.|R–C(X)=CH₂;X bonded to sp² C;C=C remains
allylic|Allylic position|A position adjacent to a carbon–carbon double bond, rather than on one of the double-bond carbons.|C=C–C;adjacent saturated C;not the C=C atom
halohydrin|Halohydrin|A compound bearing OH and a halogen on adjacent carbons, such as the product of alkene treatment with Br₂ in water.|R–CH(OH)–CH₂Br;OH and Br;neighboring carbons
diol|Diol|A compound containing two alcohol OH groups. A vicinal member has the OH groups on neighboring carbons.|HO–CH₂–CH₂–OH;two OH groups;alcohol functions
geminal-dihalide|Geminal dihalide|A compound with two halogens on the same carbon; excess HX addition to a terminal alkyne commonly gives this arrangement.|R–C(X)₂–CH₃;two X atoms;same carbon
vicinal-dihalide|Vicinal dihalide|A compound with halogens on adjacent carbons; alkene halogenation commonly gives this arrangement.|R–CH(X)–CH₂X;one X on each;neighboring carbons
`,
'Reagents & notation':`
r-symbol|R and R′ in a structure|Placeholders for carbon-containing groups in these schemes. A prime distinguishes labels; it does not require the groups to be different. This use of R is not an absolute-configuration descriptor.|R–C≡C–R′;unspecified carbon groups;focus on reactive bond
x-symbol|X in a reaction scheme|A placeholder for a halogen. Which halogens are allowed depends on the reaction; a generic X does not mean every halogen behaves identically.|R–X;halogen placeholder;check reaction scope
x2-symbol|X₂|A diatomic halogen reagent; Br₂ and Cl₂ are the usual alkene/alkyne addition reagents in these schemes.|X–X;two halogen atoms;Br₂ or Cl₂
hx-symbol|HX|A hydrogen halide. Distinguish adding H and X from adding two X atoms using X₂.|H–X;H plus halogen;compare X–X
equivalent|Molar equivalent (equiv.)|An amount expressed relative to a chosen reactant: one equivalent means one mole per mole of that reference substance.|1 mol substrate;1 mol reagent;1 equiv.
excess|Excess reagent (xs)|More reagent than the specified stoichiometric requirement or reference amount. It often allows repeated additions rather than stopping after one.|1 mol substrate;more reagent supplied;further reaction possible
steps|Numbered reaction steps|A sequence of treatments applied in the indicated order. They are not necessarily mixed together at the start.|1) first treatment;2) second treatment;order matters
aqueous|Aqueous (aq)|Dissolved in water or conducted in a water-containing medium. Water may act as solvent, reagent, or both.|solute;H₂O medium;aq
liquid-ammonia|NH₃(l)|Liquid ammonia, the medium used in dissolving-metal alkyne reduction. The state symbol means liquid; this is not the same as aqueous ammonia.|NH₃;liquid state;Na reduction medium
roor|ROOR|An organic peroxide formula containing an O–O bond. Suitable peroxides can initiate radical HBr addition.|R–O–O–R;weak O–O bond;radical initiation
hbr|HBr|Hydrogen bromide. Without radical initiators, simple alkene addition usually follows the ionic Markovnikov pattern; peroxide conditions change the pathway.|H–Br;H and Br addition;conditions matter
br2|Br₂|Molecular bromine. In a nonnucleophilic medium it adds two Br atoms across an alkene; water can instead lead to a bromohydrin.|Br–Br;two Br atoms;solvent changes outcome
h3o|H₃O⁺|Hydronium ion, a way of representing acidic aqueous conditions and proton-transfer chemistry.|H₃O⁺;acidic water;proton transfer
naoh|NaOH|Sodium hydroxide, which supplies hydroxide in water. It provides basic conditions in several oxidation/workup steps.|Na⁺ + OH⁻;basic medium;check other reagents
koh|KOH|Potassium hydroxide. In the chloroform reaction in the notes, strong base helps generate dichlorocarbene.|K⁺ + OH⁻;CHCl₃ present;carbene generation
nanh2|NaNH₂|Sodium amide, a strong base used for double dehydrohalogenation and for removing the terminal proton of an alkyne.|Na⁺ + NH₂⁻;strong base;terminal H removal
nabh4|NaBH₄|Sodium borohydride, a reducing reagent. In the notes it performs the demercuration step after oxymercuration.|Na⁺ + BH₄⁻;reducing step;after Hg treatment
bh3|BH₃|Borane, an electron-deficient boron reagent that adds B and H across multiple bonds. It is commonly supplied as a complex with a donor such as THF.|BH₃;B and H addition;oxidation can replace B
thf|THF|Tetrahydrofuran, a cyclic ether solvent and Lewis-base donor. In BH₃·THF it coordinates to and stabilizes borane.|cyclic ether;oxygen donates pair;BH₃ complex
borane-complex|BH₃·THF dot notation|The dot indicates an associated borane–ether complex, not multiplication or an extra covalent bond in the carbon skeleton.|BH₃;coordinated ether;BH₃·THF
bulky-borane|R₂BH / bulky dialkylborane|A borane bearing two carbon groups and one B–H bond. Bulky versions help control terminal alkyne hydroboration and limit further addition.|two bulky R groups;one B–H bond;controlled addition
h2o2|H₂O₂|Hydrogen peroxide. In basic hydroboration workup it oxidizes the organoborane, replacing carbon–boron bonding with carbon–oxygen bonding.|H–O–O–H;basic workup;C–B becomes C–O
hgoac|Hg(OAc)₂|Mercury(II) acetate, used with water in oxymercuration. OAc abbreviates acetate, not an oxygen atom plus elemental actinium.|Hg²⁺;two acetate groups;water addition method
oac|OAc|The acetate group abbreviation, CH₃CO₂. In a salt or reagent formula it commonly denotes an acetate ligand or ion.|CH₃CO₂;acetate abbreviation;not elemental Ac
hgso4|HgSO₄|Mercury(II) sulfate, used with sulfuric acid and water to catalyze alkyne hydration.|HgSO₄;H₂SO₄ and H₂O;alkyne hydration
h2so4|H₂SO₄|Sulfuric acid, a source of strongly acidic conditions; in the alkyne hydration sequence it accompanies mercury(II) sulfate and water.|H₂SO₄;acidic medium;proton transfer
h2|H₂|Molecular hydrogen, used with an appropriate metal catalyst for hydrogenation. Catalyst choice determines whether alkyne reduction stops at an alkene.|H–H;metal catalyst;C–H bonds form
pt|Pt|Platinum, a metal catalyst used in the notes for hydrogenation of carbon–carbon multiple bonds.|H₂;metal surface;hydrogenated product
lindlar|Lindlar catalyst|A deliberately deactivated palladium catalyst used to partially hydrogenate alkynes to cis alkenes rather than continuing to alkanes.|H₂ + alkyne;deactivated Pd;cis alkene
sodium-metal|Na in Na/NH₃(l)|Sodium metal, an electron source for dissolving-metal reduction. It is not the same reagent as sodium amide.|Na metal;electron transfer;NH₃(l) medium
peroxyacid|Peroxyacid / RCO₃H|A carboxylic peracid containing the –C(=O)–O–O–H group, used to transfer oxygen to an alkene in epoxidation.|R–C(=O)–O–O–H;oxygen transfer;three-membered ether
mcpba|mCPBA|meta-Chloroperoxybenzoic acid, a commonly used peroxyacid for alkene epoxidation.|peroxyacid reagent;alkene;epoxide
oso4|OsO₄|Osmium tetroxide, used in a syn-dihydroxylation sequence. Subsequent workup releases the vicinal diol.|OsO₄;two new C–O bonds;same-face addition
nahso3|NaHSO₃|Sodium hydrogen sulfite (bisulfite), used in the listed aqueous reductive workup after osmium-mediated dihydroxylation.|after OsO₄;aqueous reducing workup;diol released
kmno4|KMnO₄|Potassium permanganate, an oxidant whose outcome depends on conditions: cold dilute basic treatment can give syn diols, while stronger conditions can cleave multiple bonds.|mild cold conditions;versus;oxidative cleavage
o3|O₃|Ozone, used to attack a carbon–carbon multiple bond before a specified workup. The substrate and workup determine the final products.|O₃ first;specified workup;cleavage products
dms|DMS|Dimethyl sulfide, (CH₃)₂S, used as a reducing workup reagent after alkene ozonolysis. It is different from DMSO.|CH₃–S–CH₃;after O₃;reducing workup
dmso|DMSO|Dimethyl sulfoxide, (CH₃)₂SO, a polar solvent used in the NBS/water conditions in the notes. It is not dimethyl sulfide.|(CH₃)₂S=O;polar solvent;compare DMS
zn|Zn workup|Zinc metal used with the specified aqueous acid workup after alkene ozonolysis to obtain carbonyl products under reducing conditions.|O₃ step;Zn and aqueous acid;aldehydes or ketones
nbs|NBS|N-Bromosuccinimide, a brominating reagent. With water/DMSO in these notes it supports bromohydrin formation; radical conditions can give different chemistry.|brominating reagent;water and DMSO;OH and Br addition
chcl3|CHCl₃|Chloroform. With strong base it can generate dichlorocarbene for cyclopropanation of an alkene.|CHCl₃;strong base;:CCl₂
carbene|Carbene|A neutral species with a divalent carbon bearing only six valence-shell electrons. Dichlorocarbene is an example that can add across an alkene.|:CCl₂;divalent carbon;cyclopropane formation
ch2i2|CH₂I₂|Diiodomethane, the carbon source used with Zn(Cu) in Simmons–Smith cyclopropanation.|I–CH₂–I;Zn(Cu);CH₂ transferred
zncu|Zn(Cu)|A zinc–copper couple used with diiodomethane to generate the Simmons–Smith methylene-transfer reagent.|zinc–copper couple;CH₂I₂;cyclopropanation reagent
ccl4|CCl₄|Carbon tetrachloride, shown as a nonnucleophilic solvent in some historical halogenation schemes in the notes; it is not the source of the added Br atoms.|CCl₄ medium;X₂ supplies halogen;solvent role
rx|RX|An organic halide placeholder. For acetylide SN2 alkylation, the useful substrates are methyl or unhindered primary alkyl halides, not arbitrary R groups.|carbon group–X;leaving halide;check substrate type
chi3|CH₃I|Methyl iodide, a methyl-halide electrophile that lets an acetylide form a carbon–carbon bond and extend its chain by one carbon.|R–C≡C⁻;CH₃–I;new C–CH₃ bond
co2|CO₂|Carbon dioxide, an inorganic carbon product that can arise from oxidative cleavage of a terminal multiple-bond carbon. Include it when accounting for every carbon.|terminal carbon;strong oxidation;O=C=O
formaldehyde|Formaldehyde / methanal|The simplest aldehyde, H₂C=O. A terminal CH₂ alkene carbon can give this product under reductive ozonolysis.|terminal =CH₂;reductive ozonolysis;H₂C=O
`};
const terms=Object.entries(sections).flatMap(([category,rows])=>rows.trim().split('\n').map(line=>{const [id,name,definition,example]=line.split('|');if(!example)throw Error(line);return {id,name,definition,example:example.split(';'),category};}));
const cards=terms.flatMap(t=>{
 const diagram={direction:'TB',alt:'Concept or notation schematic: '+t.example.join('; '),nodes:t.example.map((label,i)=>({id:'n'+i,label})),edges:t.example.slice(1).map((_,i)=>({from:'n'+i,to:'n'+(i+1)}))};
 const pairId='oc.term.'+t.id;
 const base={type:'concept',stage:6,topic:t.category,difficulty:'basic',pairId,term:t.name,source:{note:'Original terminology teaching cards based on the Chapter 8/9 notes-derived decks and supporting prerequisite concepts. The diagram is a conceptual or notation aid, not an elementary mechanism.'},tags:['Terminology',t.category],prerequisites:[],explanation:'The schematic highlights the idea or notation. Its connecting arrows show reading order or relationships; they are not curved electron-pushing arrows.'};
 return [{...base,id:pairId+'.term-to-definition',direction:'term-to-definition',front:`Define ${t.name}. Explain what it means in an organic chemistry reaction or drawing.`,back:t.definition,answerDiagram:diagram},{...base,id:pairId+'.definition-to-term',direction:'definition-to-term',front:`What term or reagent name matches this description?\n${t.definition}`,diagram,back:t.name+' — '+t.definition}];
});
write('chemistry/terminology.json',cards.map(prepareCard));
const m=read('chemistry/manifest.json');m.stages=m.stages.filter(s=>s.stage!==6);m.stages.push({stage:6,title:'Terminology & reagent names',file:'terminology.json',card_ids:cards.map(c=>c.id)});m.cards=m.stages.flatMap(s=>read('chemistry/'+s.file).map(c=>({id:c.id,stage:c.stage,type:c.type})));write('chemistry/manifest.json',m);
const c=read('curriculum.json');c.subjects=c.subjects.filter(s=>s.id!=='terminology');c.subjects.unshift({id:'terminology',title:'Terminology & reagent names',topics:Object.keys(sections).map((title,i)=>({id:'terminology-'+i,title,card_ids:cards.filter(c=>c.topic===title).map(c=>c.id)}))});write('curriculum.json',c);
const u=read('chemistry/unlock-levels.json');u.levels=u.levels.filter(l=>l.id!=='terminology');u.levels.push({id:'terminology',title:'Terminology & reagent names',requires:[],card_ids:cards.map(c=>c.id)});u.default_unlocked=u.levels.map(l=>l.id);write('chemistry/unlock-levels.json',u);
const existing=['functional-groups','reaction-vocabulary','generic-processes'].flatMap(file=>read('chemistry/'+file+'.json'));
write('../../knowledge/terminology-index.json',{scope:'Terms represented in the extracted notes and prerequisite explanations, not a claim of an independent audit of unavailable original documents.',newTerms:terms.map(t=>({...t,cardIds:cards.filter(c=>c.pairId==='oc.term.'+t.id).map(c=>c.id)})),existingTermCards:existing.filter(c=>['name-to-structure','term-to-picture','name-to-process'].includes(c.direction)).map(c=>({id:c.id,prompt:c.front}))});
console.log(`Added ${cards.length} terminology cards for ${terms.length} terms; ${m.cards.length} total.`);
