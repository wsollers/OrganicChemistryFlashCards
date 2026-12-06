// Data-only structural drawings. No HTML or SVG from card content is injected.
export function renderChemicalIllustration(container, illustration) {
  container.replaceChildren();
  container.hidden = !illustration;
  if (!illustration) return;
  const doc = container.ownerDocument, ns = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, text) => {
    const node = doc.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const panels = illustration.panels;
  const reaction = panels.length > 1;
  // Stack reaction partners vertically on every screen: readable on a tablet without tiny labels.
  const height = panels.length * 220 + (reaction ? (panels.length - 1) * 85 : 0);
  const svg = el('svg', {viewBox:`0 0 440 ${height}`, role:'img', 'aria-label':illustration.description, class:'chemical-svg'});
  svg.append(el('title', {}, illustration.description));
  panels.forEach((panel, p) => {
    const group = el('g', {transform:`translate(0 ${p * 305})`});
    if (panel.label) group.append(el('text', {x:220,y:18,'text-anchor':'middle',class:'chemical-panel-label'},panel.label));
    for (const bond of panel.bonds) {
      const a = panel.atoms[bond[0]], b = panel.atoms[bond[1]];
      const dx=b.x-a.x, dy=b.y-a.y, length=Math.hypot(dx,dy), ux=dx/length, uy=dy/length;
      const trimA=a.label ? Math.min(35, 9 + a.label.length*5) : 0;
      const trimB=b.label ? Math.min(35, 9 + b.label.length*5) : 0;
      const x1=a.x+ux*trimA,y1=a.y+uy*trimA,x2=b.x-ux*trimB,y2=b.y-uy*trimB;
      const style=bond[2] || 1;
      if (style==='wedge') group.append(el('polygon',{points:`${x1},${y1} ${x2-uy*8},${y2+ux*8} ${x2+uy*8},${y2-ux*8}`,fill:'currentColor'}));
      else if (style==='dash') {
        for(let i=1;i<=6;i++){const t=i/7,x=x1+(x2-x1)*t,y=y1+(y2-y1)*t,w=8*t;group.append(el('line',{x1:x-uy*w,y1:y+ux*w,x2:x+uy*w,y2:y-ux*w,stroke:'currentColor','stroke-width':2}));}
      } else {
        const offsets=style===3?[-6,0,6]:style===2?[-4,4]:[0];
        for(const offset of offsets) group.append(el('line',{x1:x1-uy*offset,y1:y1+ux*offset,x2:x2-uy*offset,y2:y2+ux*offset,stroke:'currentColor','stroke-width':2.6,'stroke-linecap':'round'}));
      }
    }
    for(const atom of panel.atoms) if(atom.label) group.append(el('text',{x:atom.x,y:atom.y,'text-anchor':'middle','dominant-baseline':'central',class:'chemical-atom'},atom.label));
    svg.append(group);
    if(p<panels.length-1){const y=p*305+225;svg.append(el('line',{x1:220,y1:y,x2:220,y2:y+35,stroke:'currentColor','stroke-width':2.4}));svg.append(el('path',{d:`M212 ${y+26} L220 ${y+36} L228 ${y+26}`,fill:'none',stroke:'currentColor','stroke-width':2.4}));if(illustration.steps?.[p])svg.append(el('text',{x:220,y:y+66,'text-anchor':'middle',class:'chemical-reagent'},illustration.steps[p]));}
  });
  container.append(svg);
  if(illustration.caption){const caption=doc.createElement('figcaption');caption.textContent=illustration.caption;container.append(caption);}
}
