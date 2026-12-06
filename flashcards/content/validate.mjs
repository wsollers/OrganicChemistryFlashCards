import fs from "node:fs";
import assert from "node:assert/strict";
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),"utf8"));
const m=read("./chemistry/manifest.json"),u=read("./chemistry/unlock-levels.json"),c=read("./curriculum.json");
const cards=m.stages.flatMap(s=>{const a=read("./chemistry/"+s.file);assert.deepEqual(a.map(x=>x.id),s.card_ids);return a});
const ids=cards.map(x=>x.id);assert.equal(new Set(ids).size,ids.length);
for(const a of [m.cards.map(x=>x.id),u.levels.flatMap(x=>x.card_ids),c.subjects.flatMap(x=>x.topics.flatMap(t=>t.card_ids))])assert.deepEqual([...a].sort(),[...ids].sort());
for(const x of cards)assert.ok(x.front&&x.back&&x.source.note);
const catalog = read("../../knowledge/reactions.json");
const generic = cards.filter(card => card.processId);
if (generic.length) {
  const coverage = read("../../knowledge/generic-process-coverage.json");
  for (const reaction of catalog) {
    const row = coverage.find(row => row.reactionId === reaction.id);
    assert.ok(row && row.cardIds.length === 3, 'Missing generic coverage: ' + reaction.id);
    for (const id of row.cardIds) assert.ok(ids.includes(id), id);
  }
  for (const card of generic) for (const id of card.relatedCardIds) assert.ok(ids.includes(id), id);
}
const drawingCards = cards.filter(card => card.type === "structure");
assert.deepEqual(
  drawingCards.map(card => card.id).sort(),
  catalog.map(reaction => `oc.${reaction.id}.draw-product`).sort()
);
for (const card of cards) {
  if (card.reaction) {
    assert.ok(card.reaction.reagents && (card.reaction.prompt || card.reaction.answerOnly), card.id);
    assert.ok(card.structures?.question && card.structures?.answer, card.id);
  }
  for (const {src, alt} of [card, ...(card.reaction?.examples ?? [])].flatMap(example => Object.values(example.structures ?? {}))) {
    assert.match(src, /^structures\/[a-z0-9-]+\.svg$/);
    assert.ok(alt, card.id);
    assert.ok(fs.existsSync(new URL("../web/" + src, import.meta.url)), src);
  }
}
console.log("Validated "+cards.length+" cards");
