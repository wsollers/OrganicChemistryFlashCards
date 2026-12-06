import fs from 'node:fs';
import {prepareCard} from './front-policy.mjs';
const root=new URL('./',import.meta.url);
const m=JSON.parse(fs.readFileSync(new URL('chemistry/manifest.json',root),'utf8'));
const report=[];
for(const stage of m.stages){
 const file=new URL('chemistry/'+stage.file,root);
 const cards=JSON.parse(fs.readFileSync(file,'utf8')).map(prepareCard);
 fs.writeFileSync(file,JSON.stringify(cards,null,2)+'\n');
 report.push(...cards.map(c=>({id:c.id,...c.frontReview,question:c.front,hidden:c.reaction?.answerOnly?'all diagrams':c.reaction?.hide||'answer side'})));
}
fs.writeFileSync(new URL('../../knowledge/front-audit.json',root),JSON.stringify({cards:report.length,policy:'Prediction hides products. Reagent recall hides reagents. Identification keeps only the required cue. Front-page footers omit semantic IDs.',review:report},null,2)+'\n');
console.log(`Audited ${report.length} card fronts.`);
