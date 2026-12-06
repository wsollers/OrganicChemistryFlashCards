// Render optional layered reaction graphs using Dagre (Sugiyama-style).
export function renderDiagram(container,card){
 container.replaceChildren();container.hidden=true;
 if(!card?.diagram?.nodes?.length)return;
 const d=globalThis.dagre;if(!d)return;
 const graph=new d.graphlib.Graph().setGraph({rankdir:card.diagram.direction==='TB'?'TB':'LR',nodesep:24,ranksep:48,marginx:12,marginy:12}).setDefaultEdgeLabel(()=>({}));
 for(const node of card.diagram.nodes)graph.setNode(node.id,{label:node.label,width:Math.max(90,node.label.length*10+32),height:44});
 for(const edge of card.diagram.edges||[])graph.setEdge(edge.from,edge.to);
 d.layout(graph);
 const doc=container.ownerDocument,ns="http://www.w3.org/2000/svg";
 const el=(tag,attrs)=>{const e=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e};
 const bounds=graph.graph(),svg=el("svg",{viewBox:"0 0 "+bounds.width+" "+bounds.height,role:"img","aria-label":card.diagram.alt||"Reaction relationship diagram",style:"width:100%;height:auto"});
 for(const edge of graph.edges()){const pts=graph.edge(edge).points;svg.append(el("polyline",{points:pts.map(p=>p.x+","+p.y).join(" "),fill:"none",stroke:"currentColor","stroke-width":1.5}));const end=pts.at(-1),prev=pts.at(-2),angle=Math.atan2(end.y-prev.y,end.x-prev.x);svg.append(el("path",{d:"M"+end.x+","+end.y+" L"+(end.x-9*Math.cos(angle-.45))+","+(end.y-9*Math.sin(angle-.45))+" L"+(end.x-9*Math.cos(angle+.45))+","+(end.y-9*Math.sin(angle+.45))+" Z",fill:"currentColor"}));}
 for(const id of graph.nodes()){const n=graph.node(id);svg.append(el("rect",{x:n.x-n.width/2,y:n.y-n.height/2,width:n.width,height:n.height,rx:6,fill:"var(--surface)",stroke:"currentColor"}));const t=el("text",{x:n.x,y:n.y+5,"text-anchor":"middle",fill:"currentColor","font-size":14});t.textContent=n.label;svg.append(t)}
 container.append(svg);container.hidden=false;
}


export function renderStructure(container, structure) {
  const doc = container.ownerDocument;
  const image = doc.createElement("img");
  image.className = "molecule";
  image.src = new URL(structure.src, import.meta.url);
  image.alt = structure.alt;
  image.width = 400;
  image.height = 180;
  container.replaceChildren(image);
  if (structure.caption) {
    const caption = doc.createElement("figcaption");
    caption.textContent = structure.caption;
    container.append(caption);
  }
  container.hidden = false;
}

export function renderReaction(container, card, side, math) {
  const examples = [card, ...(card.reaction.examples ?? [])];
  const layouts = examples.map(example => reactionSchema(container.ownerDocument, example, side, math));
  container.replaceChildren(...layouts);
  container.hidden = false;
}

function reactionSchema(doc, card, side, math) {
  const layout = doc.createElement("div");
  layout.className = "reaction-schema";
  const substrate = doc.createElement("div");
  renderStructure(substrate, card.structures.question);
  const arrow = doc.createElement("div");
  arrow.className = "reaction-arrow";
  const reagents = doc.createElement("div");
  if (side === "question" && card.reaction.hide === "reagents") {
    reagents.textContent = "?";
    reagents.setAttribute("aria-label", "Reagents to determine");
  } else {
    math(reagents, card.reaction.reagents);
  }
  const direction = doc.createElement("span");
  direction.className = "reaction-direction";
  direction.setAttribute("aria-hidden", "true");
  arrow.append(reagents, direction);
  const product = doc.createElement("div");
  if (side === "answer" || ["none", "reagents"].includes(card.reaction.hide)) {
    renderStructure(product, card.structures.answer);
  } else {
    product.className = "reaction-unknown";
    product.textContent = "?";
    product.setAttribute("aria-label", "Product to determine");
  }
  layout.append(substrate, arrow, product);
  return layout;
}
