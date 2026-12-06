// Uses the same render functions and CSS as the interactive deck.
import {renderDiagram,renderStructure,renderReaction} from './renderer/diagrams.mjs';
import {renderChemicalIllustration} from './renderer/chemical-illustrations.mjs';

function math(target,text,format){
  target.textContent=String(text??'');
  if(format==='lean'){target.classList.add('lean-text');return;}
  window.renderMathInElement(target,{delimiters:[{left:'$$',right:'$$',display:true},{left:'\\[',right:'\\]',display:true},{left:'$',right:'$',display:false},{left:'\\(',right:'\\)',display:false}],throwOnError:false,trust:false,strict:'ignore'});
}
const cards=await (await fetch('./export-cards.json')).json();
const errors=[];
for(const [index,card] of cards.entries()){
  for(const side of ['front','back']){
    const page=document.createElement('section'); page.className='print-page';
    const heading=document.createElement('header');
    heading.textContent=`${index+1} / ${cards.length} · ${card.topic} · ${side.toUpperCase()}`;
    const box=document.createElement('article');box.className='flashcard print-card';
    const text=document.createElement('div');text.className='card-text';
    math(text,side==='front'?(card.reaction?.prompt||card.front):card.back,card.format);box.append(text);
    if(side==='back')text.style.whiteSpace='pre-line';
    const illustration=document.createElement('figure');illustration.className='chemical-illustration';
    renderChemicalIllustration(illustration,side==='front'?card.frontIllustration:card.backIllustration);box.append(illustration);
    const diagram=document.createElement('figure');diagram.className='card-diagram';box.append(diagram);
    if(side==='front'&&card.reaction?.answerOnly)renderDiagram(diagram,null);
    else if(card.reaction)renderReaction(diagram,card,side==='front'?'question':'answer',(el,t)=>math(el,t,card.format));
    else if(card.structures?.[side==='front'?'question':'answer'])renderStructure(diagram,card.structures[side==='front'?'question':'answer']);
    else if(side==='front')renderDiagram(diagram,card);
    else renderDiagram(diagram,card.answerDiagram?{diagram:card.answerDiagram}:null);
    if(side==='back'){
      if(card.explanation||card.reference){const explanation=document.createElement('div');explanation.className='explanation';math(explanation,card.explanation||card.reference,card.format);box.append(explanation);}
      if(card.source){const source=document.createElement('div');source.className='source';source.textContent=typeof card.source==='string'?card.source:Object.values(card.source).filter(v=>typeof v==='string').join(' · ');box.append(source);}
    }
    const footer=document.createElement('footer');footer.textContent=`${side==='front'?'Card '+(index+1):card.id} · ${side} · page ${index*2+(side==='front'?1:2)}`;
    page.append(heading,box,footer);document.body.append(page);
    if(side==='front'){
      if(!card.frontReview)errors.push(`Unaudited card: ${card.id}`);
      if(card.frontReview?.task==='predict'&&box.querySelector('.reaction-schema > div:nth-child(3) img'))errors.push(`Product revealed before prediction: ${card.id}`);
      if(card.frontReview?.task==='choose-reagents'&&[...box.querySelectorAll('.reaction-arrow')].some(el=>el.textContent!=='?'))errors.push(`Reagents revealed: ${card.id}`);
      if(card.direction==='definition-to-term'&&box.querySelector('svg,img'))errors.push(`Answer hint on reverse terminology: ${card.id}`);
    }
  }
}
await Promise.all([...document.images].map(img=>img.decode().catch(()=>errors.push(`Missing image: ${img.src}`))));
await document.fonts.ready;
for(const box of document.querySelectorAll('.print-card')){
  const available=930;
  if(box.scrollHeight>available){
    const scale=available/box.scrollHeight;
    if(scale<0.55)errors.push(`Content too dense: ${box.parentElement.querySelector('footer').textContent}`);
    box.style.zoom=String(scale);
  }
  if(box.scrollWidth>box.clientWidth+2)errors.push(`Horizontal overflow: ${box.parentElement.querySelector('footer').textContent}`);
  if(box.getBoundingClientRect().bottom>box.parentElement.querySelector('footer').getBoundingClientRect().top-8)errors.push(`Footer overlap: ${box.parentElement.querySelector('footer').textContent}`);
}
for(const el of document.querySelectorAll('.katex-error'))errors.push(`Notation error: ${el.textContent}`);
document.body.dataset.exportStatus=errors.length?'error':'ready';
document.body.dataset.exportErrors=JSON.stringify(errors);
