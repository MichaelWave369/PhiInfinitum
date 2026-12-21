import {fibonacciTransform,determinant,MAX_INDEX} from '../first-machine/bidirectional-geometry.js';
const integer=(x,n)=>Number.isSafeInteger(x)&&Math.abs(x)<=n;
export function signedRecurrence(index) {
 if(!integer(index,MAX_INDEX))throw new RangeError('INDEX_LIMIT');
 const m=fibonacciTransform(index), inverse=fibonacciTransform(-index);
 return Object.freeze({index,matrix:Object.freeze(m.map(String)),inverse:Object.freeze(inverse.map(String)),
  determinant:String(determinant(m)),value:String(m[1])});
}
