import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {renderChemicalIllustration} from '../chemical-illustrations.mjs';
import {gradeRequest} from '../../server/grader.mjs';
const {JSDOM}=createRequire(import.meta.url)(process.env.JSDOM_PATH || 'jsdom');
const cards=['functional-groups','reaction-vocabulary'].flatMap(file=>JSON.parse(fs.readFileSync(new URL('../../content/chemistry/'+file+'.json',import.meta.url),'utf8')));
test('every illustrated concept has an isolated forward/backward pair and renderable bonds',()=>{
 const dom=new JSDOM('<!doctype html><figure></figure>');
 try {
 const figure=dom.window.document.querySelector('figure');
 const pairs=Map.groupBy(cards,c=>c.pairId);
 assert.equal(pairs.size,71);
 for(const [id,pair] of pairs){
   assert.equal(pair.length,2,id);
   const forward=pair.find(c=>c.backIllustration),reverse=pair.find(c=>c.frontIllustration);
   assert(forward && reverse,id);assert(!forward.frontIllustration,id);assert(!reverse.backIllustration,id);
   assert.deepEqual(forward.backIllustration.panels,reverse.frontIllustration.panels,id);
   const image=reverse.frontIllustration;assert(image.description && image.panels.length);
   for(const panel of image.panels){
     for(const a of panel.atoms)assert(Number.isFinite(a.x)&&Number.isFinite(a.y));
     for(const [a,b,order] of panel.bonds){assert(panel.atoms[a]&&panel.atoms[b]);assert.notEqual(a,b);assert([1,2,3,'wedge','dash'].includes(order));assert(Math.hypot(panel.atoms[a].x-panel.atoms[b].x,panel.atoms[a].y-panel.atoms[b].y)>50);}
   }
   renderChemicalIllustration(figure,image);
   assert.equal(figure.hidden,false);assert.equal(figure.querySelectorAll('svg').length,1);
   assert(!/NaN|undefined/.test(figure.innerHTML),id);
   assert.equal(figure.querySelector('svg').getAttribute('aria-label'),image.description);
   renderChemicalIllustration(figure,null);assert.equal(figure.hidden,true);assert.equal(figure.childNodes.length,0);
 }
 } finally {dom.window.close();}
});
test('picture identification sends the visible structural context to the grader',async()=>{
 const card=cards.find(c=>c.id==='oc.group.methyl.structure-to-name');
 let context;
 const request=new Request('https://example.test/api/grade',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json','oai-authenticated-user-id':'test','oai-authenticated-user-email':'test@example.test'},body:JSON.stringify({cardId:card.id,text:'methyl, CH3',image:null})});
 const response=await gradeRequest(request,{OPENAI_API_KEY:'fixture-only'},cards,async(_url,options)=>{
   context=JSON.parse(JSON.parse(options.body).input[0].content[0].text);
   return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({verdict:'correct',rating:'good',reading:'methyl',feedback:'Correct',missing:''})}]}]});
 });
 assert.equal(response.status,200);assert.equal(context.questionDiagram,card.frontIllustration.description);assert(context.questionDiagram.includes('CH₃'));assert.equal(context.referenceDiagram,'');
});
test('SVG text is inert and no author-provided markup is interpreted',()=>{
 const dom=new JSDOM('<!doctype html><figure></figure>');
 try {const figure=dom.window.document.querySelector('figure');renderChemicalIllustration(figure,{description:'<script>bad</script>',panels:[{atoms:[{label:'<img onerror=bad>',x:100,y:100}],bonds:[]}]});assert.equal(figure.querySelectorAll('img,script').length,0);} finally {dom.window.close();}
});
