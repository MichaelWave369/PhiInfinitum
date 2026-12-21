import {fraction} from './wire.js';
import {Rational} from '../first-machine/contracts.js';
import {exactSolve,exactResidual} from './linear-exact.js';
const zero=new Rational(0);
const q=x=>new Rational(...fraction(x));
const enc=x=>fraction([String(x.n),String(x.d)]);
function products(rows,state){
 const x=state.map(q);
 return rows.map(r=>enc(r.map(q).reduce((s,v,i)=>s.add(v.mul(x[i])),zero)));
}
function checked(lens){
 if(!lens||typeof lens.id!=='string'||!/^[a-zA-Z][a-zA-Z0-9_-]{0,31}$/.test(lens.id)||
  typeof lens.frame!=='string'||!/^[a-zA-Z][a-zA-Z0-9_-]{0,31}$/.test(lens.frame)||
  !Array.isArray(lens.rows)||lens.rows.length<1||lens.rows.length>12||!Array.isArray(lens.rows[0])||
  lens.rows[0].length<1||lens.rows[0].length>12)throw new TypeError('LENS_BOUND');
 const n=lens.rows[0].length;
 if(!Array.from(lens.rows).every(r=>Array.isArray(r)&&r.length===n&&Array.from(r).every(x=>!!fraction(x))))throw new TypeError('LENS_ROWS');
 return n;
}
export function observeExact(lens,state){
 const n=checked(lens);
 if(!Array.isArray(state)||state.length!==n)throw new TypeError('STATE_FRAME_OR_DIMENSION');
 const values=products(lens.rows,Array.from(state));
 return {id:lens.id,frame:lens.frame,values,scope:'SYNTHETIC_EXACT_PROJECTION'};
}
export function observationGeometry(lenses){
 if(!Array.isArray(lenses)||lenses.length<1||lenses.length>8)throw new RangeError('LENS_SET_BOUND');
 const sizes=Array.from(lenses,checked);
 if(sizes.some(x=>x!==sizes[0])||lenses.some(l=>l.frame!==lenses[0].frame)||new Set(lenses.map(l=>l.id)).size!==lenses.length)throw new TypeError('COMBINATION_FRAME_OR_DUPLICATE');
 const rows=lenses.flatMap(l=>l.rows);
 if(rows.length>16)throw new RangeError('FUSED_ROW_BOUND');
 const b=rows.map(()=>['0','1']);
 const r=exactSolve(rows,b);
 const witness=r.kernel[0]??null;
 return {rank:r.rank,nullity:r.nullity,unique:r.status==='unique',witness,zeros:witness?exactResidual(rows,witness,b):null};
}
export function composeLens(outer,inner){
 const a=checked(outer),b=checked(inner);
 if(a!==inner.rows.length||outer.frame!==inner.frame)throw new TypeError('LENS_COMPOSITION');
 const cols=Array.from({length:b},(_,i)=>inner.rows.map(r=>r[i]));
 const out=cols.map(c=>products(outer.rows,c));
 return {id:'composed',frame:inner.frame,rows:outer.rows.map((_,i)=>out.map(c=>c[i]))};
}
