import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {renderReaction} from '../diagrams.mjs';
import {prepareCard} from '../../content/front-policy.mjs';
import {gradeRequest} from '../../server/grader.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const cards=read('../../content/chemistry/manifest.json').stages.flatMap(s=>read('../../content/chemistry/'+s.file));
const {JSDOM}=createRequire(import.meta.url)(process.env.JSDOM_PATH||'jsdom');

test('every card has an explicit task and repeated front audit is idempotent',()=>{
 assert.equal(cards.length,791);
 for(const c of cards){assert(c.frontReview?.task,c.id);assert.deepEqual(prepareCard(c),c,c.id);}
});
test('every prediction hides products and every reagent question hides reagent labels in rendered DOM',()=>{
 const dom=new JSDOM('<figure></figure>');
 try{
 const figure=dom.window.document.querySelector('figure');
 for(const c of cards.filter(c=>c.reaction&&!c.reaction.answerOnly)){
  renderReaction(figure,c,'question',(el,t)=>el.textContent=t);
  const examples=[c,...(c.reaction.examples||[])];
  for(const [i,e] of examples.entries()){
   const row=figure.children[i],product=row.children[2],arrow=row.children[1];
   if(c.frontReview.task==='predict'){
    assert.equal(e.reaction.hide,'product',c.id);assert.equal(product.querySelectorAll('img').length,0,c.id);
    assert(!product.textContent.includes(e.structures.answer.alt),c.id);
   }
   if(c.frontReview.task==='choose-reagents'){
    assert.equal(e.reaction.hide,'reagents',c.id);assert.equal(arrow.textContent,'?',c.id);
   }
  }
 }
 }finally{dom.window.close();}
});
test('card 40 shows no product, answer caption or outcome on its front, and reveals both on its back',()=>{
 const c=cards[39];assert.equal(c.id,'oc.a08.stereo');
 const dom=new JSDOM('<figure></figure>');
 try{
  const figure=dom.window.document.querySelector('figure');
  renderReaction(figure,c,'question',(el,t)=>el.textContent=t);
  assert.equal(figure.querySelectorAll('img').length,1);assert(!figure.textContent.includes('enantiomer'));
  assert(!c.front.includes('trans diol'));assert(c.front.includes('two new OH groups'));
  renderReaction(figure,c,'answer',(el,t)=>el.textContent=t);
  assert.equal(figure.querySelectorAll('img').length,2);assert(figure.textContent.includes('enantiomer'));
 }finally{dom.window.close();}
});
test('reverse terminology withholds answer diagrams and named labels',()=>{
 for(const c of cards.filter(c=>c.direction==='definition-to-term')){
  assert(!c.diagram&&!c.frontIllustration,c.id);
  const target=c.term.split(' / ')[0].split(' (')[0];
  if(target.length>3)assert(!c.front.toLowerCase().includes(target.toLowerCase()),c.id);
 }
});
test('grader distinguishes the visible prediction problem from the reference product',async()=>{
 const card=cards[39];let context;
 const request=new Request('https://example.test/api/grade',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json','oai-authenticated-user-id':'test','oai-authenticated-user-email':'test@example.test'},body:JSON.stringify({cardId:card.id,text:'anti, trans OH groups',image:null})});
 await gradeRequest(request,{OPENAI_API_KEY:'fixture'},cards,async(_url,options)=>{
  context=JSON.parse(JSON.parse(options.body).input[0].content[0].text);
  return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({verdict:'correct',rating:'good',reading:'anti',feedback:'Correct',missing:''})}]}]});
 });
 assert.equal(JSON.parse(context.questionDiagram)[0].product,'[to predict]');
 assert(JSON.parse(context.referenceDiagram)[0].product.includes('diol'));
 assert.equal(context.question,card.front);
});
