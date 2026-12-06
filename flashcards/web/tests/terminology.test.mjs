import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gradeRequest} from '../../server/grader.mjs';
const cards=JSON.parse(fs.readFileSync(new URL('../../content/chemistry/terminology.json',import.meta.url),'utf8'));
test('each terminology entry has a definition pair and a complete conceptual diagram',()=>{
 const pairs=Map.groupBy(cards,c=>c.pairId);
 assert.equal(pairs.size,142);
 for(const [id,pair] of pairs){
  assert.equal(pair.length,2,id);
  const forward=pair.find(c=>c.direction==='term-to-definition'),reverse=pair.find(c=>c.direction==='definition-to-term');
  assert(forward&&reverse);assert(!forward.diagram);assert(!reverse.diagram);
  assert.deepEqual(forward.answerDiagram,reverse.answerDiagram);
  const graph=reverse.answerDiagram;
  assert.equal(graph.direction,'TB');assert(graph.alt);
  const ids=new Set(graph.nodes.map(n=>n.id));
  for(const edge of graph.edges)assert(ids.has(edge.from)&&ids.has(edge.to));
  assert(reverse.frontReview);assert(reverse.front.length>20);
 }
});
test('grading keeps the answer-only terminology schematic out of the visible question',async()=>{
 const card=cards.find(c=>c.id==='oc.term.nucleophile.definition-to-term');let context;
 const request=new Request('https://example.test/api/grade',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json','oai-authenticated-user-id':'test','oai-authenticated-user-email':'test@example.test'},body:JSON.stringify({cardId:card.id,text:'Nucleophile',image:null})});
 const response=await gradeRequest(request,{OPENAI_API_KEY:'fixture'},cards,async(_url,options)=>{
  context=JSON.parse(JSON.parse(options.body).input[0].content[0].text);
  return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({verdict:'correct',rating:'good',reading:'Nucleophile',feedback:'Correct',missing:''})}]}]});
 });
 assert.equal(response.status,200);assert.equal(context.questionDiagram,'');assert.equal(context.referenceDiagram,card.answerDiagram.alt);
});
