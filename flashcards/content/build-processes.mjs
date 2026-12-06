// Generic transformations mapped to the notes-derived reaction catalog.
import fs from 'node:fs';
import {prepareCard} from './front-policy.mjs';
import assert from 'node:assert/strict';
const root=new URL('./',import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(new URL(p,root),'utf8'));
const write=(p,v)=>fs.writeFileSync(new URL(p,root),JSON.stringify(v,null,2)+'\n');
const catalog=read('../../knowledge/reactions.json');
const old=['alkenes','alkynes'].flatMap(f=>read('chemistry/'+f+'.json'));
const A=(label,x,y)=>({label,x,y});
const P=(atoms,bonds)=>({atoms,bonds});
const chain=(labels,orders=[])=>P(labels.map((s,i)=>A(s,45+i*350/(labels.length-1),110)),labels.slice(1).map((_,i)=>[i,i+1,orders[i]||1]));
const carbonyl=(left,right)=>P([A('C',220,110),A(left,90,155),A(right,350,155),A('O',220,35)],[[0,1,1],[0,2,1],[0,3,2]]);
const triangle=top=>P([A('CH',145,145),A('CH',295,145),A(top,220,45),A('R',55,185),A('R′',385,185)],[[0,1,1],[0,2,1],[1,2,1],[0,3,1],[1,4,1]]);
const alkene=chain(['R','CH','CH₂'],[1,2]);
const alkeneInternal=chain(['R','CH','CH','R′'],[1,2,1]);
const terminal=chain(['R','C','C','H'],[1,3,1]);
const internal=chain(['R','C','C','R′'],[1,3,1]);
const oriented=(same)=>P([A('CH',145,110),A('CH',295,110),A('R',55,35),A('R′',same?385:385,same?35:185),A('H',55,185),A('H',385,same?185:35)],[[0,1,2],[0,2,1],[1,3,1],[0,4,1],[1,5,1]]);
const diol=(same)=>P([A('R',45,165),A('CH',155,110),A('CH',285,110),A('R′',395,165),A('OH',155,35),A('OH',285,35)],[[0,1,1],[1,2,1],[2,3,1],[1,4,'wedge'],[2,5,same?'wedge':'dash']]);
const fragments=(left,right)=>P([A(left,110,110),A('+',220,110),A(right,330,110)],[]);
const specs={};
function set(id,substrate,product,visible,rule,caveat){specs[id]={substrate,product,visible,rule,caveat};}
set('a01',alkene,chain(['R','CH(X)','CH₃']), 'R–CH=CH₂ → R–CH(X)–CH₃; HX, no peroxide.',
 'Hydrohalogenation adds H and X across C=C to form an alkyl halide. In the simple terminal alkene shown, X goes to the more substituted carbon and H to the terminal carbon (Markovnikov orientation).',
 'Here HX means HCl, HBr or HI. A carbocation can rearrange; this is the unrearranged pattern. Alkyl groups and rings change the example, not the reaction family.');
set('a02',alkene,chain(['R','CH₂','CH₂Br']), 'R–CH=CH₂ → R–CH₂–CH₂Br with HBr and ROOR.',
 'Radical hydrohalogenation adds HBr with anti-Markovnikov orientation: Br goes to the less substituted alkene carbon.',
 'The peroxide radical-chain effect is useful for HBr, not a general rule for HCl or HI. It is not a prescription for one relative stereoisomer.');
set('a03a',alkene,chain(['R','CH(OH)','CH₃']), 'R–CH=CH₂ → R–CH(OH)–CH₃ with H₃O⁺.',
 'Acid-catalyzed hydration adds H and OH across an alkene. The simple unrearranged product has Markovnikov OH placement.',
 'Carbocation rearrangements can change the carbon skeleton. This route is not stereospecific.');
set('a03b',alkene,chain(['R','CH(OH)','CH₃']), 'R–CH=CH₂ → R–CH(OH)–CH₃ with Hg(OAc)₂/H₂O, then NaBH₄.',
 'Oxymercuration–demercuration converts an alkene to a Markovnikov alcohol without a freely rearranging carbocation.',
 'The overall sequence is not reliably stereospecific; do not label the net H/OH addition as necessarily anti.');
set('a04',alkene,chain(['R','CH₂','CH₂OH']), 'R–CH=CH₂ → R–CH₂–CH₂OH with BH₃·THF, then H₂O₂/NaOH.',
 'Hydroboration–oxidation gives an anti-Markovnikov alcohol. The net newly added H and OH are syn, and rearrangement is avoided.',
 'Syn describes H versus OH, not OH versus a pre-existing methyl group. This connectivity drawing does not encode a stereoisomer.');
set('a05',alkeneInternal,chain(['R','CH₂','CH₂','R′']), 'R–CH=CH–R′ → R–CH₂–CH₂–R′ with H₂/Pt.',
 'Catalytic hydrogenation adds H₂ across C=C, reducing an alkene to an alkane.',
 'The two new H atoms add syn on the catalyst surface. Pt, Pd and Ni are common catalysts; the notes use Pt.');
set('a06',alkeneInternal,chain(['R','CH(X)','CH(X)','R′']), 'R–CH=CH–R′ → R–CH(X)–CH(X)–R′ with X₂ in a nonnucleophilic medium.',
 'Halogenation adds one halogen to each original double-bond carbon, forming a vicinal dihalide through the usual anti-addition pathway.',
 'Here X₂ is Br₂ or Cl₂, not any halogen. Br₂ on the ring in the notes is one example. Water changes the main product to a halohydrin.');
set('a07',alkene,chain(['R','CH(OH)','CH₂X']), 'R–CH=CH₂ → R–CH(OH)–CH₂X with X₂/H₂O.',
 'Halohydrin formation adds OH and a halogen across C=C. OH is normally on the more substituted carbon, with anti OH/X addition.',
 'Here X is Br or Cl; the notes show Br₂. Water opens the halonium intermediate. This is different from adding HX or adding X₂ without water.');
set('a08',alkeneInternal,diol(false), 'R–CH=CH–R′ → vicinal OH groups with one wedge and one dash; peroxyacid then H₃O⁺.',
 'Anti dihydroxylation proceeds by epoxidation followed by acid-catalyzed aqueous ring opening, giving OH groups on adjacent carbons with anti relationship.',
 'The epoxide is an intermediate. The schematic emphasizes the two added OH groups; when enantiomers are formed, a single drawing is not the whole mixture.');
for(const id of ['a09a','a09b'])set(id,alkeneInternal,diol(true), 'R–CH=CH–R′ → vicinal OH groups with both C–OH bonds shown as wedges.',
 'Syn dihydroxylation converts C=C to a vicinal diol while preserving the bond between the original alkene carbons. Both new OH groups add to the same face.',
 id==='a09a'?'OsO₄ followed by the reducing workup in the notes gives the diol. A single schematic does not enumerate all stereoisomers.':'Cold, dilute basic permanganate gives the diol. Stronger oxidative conditions can instead cleave the original carbon–carbon bond.');
for(const id of ['a10','a13'])set(id,alkeneInternal,fragments('R–CHO','R′–CHO'), 'R–CH=CH–R′ → R–CHO + R′–CHO after O₃ and a reducing workup.',
 'Reductive ozonolysis splits the original C=C into two C=O groups. Each original alkene carbon becomes a carbonyl carbon.',
 'A carbon bearing H gives an aldehyde; one bearing two carbon groups gives a ketone; terminal CH₂ gives formaldehyde. Cutting a cyclic alkene opens the ring and can leave both carbonyls in one molecule. DMS and Zn/H₃O⁺ are distinct reducing workups in the notes.');
set('a11',alkeneInternal,triangle('CCl₂'), 'R–CH=CH–R′ gains a CCl₂ carbon to form a three-membered carbon ring.',
 'Dichlorocyclopropanation adds dichlorocarbene across C=C. The two original alkene carbons and the added CCl₂ carbon form a cyclopropane ring.',
 'CHCl₃/base generates the carbene. The added carbon carries both Cl atoms; this is not Br₂ or Cl₂ addition to give an open-chain vicinal dihalide.');
set('a12',alkeneInternal,triangle('CH₂'), 'R–CH=CH–R′ gains a CH₂ carbon to form a three-membered carbon ring.',
 'Simmons–Smith cyclopropanation transfers CH₂ across C=C, producing a cyclopropane ring.',
 'CH₂I₂ and Zn(Cu) provide the transferred carbon. Alkene relative geometry is retained; the drawing here specifies connectivity only.');
set('a14',alkeneInternal,fragments('R–COOH','R′–COOH'), 'R–CH=CH–R′ → R–COOH + R′–COOH under oxidative permanganate cleavage.',
 'Oxidative cleavage breaks the C=C carbon–carbon bond. In the shown case, both original carbons bear H and become carboxylic-acid carbons.',
 'A carbon with no H gives a ketone; terminal CH₂ is oxidized to CO₂. Use oxidative conditions, not the cold dilute basic conditions for syn dihydroxylation.');
set('b01a',chain(['R','C(X)₂','CH₃']),terminal,'R–C(X)₂–CH₃ → R–C≡C–H with excess NaNH₂ then H₂O.',
 'Double dehydrohalogenation removes two HX equivalents from a suitable geminal dihalide, forming an alkyne.',
 'Both halogens start on the same carbon. Adjacent hydrogens must be available. Excess strong base also deprotonates a terminal alkyne; water workup restores its H.');
set('b01b',chain(['R','CH(X)','CH₂X']),terminal,'R–CH(X)–CH₂X → R–C≡C–H with excess NaNH₂ then H₂O.',
 'Double dehydrohalogenation removes two HX equivalents from a suitable vicinal dihalide, forming an alkyne.',
 'The halogens start on neighboring carbons. Required adjacent hydrogens and suitable elimination geometry must be available; water workup reprotonates terminal acetylide.');
set('b02',terminal,chain(['R','C(X)₂','CH₃']),'R–C≡C–H → R–C(X)₂–CH₃ with excess HX.',
 'Two successive HX additions to an alkyne give a geminal dihalide. In the terminal example, both halogens accumulate on the substituted carbon.',
 'HX is HCl or HBr in the standard pattern here; do not apply the peroxide exception. One equivalent stops at a vinyl halide. Unsymmetrical internal alkynes may give mixtures.');
set('b03',terminal,chain(['R','C(X)','CH₂'],[1,2]),'R–C≡C–H → R–C(X)=CH₂ with one equivalent HX.',
 'One HX addition reduces C≡C to C=C and produces a vinyl halide, with Markovnikov orientation for the simple terminal alkyne.',
 'HX is HCl or HBr here. The product still contains a double bond and can react further if more HX is supplied.');
set('b04',terminal,carbonyl('R','CH₃'),'R–C≡C–H → R–C(=O)–CH₃ via an enol under HgSO₄/H₂SO₄/H₂O.',
 'Mercury-catalyzed alkyne hydration adds water with Markovnikov orientation. The enol tautomerizes to a carbonyl compound; R–C≡CH gives a methyl ketone.',
 'R is a carbon group: acetylene itself is an exception and gives acetaldehyde. Internal alkynes give ketones, potentially a regioisomer mixture. The enol is not the final isolated product.');
set('b05',terminal,carbonyl('R–CH₂','H'),'R–C≡C–H → R–CH₂–CHO via an enol after bulky R₂BH then H₂O₂/NaOH.',
 'Hydroboration–oxidation of a terminal alkyne gives anti-Markovnikov hydration followed by enol-to-carbonyl tautomerization, yielding an aldehyde.',
 'Use a bulky dialkylborane to limit further addition. An internal alkyne gives a ketone rather than an aldehyde and may give regioisomers.');
set('b06',internal,chain(['R','C(X)','C(X)','R′'],[1,2,1]),'R–C≡C–R′ → R–C(X)=C(X)–R′ with one equivalent X₂.',
 'Single halogen addition to an alkyne gives a vicinal dihaloalkene, typically with anti addition and the halogens trans.',
 'X₂ is Br₂ or Cl₂. The drawing shows connectivity only, not E/Z geometry. Additional X₂ can consume the remaining double bond.');
set('b07',internal,chain(['R','C(X)₂','C(X)₂','R′']),'R–C≡C–R′ → R–C(X)₂–C(X)₂–R′ with excess X₂.',
 'Two halogen additions consume both π bonds of an alkyne, giving a tetrahaloalkane with two halogens on each original alkyne carbon.',
 'X₂ is Br₂ or Cl₂. This differs from excess HX, which supplies H and gives a geminal dihalide rather than four halogens.');
set('b08',terminal,fragments('R–COOH','CO₂'),'R–C≡C–H → R–COOH + CO₂ after O₃ then H₂O.',
 'Alkyne ozonolysis cleaves C≡C. A terminal alkyne gives a carboxylic acid plus CO₂ from the terminal carbon.',
 'An internal R–C≡C–R′ gives two carboxylic acids. Do not transfer the aldehyde/ketone rule for reductive alkene ozonolysis to this alkyne process.');
set('b09',terminal,chain(['R','C','C','CH₂','R′'],[1,3,1,1]),'R–C≡C–H → R–C≡C–CH₂–R′ after NaNH₂ then R′–CH₂–X.',
 'Acetylide alkylation first removes the terminal alkyne proton, then forms a new carbon–carbon bond by SN2 displacement on an alkyl halide.',
 'Use methyl or an unhindered primary alkyl halide. Secondary/tertiary substrates favor elimination, and aryl/vinyl halides do not undergo ordinary SN2. Methyl iodide is the special case that adds one carbon.');
set('b10',internal,oriented(false),'R–C≡C–R′ → an alkene with R and R′ on opposite sides using Na/NH₃(l).',
 'Dissolving-metal reduction partially reduces an internal alkyne to a trans (E) alkene by net anti addition of H.',
 'A terminal alkene has no cis/trans or E/Z label. This reagent set stops at the alkene rather than the fully hydrogenated alkane.');
set('b11',internal,chain(['R','CH₂','CH₂','R′']),'R–C≡C–R′ → R–CH₂–CH₂–R′ with sufficient H₂ and Pt.',
 'Complete catalytic hydrogenation adds two H₂ equivalents across C≡C and yields an alkane.',
 'An active metal catalyst with sufficient hydrogen reduces both π bonds. A poisoned Lindlar catalyst is used when stopping at a cis alkene is desired.');
set('b12',internal,oriented(true),'R–C≡C–R′ → an alkene with R and R′ on the same side using H₂/Lindlar catalyst.',
 'Lindlar partial hydrogenation adds H₂ syn and stops at the cis (Z) alkene for an internal alkyne.',
 'The poisoned catalyst limits further reduction. Terminal alkene products do not have E/Z geometry.');
set('b13',internal,fragments('R–COOH','R′–COOH'),'R–C≡C–R′ → R–COOH + R′–COOH under oxidative permanganate conditions.',
 'Oxidative cleavage of an internal alkyne breaks the triple-bond carbon–carbon connection to give two carboxylic acids.',
 'Each original alkyne carbon becomes an acid carbon. Terminal alkynes instead give an acid plus CO₂.');
assert.deepEqual(Object.keys(specs).sort(),catalog.map(r=>r.id).sort());
const extra=[
 {id:'a07-nbs',subject:'Alkenes',name:'Halohydrin formation with NBS',reagents:'NBS, H₂O/DMSO',source:'Combined chart; oc.docx.compare.nbs-equivalence',base:'a07',example:'oc.docx.compare.nbs-equivalence'},
 {id:'a08-epoxide',subject:'Alkenes',name:'Epoxidation',reagents:'RCO₃H (peroxyacid)',source:'Chapter 8 #8, first step',base:'a08'}
];
specs['a07-nbs']={...specs.a07,product:chain(['R','CH(OH)','CH₂Br']),visible:'R–CH=CH₂ → R–CH(OH)–CH₂Br with NBS/H₂O/DMSO.',caveat:'The aqueous conditions in these notes give a bromohydrin. Do not confuse them with radical NBS allylic bromination under different conditions.'};
specs['a08-epoxide']={substrate:alkeneInternal,product:triangle('O'),visible:'R–CH=CH–R′ becomes a three-membered C–O–C ring using a peroxyacid.',rule:'Epoxidation transfers O to C=C to form an epoxide. The original alkene C–C bond remains as an edge of the three-membered ring.',caveat:'Peroxyacid epoxidation retains the relative alkene geometry. Acidic water can subsequently open this intermediate to the anti diol; epoxidation alone is not dihydroxylation.'};
const cards=[];const coverage=[];
for(const reaction of [...catalog,...extra]){
 const s=specs[reaction.id],processId='oc.process.'+reaction.id;
 const generic={description:s.visible,panels:[s.substrate,s.product],steps:[reaction.id==='a06'?'X₂, nonnucleophilic medium':reaction.id==='a07'?'X₂, H₂O':reaction.reagents],caption:'R and R′ are carbon groups, not a particular molecule. Condensed labels show connectivity. Stereochemistry is specified in the explanation unless explicitly drawn.'};
 const example=old.find(c=>c.id===(reaction.example||`oc.${reaction.base||reaction.id}.draw-product`));
 const source={note:`Generic teaching scheme derived from the notes catalog: ${reaction.source}. Specific examples remain in the original deck.`,url:`https://openstax.org/books/organic-chemistry/pages/${reaction.subject==='Alkenes'?8:9}-summary-of-reactions`};
 const base={type:'concept',stage:5,topic:'Generic '+reaction.subject.toLowerCase()+' processes',difficulty:'basic',source,prerequisites:[],tags:['Generic processes',reaction.subject,reaction.name],processId,reactionId:reaction.id,relatedCardIds:old.filter(c=>c.id.startsWith(`oc.${reaction.base||reaction.id}.`)).map(c=>c.id),explanation:s.caveat};
 const answer=`${reaction.name}. ${s.rule}\nConditions: ${reaction.reagents}.`;
 cards.push({...base,id:processId+'.name-to-process',direction:'name-to-process',front:`${reaction.subject}: ${reaction.name}. Draw the generic transformation with R groups. What bond changes, what is added or removed, and what conditions are needed?`,back:answer,backIllustration:generic});
 cards.push({...base,id:processId+'.process-to-name',direction:'process-to-name',front:'Name the reaction process shown. Explain the bond change and the roles of the reagents; distinguish the reaction name from a regioselectivity label.',frontIllustration:generic,back:answer});
 // Transfer learning: the real example is only on the front; the generic rule is on the back.
 if(example && reaction.id!=='a08-epoxide')cards.push({...base,id:processId+'.example-to-process',direction:'example-to-process',front:'Which general reaction process does this specific example represent? Describe it using R groups and explain which features would stay the same for a different carbon skeleton.',reaction:{...example.reaction,prompt:'Which general process does this specific example represent? Explain what would stay the same for another carbon skeleton.',hide:'none',answerOnly:false},structures:example.structures,back:answer,backIllustration:generic,explanation:`${s.caveat} The pictured molecule is one member of the family; the R labels stand for the unchanged carbon framework.`,relatedCardIds:[...base.relatedCardIds,example.id]});
 coverage.push({reactionId:reaction.id,name:reaction.name,source:reaction.source,cardIds:cards.filter(c=>c.processId===processId).map(c=>c.id)});
}
write('chemistry/generic-processes.json',cards.map(prepareCard));
write('../../knowledge/generic-process-coverage.json',coverage);
const m=read('chemistry/manifest.json');m.stages=m.stages.filter(s=>s.stage!==5);m.stages.push({stage:5,title:'Generic reaction processes',file:'generic-processes.json',card_ids:cards.map(c=>c.id)});m.cards=m.stages.flatMap(s=>read('chemistry/'+s.file).map(c=>({id:c.id,stage:c.stage,type:c.type})));write('chemistry/manifest.json',m);
const c=read('curriculum.json');c.subjects=c.subjects.filter(s=>s.id!=='generic-processes');c.subjects.splice(2,0,{id:'generic-processes',title:'Generic reaction processes',topics:['Alkenes','Alkynes'].map(subject=>({id:'generic-'+subject.toLowerCase(),title:'Generic '+subject.toLowerCase()+' processes',card_ids:cards.filter(c=>c.tags.includes(subject)).map(c=>c.id)}))});write('curriculum.json',c);
const u=read('chemistry/unlock-levels.json');u.levels=u.levels.filter(l=>l.id!=='generic-processes');u.levels.push({id:'generic-processes',title:'Generic reaction processes',requires:[],card_ids:cards.map(c=>c.id)});u.default_unlocked=u.levels.map(l=>l.id);write('chemistry/unlock-levels.json',u);
console.log(`Added ${cards.length} generic-process cards for ${coverage.length} processes; ${m.cards.length} total.`);
