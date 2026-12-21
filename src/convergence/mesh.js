// Incidence only. Vertex IDs are labels, not coordinates or metric distances.
const LIMIT=512;
function requireMesh(raw){
 if(!raw||!Number.isSafeInteger(raw.vertices)||raw.vertices<4||raw.vertices>LIMIT||!Array.isArray(raw.faces)
   ||raw.faces.length<4||raw.faces.length>LIMIT)throw new RangeError('MESH_LIMIT');
 const vs=raw.vertices,faces=Array.from(raw.faces,face=>{
  if(!Array.isArray(face)||face.length<3||face.length>64||
   !Array.from(face).every(x=>Number.isSafeInteger(x)&&x>=0&&x<vs)||new Set(face).size!==face.length)throw new TypeError('FACE_SHAPE');
  return [...face];
 });
 const edges=new Map(), vertexLinks=Array.from({length:vs},()=>new Map());
 faces.forEach((f,face)=>f.forEach((a,i)=>{
  const b=f[(i+1)%f.length],p=f[(i+f.length-1)%f.length],key=a<b?a+':'+b:b+':'+a;
  const incidence=edges.get(key)??[];
  incidence.push({face,a,b});edges.set(key,incidence);
  const link=vertexLinks[a];
  if(link.has(b))throw new TypeError('ORIENTATION_OR_NONMANIFOLD');
  link.set(b,{prev:p,face});
 }));
 for(const edge of edges.values()){
  if(edge.length!==2||edge[0].a!==edge[1].b||edge[0].b!==edge[1].a)throw new TypeError('ORIENTATION_OR_NONMANIFOLD');
 }
 const cycles=vertexLinks.map(link=>{
  const k=link.keys().next().value;
  if(link.size<3)throw new TypeError('VERTEX_LINK');
  const out=[],seen=new Set();let v=k;
  while(link.has(v)&&!seen.has(v)){seen.add(v);const x=link.get(v);out.push(x.face);v=x.prev;}
  if(v!==k||seen.size!==link.size)throw new TypeError('VERTEX_LINK_NOT_SINGLE_CYCLE');
  return out;
 });
 const adjacent=Array.from({length:faces.length},()=>[]);
 for(const [a,b] of edges.values()){adjacent[a.face].push(b.face);adjacent[b.face].push(a.face);}
 const visited=new Set([0]),queue=[0];
 for(let i=0;i<queue.length;i++)for(const next of adjacent[queue[i]])if(!visited.has(next)){visited.add(next);queue.push(next);}
 if(visited.size!==faces.length)throw new TypeError('DISCONNECTED_MESH');
 return {vertices:vs,faces,edges,cycles,adjacent};
}
export function inspectMesh(mesh){
 const m=requireMesh(mesh), V=m.vertices,E=m.edges.size,F=m.faces.length;
 return {V,E,F,euler:V-E+F,vertexValences:m.cycles.map(x=>x.length),faceValences:m.faces.map(x=>x.length),
  dualAdjacency:m.adjacent.map(a=>[...a].sort((x,y)=>x-y)),kind:'oriented-closed-connected-incidence'};
}
export function dual(mesh){
 const m=requireMesh(mesh);
 const output={vertices:m.faces.length,faces:m.cycles};
 requireMesh(output);
 return output;
}
function faceStellation(raw){
 const m=requireMesh(raw);
 return {vertices:m.vertices+m.faces.length,faces:m.faces.flatMap((f,i)=>f.map((v,j)=>[v,f[(j+1)%f.length],m.vertices+i]))};
}
function subdivideFlags(raw){
 const m=requireMesh(raw), ids=new Map([...m.edges.keys()].map((key,i)=>[key,m.vertices+i]));
 const mid=(a,b)=>ids.get(a<b?a+':'+b:b+':'+a);
 return {vertices:m.vertices+m.edges.size+m.faces.length,faces:m.faces.flatMap((f,i)=>f.flatMap((v,j)=>{
  const center=m.vertices+m.edges.size+i;
  return [[v,mid(v,f[(j+1)%f.length]),center],[v,center,mid(f[(j+f.length-1)%f.length],v)]];
 }))};
}
function icosa(){
 // Two pentagonal belts and two pole caps; indexing is independent of a metric embedding.
 const faces=[], U=i=>1+(i+5)%5,L=i=>6+(i+5)%5;
 for(let i=0;i<5;i++){
  faces.push([0,U(i+1),U(i)], [U(i),U(i+1),L(i)], [U(i),L(i),L(i-1)], [11,L(i-1),L(i)]);
 }
 return {vertices:12,faces};
}
const T=()=>({vertices:4,faces:[[0,2,1],[0,1,3],[1,2,3],[2,0,3]]});
const C=()=>({vertices:8,faces:[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]});
export function solid(kind){
 const factories={tetra:T,cube:C,octa:()=>dual(C()),icosa,dodeca:()=>dual(icosa()),
   pentakis:()=>faceStellation(dual(icosa())),hexakis:()=>subdivideFlags(icosa())};
 if(typeof kind!=='string'||!Object.hasOwn(factories,kind))throw new RangeError('SOLID_KIND');
 const mesh=factories[kind]();
 requireMesh(mesh);
 return mesh;
}
