import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {renderChemicalIllustration} from '../chemical-illustrations.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const cards=read('../../content/chemistry/generic-processes.json');
const catalog=read('../../../knowledge/reactions.json');
const {JSDOM}=createRequire(import.meta.url)(process.env.JSDOM_PATH||'jsdom');

test('every notes-catalog reaction has two generic recall directions and an example bridge',()=>{
 for(const r of catalog){
  const group=cards.filter(c=>c.reactionId===r.id);
  assert.equal(group.length,3,r.id);
  const forward=group.find(c=>c.direction==='name-to-process');
  const reverse=group.find(c=>c.direction==='process-to-name');
  const bridge=group.find(c=>c.direction==='example-to-process');
  assert.deepEqual(forward.backIllustration.panels,reverse.frontIllustration.panels,r.id);
  assert(!forward.frontIllustration);assert(!reverse.backIllustration);
  assert.equal(bridge.reaction.hide,'none');assert(bridge.structures.question&&bridge.structures.answer);
  assert(bridge.relatedCardIds.includes(`oc.${r.id}.draw-product`));
 }
});

test('generic schemes render valid bonds and preserve explicit chemical exceptions',()=>{
 const dom=new JSDOM('<figure></figure>');
 try{
  const figure=dom.window.document.querySelector('figure');
  for(const c of cards.filter(c=>c.direction==='process-to-name')){
   const illustration=c.frontIllustration;
   assert(illustration.panels.some(p=>p.atoms.some(a=>a.label.includes('R'))),c.id);
   for(const p of illustration.panels)for(const [a,b] of p.bonds){assert(p.atoms[a]&&p.atoms[b]);assert.notEqual(a,b);}
   renderChemicalIllustration(figure,illustration);
   assert(!/\bNaN\b|undefined/.test(figure.innerHTML),c.id);
  }
  assert.match(cards.find(c=>c.reactionId==='a02').explanation,/HBr.*HCl or HI/);
  assert.match(cards.find(c=>c.reactionId==='b09').explanation,/methyl or an unhindered primary/i);
  assert.match(cards.find(c=>c.reactionId==='b04').explanation,/acetylene.*exception/);
 }finally{dom.window.close();}
});
