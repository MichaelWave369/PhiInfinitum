import {solid,inspectMesh} from './mesh.js';
const range=n=>Array.from({length:n},(_,i)=>i);
const k=(a,b)=>Math.min(a,b)+':'+Math.max(a,b);
export function graph(n,edges) {
 if(!Number.isInteger(n)||n<2||n>64||!Array.isArray(edges)||edges.length>2016)throw new RangeError('GRAPH_BOUND');
 const seen=new Set(), adjacency=range(n).map(()=>[]), E=[];
 for(const edge of edges){
  if(!Array.isArray(edge)||edge.length!==3)throw new TypeError('EDGE_SHAPE');
  const [a,b,w]=edge, id=k(a,b);
  if(!Number.isInteger(a)||!Number.isInteger(b)||Math.min(a,b)<0||Math.max(a,b)>=n||a===b||!Number.isFinite(w)||w<=0||w>1000||seen.has(id))throw new TypeError('EDGE_DOMAIN');
  seen.add(id);adjacency[a].push([b,w]);adjacency[b].push([a,w]);E.push([a,b,w]);
 }
 return {n,edges:E,adjacency};
}
function dijkstra(g,start,remove=-1){
 const d=range(g.n).map(()=>Infinity),used=new Set([remove]);if(start===remove)return d;d[start]=0;
 while(true){
  let at=-1;for(let j=0;j<g.n;j++)if(!used.has(j)&&Number.isFinite(d[j])&&(at===-1||d[j]<d[at]))at=j;
  if(at===-1)break;used.add(at);
  for(const [b,w] of g.adjacency[at])if(!used.has(b))d[b]=Math.min(d[b],d[at]+w);
 }
 return d;
}
export function laplacian(raw){
 const g=graph(raw.n,raw.edges);
 return g.adjacency.map((list,i)=>{
  const row=range(g.n).map(()=>0);
  for(const [j,w] of list){row[j]=-w;row[i]+=w;}return row;
 });
}
function cut(g){
 const w=range(g.n).map(()=>range(g.n).map(()=>0));
 for(const [a,b,c] of g.edges)w[a][b]=w[b][a]=c;
 const active=range(g.n);let best=Infinity;
 while(active.length>1){
  const chosen=new Set(), weights=range(g.n).map(()=>0);let previous=-1;
  for(let stop=0;stop<active.length;stop++){
   let v=-1;for(const i of active)if(!chosen.has(i)&&(v<0||weights[i]>weights[v]))v=i;
   if(stop===active.length-1){
    best=Math.min(weights[v],best);
    for(const i of active)if(i!==previous&&i!==v)w[previous][i]=w[i][previous]=w[previous][i]+w[v][i];
    active.splice(active.indexOf(v),1);
   }else{
    chosen.add(v);for(const i of active)if(!chosen.has(i))weights[i]+=w[v][i];previous=v;
   }
  }
 }
 return best;
}
export function measureGraph(raw){
 const g=graph(raw.n,raw.edges), distances=range(g.n).map(i=>dijkstra(g,i));
 const components=[], seen=new Set();
 for(let i=0;i<g.n;i++)if(!seen.has(i)){
  const group=range(g.n).filter(j=>Number.isFinite(distances[i][j]));
  components.push(group);for(const j of group)seen.add(j);
 }
 let reachable=0,total=0,max=0;for(let a=0;a<g.n;a++)for(let b=a+1;b<g.n;b++)if(Number.isFinite(distances[a][b])){reachable++;total+=distances[a][b];max=Math.max(max,distances[a][b]);}
 const faults=range(g.n).map(remove=>{
  let lost=0;for(let a=0;a<g.n;a++)if(a!==remove){
   const d=dijkstra(g,a,remove);for(let b=a+1;b<g.n;b++)if(b!==remove&&Number.isFinite(distances[a][b])&&!Number.isFinite(d[b]))lost++;
  }return lost;
 });
 return {nodes:g.n,edges:g.edges.length,components,edgeDensity:2*g.edges.length/(g.n*(g.n-1)),
   meanReachableDistance:reachable?total/reachable:null,diameter:components.length===1?max:null,reachablePairs:reachable,
   globalCut:cut(g),newlyDisconnectedPairsByNode:faults,distances:distances.map(r=>r.map(v=>Number.isFinite(v)?v:null))};
}
export function topology(kind,n=16){
 if(!Number.isInteger(n)||n<4||n>36)throw new RangeError('TOPOLOGY_SIZE');
 const E=[];const add=(a,b)=>E.push([a,b,1]);
 if(kind==='ring'){for(let i=0;i<n;i++)add(i,(i+1)%n);}
 else if(kind==='star'){for(let i=1;i<n;i++)add(0,i);}
 else if(kind==='complete'){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)add(i,j);}
 else if(kind==='grid'){
  const c=Math.sqrt(n);if(!Number.isInteger(c))throw new RangeError('SQUARE_GRID_SIZE');
  for(let i=0;i<n;i++){if(i%c<c-1)add(i,i+1);if(i+c<n)add(i,i+c);}
 }else if(kind==='radial'){
  if(n%2!==0||n<6)throw new RangeError('EVEN_RADIAL_SIZE');
  const c=n/2;for(let i=0;i<c;i++){add(i,(i+1)%c);add(c+i,c+(i+1)%c);add(i,c+i);}
 }else if(kind==='recursive'){for(let i=1;i<n;i++)add(Math.floor((i-1)/2),i);}
 else if(kind==='polyhedral'){
  const m=solid('cube');if(n!==8)throw new RangeError('CUBE_SIZE_IS_8');
  const seen=new Set();for(const face of m.faces)face.forEach((a,i)=>{const b=face[(i+1)%face.length],id=k(a,b);if(!seen.has(id)){seen.add(id);add(a,b);}});
  if(E.length!==inspectMesh(m).E)throw new Error('INCIDENCE_MISMATCH');
 }else throw new RangeError('UNKNOWN_TOPOLOGY');
 return graph(n,E);
}
