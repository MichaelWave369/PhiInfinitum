import {inspectMesh} from './mesh.js';
const diff=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function angle(a,b){
 const norm=Math.hypot(...a)*Math.hypot(...b);
 if(norm<=1e-24)throw new RangeError('DEGENERATE_METRIC');
 const c=Math.max(-1,Math.min(1,dot(a,b)/norm));
 if(1-Math.abs(c)<=1e-14)throw new RangeError('DEGENERATE_METRIC');
 return Math.acos(c);
}
export function angleDeficits(points,faces,{closed=true}={}){
 if(!Array.isArray(points)||points.length<3||points.length>128||!Array.isArray(faces)||faces.length<1||faces.length>256||typeof closed!=='boolean')throw new RangeError('CURVATURE_BOUND');
 const p=Array.from(points,x=>{
  if(!Array.isArray(x)||x.length!==3||!Array.from(x).every(y=>typeof y==='number'&&Number.isFinite(y)&&Math.abs(y)<=1e6))throw new TypeError('POINT');
  return x;
 });
 const sum=p.map(()=>0), E=new Map();
 for(const tri of faces){
  if(!Array.isArray(tri)||tri.length!==3||new Set(tri).size!==3||!Array.from(tri).every(x=>Number.isInteger(x)&&x>=0&&x<p.length))throw new TypeError('TRIANGLE');
  tri.forEach((i,k)=>{
   const j=tri[(k+1)%3],l=tri[(k+2)%3],id=i<j?i+':'+j:j+':'+i;
   const es=E.get(id)??[];
   es.push([i,j]);E.set(id,es);
   sum[i]+=angle(diff(p[j],p[i]),diff(p[l],p[i]));
  });
 }
 const boundary=new Set();
 for(const a of E.values()){
  if(a.length===1){boundary.add(a[0][0]);boundary.add(a[0][1]);}
  else if(a.length!==2||a[0][0]!==a[1][1])throw new TypeError('ORIENTATION_OR_NONMANIFOLD');
 }
 if(closed){inspectMesh({vertices:p.length,faces});}
 if(sum.some(x=>x===0))throw new TypeError('UNOBSERVED_VERTEX');
 const deficits=sum.map((x,i)=>(boundary.has(i)?Math.PI:2*Math.PI)-x);
 return {closed,unit:'rad',deficits,boundaryVertices:[...boundary].sort((a,b)=>a-b),
   total:deficits.reduce((a,b)=>a+b,0),euler:p.length-E.size+faces.length};
}
