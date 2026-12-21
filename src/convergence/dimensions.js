export const si=Object.freeze({
 c:Object.freeze({value:299792458,exact:true,units:'m/s'}),
 h:Object.freeze({value:6.62607015e-34,exact:true,units:'J*s'}),
 G:Object.freeze({value:6.67430e-11,uncertainty:1.5e-15,exact:false,units:'m^3/(kg*s^2)'}),
 source:'https://physics.nist.gov/cuu/pdf/RevModPhys.97.025002.pdf'
});
const dim=x=>Array.isArray(x)&&x.length===7&&Array.from(x).every(v=>Number.isSafeInteger(v)&&Math.abs(v)<=24);
const safe=x=>typeof x==='number'&&Number.isFinite(x);
const U=Object.freeze({m:[1,[1,0,0,0,0,0,0],'length'],cm:[.01,[1,0,0,0,0,0,0],'length'],
 s:[1,[0,0,1,0,0,0,0],'time'],min:[60,[0,0,1,0,0,0,0],'time'],day:[86400,[0,0,1,0,0,0,0],'time'],
 rad:[1,[0,0,0,0,0,0,0],'angle'],deg:[Math.PI/180,[0,0,0,0,0,0,0],'angle'],
 unitless:[1,[0,0,0,0,0,0,0],'scalar'], kg:[1,[0,1,0,0,0,0,0],'mass']});
export function combineDimension(a,b,divide=false){
 if(!dim(a)||!dim(b)||typeof divide!=='boolean')throw new TypeError('DIMENSION');
 const out=a.map((v,i)=>v+(divide?-1:1)*b[i]);
 if(!dim(out))throw new RangeError('DIMENSION_EXPONENT_BOUND');return out;
}
export function convert(value,from,to){
 if(!safe(value)||!Object.hasOwn(U,from)||!Object.hasOwn(U,to))throw new TypeError('UNIT_OR_VALUE');
 const a=U[from],b=U[to];
 if(a[2]!==b[2]||a[1].some((v,i)=>v!==b[1][i]))throw new TypeError('DIMENSION_MISMATCH');
 const output=value*(a[0]/b[0]);if(!safe(output)||(output===0&&value!==0))throw new RangeError('CONVERSION_OVERFLOW_OR_UNDERFLOW');return output;
}
export function planck(){
 const {c,h,G}=si, hbar=h.value/(2*Math.PI);
 const length=Math.sqrt(hbar*G.value/(c.value**3)), time=Math.sqrt(hbar*G.value/(c.value**5));
 return {meters:length,seconds:time,quotient:length/time,targetMetersPerSecond:c.value,relativeGContribution:.5*G.uncertainty/G.value};
}
export function reverseFit(accelerationMPerS2, durationSeconds){
 if(!safe(accelerationMPerS2)||accelerationMPerS2<=0||!safe(durationSeconds)||durationSeconds<=0)throw new RangeError('FIT_INPUT');
 const C=durationSeconds/accelerationMPerS2, rescaled=C*100*accelerationMPerS2;
 if(!safe(C)||!safe(rescaled)||C===0)throw new RangeError('FIT_RANGE');
 return {coefficient:C,coefficientDimension:['T^3','L^-1'],secondsIfConsistentlyRescaled:rescaled/100,
  rawCentimeterSubstitution:rescaled,coefficientInCentimeterBasis:C/100,classification:'reverse-fit identity, not a prediction'};
}
