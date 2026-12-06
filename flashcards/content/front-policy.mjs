// Shared, idempotent editorial policy used by generation and the whole-deck audit.
const formulaTerms=new Set(['r-symbol','x-symbol','x2-symbol','hx-symbol','roor','hbr','br2','h3o','naoh','koh','nanh2','nabh4','bh3','thf','borane-complex','bulky-borane','h2o2','hgoac','oac','hgso4','h2so4','h2','pt','sodium-metal','oso4','nahso3','kmno4','o3','dms','dmso','zn','nbs','chcl3','ch2i2','zncu','ccl4','rx','chi3','co2','mcpba']);
const stereoPrompts={
 a01:'Predict whether H and Br addition gives one required relative stereochemistry or is nonstereospecific.',
 a02:'Predict whether this HBr addition requires one relative stereochemistry or is nonstereospecific.',
 a03a:'Predict whether the net H/OH addition requires one relative stereochemistry or is nonstereospecific.',
 a03b:'Predict whether the overall two-step H/OH addition is stereospecific. Do not describe only the first step.',
 a04:'Predict the relative faces of the newly added H and OH: syn or anti?',
 a05:'Predict the relative faces of the two newly added H atoms: syn or anti?',
 a06:'Predict the relationship of the two new Br groups: same or opposite ring faces (cis or trans), and syn or anti addition?',
 a07:'Predict the relationship of the newly added OH and Br: same or opposite ring faces (cis or trans), and syn or anti addition?',
 a08:'Predict the relationship of the two new OH groups: same or opposite ring faces (cis or trans), and syn or anti addition?',
 a09a:'Predict the relationship of the two new OH groups: same or opposite ring faces (cis or trans), and syn or anti addition?',
 a09b:'Predict the relationship of the two new OH groups: same or opposite ring faces (cis or trans), and syn or anti addition?',
 b06:'Predict whether the two added Br groups are cis or trans across the remaining double bond. Is the usual addition syn or anti?',
 b10:'Predict the product alkene geometry (E or Z) and whether the net H addition is syn or anti.',
 b12:'Predict the product alkene geometry (E or Z) and whether H adds syn or anti.'
};
const annotated={
 'radical-position':'Predict whether Br attaches to carbon A or B. Name the regiochemical orientation.',
 'hydroboration-stereo':'Predict whether product OH and the original methyl group are cis or trans. Separately, do the newly added H and OH add syn or anti?',
 'hx-position':'With the shown reagents, predict whether the halogen attaches to A or B. Name the regiochemical orientation.',
 'hydrogenation-faces':'Predict whether the two new H atoms add to the same or opposite faces of the alkene.',
 'dibromide-faces':'Predict whether the two new Br groups are cis or trans on the ring. Is the addition syn or anti?',
 'halohydrin-position-and-face':'Predict which original alkene carbon receives OH, and whether OH and Br are cis or trans.',
 'trans-diol':'Predict whether the two OH groups in the product are cis or trans on the ring. Explain using the reaction sequence.',
 'cis-diol':'Predict whether the two OH groups in the product are cis or trans on the ring.',
 'cis-diol-alternate':'Predict the relative faces of the two new OH groups and the product diol geometry.'
};
const firstSentence=s=>(s.match(/^.*?[.!?](?:\s|$)/)?.[0]||s).trim();
export function prepareCard(input){
 const c=structuredClone(input);
 let task='recall',reason='Prompt supplies the cue and asks for information reserved for the back.';
 const match=c.id.match(/^oc\.([ab]\d+[ab]?)\.(reagents|regio|stereo|product|master|draw-product)$/);
 if(c.reaction){
  // Remove redundant legacy worked-example answers from the actual question field too.
  c.front=c.reaction.prompt||c.front;
  if(match){
   const [,reactionId,kind]=match;
   if(kind==='reagents'){
    c.front='Choose reagents and conditions that convert the starting structure into the target shown. Give the steps in order and relevant equivalents.';
    c.reaction.hide='reagents';
   }else{
    c.reaction.hide='product';
    if(kind==='stereo')c.front=stereoPrompts[reactionId]||'Predict the stereochemical outcome under these conditions. Identify the groups whose relationship you are describing.';
    if(kind==='stereo' && ['a08','a09a','a09b'].includes(reactionId))c.back=reactionId==='a08'?'The two new OH groups end up on opposite ring faces: a trans diol, formed by net anti addition. Both enantiomers form under these achiral conditions.':'The two new OH groups end up on the same ring face: a cis diol, formed by syn addition. Both enantiomers form under these achiral conditions.';
    if(kind==='regio')c.front='Predict which original multiple-bond carbon receives the new halogen or OH group. State the regiochemical orientation.';
    if(kind==='product')c.front='Predict the functional group or compound class of the organic product(s) under these conditions.';
    if(kind==='master')c.front='Predict the product(s) of the reaction shown. Describe the bond and functional-group changes and any relevant regioselectivity or stereochemistry.';
    if(kind==='draw-product')c.front='Draw the organic product(s) for the reagents shown. Include relevant regiochemistry and stereochemistry; show both enantiomers when a pair forms.';
   }
  }
  const annotation=c.id.replace('oc.ch8.annotated.','');
  if(annotated[annotation]){c.front=annotated[annotation];c.reaction.hide='product';}
  if(c.reaction.answerOnly){task='text-recall';reason='Question is complete in words; all reaction diagrams are reserved for the answer.';}
  else if(c.reaction.hide==='product'){task='predict';reason='Starting structures and conditions are given; products and their captions stay on the back.';}
  else if(c.reaction.hide==='reagents'){
   task='choose-reagents';reason='Starting structure and target product are intentional givens; reagent labels are withheld.';
   if(c.id.includes('.reverse.')){
    const n=1+(c.reaction.examples?.length||0);
    c.front=`For ${n===1?'the transformation':`each of the ${n} transformations`} shown, give a suitable reagent sequence and name the method. Include steps and equivalents where needed. Alternative valid routes are acceptable.`;
   }
  }else{task='identify-process';reason='The completed scheme is the evidence; the reaction name is withheld.';}
  c.reaction.prompt=c.front;
 }
 // These cards explicitly test interpretation, rather than predicting an unseen product.
 if(c.id==='oc.property.syn'||c.id==='oc.property.anti'){
  c.front='Read the drawn product: are the two OH groups on the same or opposite faces of the ring? Name that relationship (cis or trans).';
  c.back=c.id==='oc.property.syn'?'The OH groups are on the same face: a cis diol.':'The OH groups are on opposite faces: a trans diol.';
  task='read-structure';reason='The product is intentionally given to test reading stereochemical notation, not predicting a reaction.';
  if(c.structures.question.caption)c.structures.question.caption='Read the wedges and the relative substituent positions.';
 }
 if(c.id==='oc.property.halohydrin'){
  c.front='Read the drawn product: is OH attached to the methyl-bearing ring carbon or its neighbor, and are OH and Br cis or trans?';
  task='read-structure';reason='This asks for interpretation of a supplied product, not a reaction prediction.';
 }
 if(c.id==='oc.ch8.annotated.roor')c.front='In a reaction scheme labeled HBr, ROOR, what does ROOR mean and what role does it play?';
 if(c.direction==='definition-to-term'){
  const id=c.id.split('.')[2];
  // The original full definition is retained on the back; secondary explanatory hints move there.
  const definition=c.back.slice(c.back.indexOf(' — ')+3);
  let clue=firstSentence(definition);
  const overrides={
   equivalent:'What notation means one mole of reagent per mole of the reference reactant?',
   'peroxyacid':'Name the reagent class with the group R–C(=O)–O–O–H that can transfer an oxygen atom to an alkene.',
   'r-symbol':'Which conventional placeholder labels represent unspecified carbon-containing groups at different positions in a generic structure?',
   'x-symbol':'Which conventional single-letter placeholder represents a halogen in a generic structure?',
   'x2-symbol':'Write the generic formula for a diatomic halogen reagent, using the conventional halogen placeholder.',
   'hx-symbol':'Write the generic formula for a hydrogen halide, using the conventional halogen placeholder.',
   'rx':'Write the generic formula for an organic halide using placeholders for the carbon group and halogen.',
   'borane-complex':'How is a borane–tetrahydrofuran complex written in a reaction scheme, including the symbol indicating association?',
   'bulky-borane':'Write the generic formula of a dialkylborane with two carbon substituents and one B–H bond.',
   'zn':'Which metal, used with aqueous acid, provides a reducing workup after alkene ozonolysis?',
   'sodium-metal':'Write the reagent notation for sodium metal in liquid ammonia. Include the state of the solvent.',
   'lindlar':'Name the deliberately deactivated palladium catalyst used to stop alkyne hydrogenation at a cis alkene.'
  };
  c.front=overrides[id]||(formulaTerms.has(id)?`Write the chemical formula or standard abbreviation for the substance described.\n${clue}`:`Name the chemistry term defined below.\n${clue}`);
  if(c.diagram)c.answerDiagram=c.diagram;
  delete c.diagram;
  c.answerTarget=formulaTerms.has(id)?c.term.split(' / ')[0]:c.term;
  task=formulaTerms.has(id)?'recall-notation':'identify-term';
  reason='Definition is the intended cue; answer-bearing example labels and elaboration appear only after reveal.';
 }
 if(['name-to-structure','term-to-picture','name-to-process','term-to-definition'].includes(c.direction)){
  task='define-or-draw';reason='The name is the cue; the requested definition or drawing is on the back.';
 }
 if(['structure-to-name','picture-to-term','process-to-name','example-to-process'].includes(c.direction)){
  task='identify';reason='The structure or scheme is given for identification; its requested label is not printed on the front.';
  if(c.frontIllustration){
   // Remove instructional captions that spell out classifications (e.g. oxidant → oxidation).
   c.frontIllustration.caption='Read the atoms, bonds, and any reagent labels shown. Name the requested feature.';
  }
 }
 if(c.id==='oc.vocab.oxidation.picture-to-term'){
  c.frontIllustration.steps=['?'];
  c.front='Compare the starting structure and product. Is the carbon undergoing oxidation or reduction? Explain using the bond changes.';
 }
 if(c.id==='oc.vocab.reduction.picture-to-term'){
  c.frontIllustration.steps=['?'];
  c.front='Compare the starting structure and product. Is the carbon undergoing oxidation or reduction? Explain using the bond changes.';
 }
 if(!c.reaction && c.structures?.question && task==='recall'){
  task='read-structure';reason='Supplied structure is the evidence for naming, locating a bond, or explaining a change.';
 }
 c.frontReview={task,reason};
 return c;
}
