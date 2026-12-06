import fs from "node:fs";
import assert from "node:assert/strict";
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),"utf8"));
const m=read("./chemistry/manifest.json"),u=read("./chemistry/unlock-levels.json"),c=read("./curriculum.json");
const cards=m.stages.flatMap(s=>{const a=read("./chemistry/"+s.file);assert.deepEqual(a.map(x=>x.id),s.card_ids);return a});
const ids=cards.map(x=>x.id);assert.equal(new Set(ids).size,ids.length);
for(const a of [m.cards.map(x=>x.id),u.levels.flatMap(x=>x.card_ids),c.subjects.flatMap(x=>x.topics.flatMap(t=>t.card_ids))])assert.deepEqual([...a].sort(),[...ids].sort());
for(const x of cards)assert.ok(x.front&&x.back&&x.source.note);
console.log("Validated "+cards.length+" cards");
