// Deterministic, bounded CPU reference engine; no external dependencies.
export const DIRECTIONS = {
  hex: [[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],
  square: [[1,0],[0,1],[-1,0],[0,-1]]
};
const key = ([q,r]) => q + ',' + r;
const address = p => p.map(key).join('/');
const TAU = Math.PI * 2;
const clampPhase = x => ((x % TAU) + TAU) % TAU;
function integer(n,lo,hi,name) {
  if (!Number.isInteger(n) || n<lo || n>hi) throw new RangeError(name);
}
function unit(x,name) {
  if (!Number.isFinite(x) || x<0 || x>1) throw new RangeError(name);
}
export function coordinates(topology,radius) {
  if (!DIRECTIONS[topology]) throw new RangeError('topology');
  integer(radius,1,3,'radius');
  const result=[];
  for(let q=-radius;q<=radius;q++) for(let r=-radius;r<=radius;r++) {
    const norm=topology==='hex'?Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r)):Math.abs(q)+Math.abs(r);
    if(norm<=radius) result.push([q,r]);
  }
  return result;
}
export function buildGraph({topology='hex',radius=2,depth=1}={}) {
  integer(depth,1,3,'depth');
  const cells=coordinates(topology,radius);
  // Root patch uses requested radius. Child patches have radius 1.
  const children=coordinates(topology,1), nodes=[], edges=[], index=new Map();
  function patch(parentPath,parent,level) {
    const local=level===0?cells:children;
    for (const coord of local) {
      const path=[...parentPath,coord], id=address(path), i=nodes.length;
      nodes.push({id,path,coord,level,scale:10**(-level),parent}); index.set(id,i);
      if(parent!==null) edges.push({a:parent,b:i,kind:'vertical'});
    }
    for(const [q,r] of local) {
      const a=index.get(address([...parentPath,[q,r]]));
      for(const [dq,dr] of DIRECTIONS[topology]) {
        const b=index.get(address([...parentPath,[q+dq,r+dr]]));
        if(b!==undefined && a<b) edges.push({a,b,kind:'horizontal'});
      }
    }
    if(level+1<depth) for(const coord of local) {
      const path=[...parentPath,coord];
      patch(path,index.get(address(path)),level+1);
    }
  }
  patch([],null,0);
  return {topology,radius,depth,nodes,edges,index};
}
export function seedState(graph,seed=369) {
  integer(seed,0,4294967295,'seed');
  let rng=seed>>>0;
  const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0; return rng/4294967296;};
  return {tick:0,values:graph.nodes.map(()=>random()),phases:graph.nodes.map(()=>random()*TAU)};
}
export function step(graph,state,{clutch=0.65,crossScale=0,phaseCoupling=0,disabled=[],dt=0.04}={}) {
  unit(clutch,'clutch'); unit(crossScale,'crossScale'); unit(phaseCoupling,'phaseCoupling');
  if(!Number.isFinite(dt)||dt<=0||dt>0.04) throw new RangeError('dt must be in (0, 0.04]');
  if(!Number.isSafeInteger(state.tick)||state.tick<0||state.values.length!==graph.nodes.length||state.phases.length!==graph.nodes.length||
      !state.values.every(Number.isFinite)||!state.phases.every(Number.isFinite)) throw new RangeError('state');
  const off=new Set(disabled); for(const id of off) if(!graph.index.has(id)) throw new RangeError('unknown disabled pocket');
  const dx=new Float64Array(graph.nodes.length), dp=new Float64Array(graph.nodes.length);
  for(const {a,b,kind} of graph.edges) {
    if(off.has(graph.nodes[a].id)||off.has(graph.nodes[b].id)) continue;
    const w=clutch*(kind==='vertical'?crossScale:1);
    const flow=w*(state.values[b]-state.values[a]);
    const sync=w*phaseCoupling*Math.sin(state.phases[b]-state.phases[a]);
    dx[a]+=flow; dx[b]-=flow; dp[a]+=sync; dp[b]-=sync;
  }
  return {tick:state.tick+1, values:state.values.map((x,i)=>x+dt*dx[i]),
    phases:state.phases.map((p,i)=>off.has(graph.nodes[i].id)?p:clampPhase(p+dt*(1+dp[i])))};
}
// Axial 60-degree rotation and reflection; square 90-degree rotation.
export function transformCoordinate(coord,topology,rotations=0,mirror=false) {
  if(!DIRECTIONS[topology]) throw new RangeError('topology');
  const order=DIRECTIONS[topology].length;
  if(!Number.isInteger(rotations)) throw new RangeError('rotations');
  let [q,r]=coord;
  if(mirror) [q,r]=topology==='hex'?[r,q]:[-q,r];
  for(let i=0;i<((rotations%order)+order)%order;i++) [q,r]=topology==='hex'?[-r,q+r]:[-r,q];
  return [q,r];
}
export function transformState(graph,state,rotations=0,mirror=false) {
  const values=Array(state.values.length), phases=Array(state.phases.length);
  graph.nodes.forEach((node,i)=>{
    const j=graph.index.get(address(node.path.map(c=>transformCoordinate(c,graph.topology,rotations,mirror))));
    if(j===undefined) throw new Error('invalid symmetry map');
    values[j]=state.values[i]; phases[j]=state.phases[i];
  });
  return {...state,values,phases};
}
export function metrics(graph,state,options={}) {
  const disabled=new Set(options.disabled??[]);
  let total=0,sin=0,cos=0,active=0;
  for(let i=0;i<graph.nodes.length;i++) {total+=state.values[i];sin+=Math.sin(state.phases[i]);cos+=Math.cos(state.phases[i]);}
  for(const e of graph.edges) if(!disabled.has(graph.nodes[e.a].id)&&!disabled.has(graph.nodes[e.b].id)&&
    (options.clutch??0.65)>0&&(e.kind==='horizontal'||(options.crossScale??0)>0)) active++;
  const mean=total/graph.nodes.length;
  return {nodes:graph.nodes.length,edges:graph.edges.length,active,total,
    variance:state.values.reduce((sum,x)=>sum+(x-mean)**2,0)/graph.nodes.length,
    coherence:Math.hypot(sin,cos)/graph.nodes.length};
}
// Exact state reconstruction from canonical state + group word.
export function reconstruct(graph,state,rotations,mirror) {
  return transformState(graph,transformState(graph,state,rotations,mirror),mirror?rotations:-rotations,mirror);
}
