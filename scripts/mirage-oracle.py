"""Independent Python Fraction oracle, no imports from the JavaScript solver."""
from fractions import Fraction as F
import subprocess, json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
js="""
import {reflect,run} from './src/mirage/core.js';
const points=[['3','2'],['-5/7','3/4'],['0','0']];
const normals=[['1','0'],['0','1'],['2','3'],['-3','7']];
const reflections=points.flatMap(x=>normals.map(n=>({x,n,c:'1/3',output:reflect(x,n,'1/3')})));
const runs=['triad','twin','conflict','time'].flatMap(id=>[0,1,2].flatMap(a=>[0,1,2].map(b=>run(id,7,{A:{budget:a,enabled:true},B:{budget:b,enabled:true}}))));
console.log(JSON.stringify({reflections,runs}));
"""
payload=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=root,text=True))
for case in payload['reflections']:
    x=list(map(F,case['x']));n=list(map(F,case['n']));c=F(case['c'])
    dot=lambda a,b:sum(u*v for u,v in zip(a,b))
    r=[u-2*(dot(x,n)-c)*v/dot(n,n) for u,v in zip(x,n)]
    assert list(map(F,case['output']))==r
    assert dot(r,n)-c==-(dot(x,n)-c)
    assert [u-2*(dot(r,n)-c)*v/dot(n,n) for u,v in zip(r,n)]==x
for run in payload['runs']:
    f=run['fixture'];rid=f['id'];n=len(f['state']);values={};conflict=False
    # Independent explicit fixture row definitions, not derived from JS matrices.
    lanes={'triad':[[0,1],[1,2]],'twin':[[0,1],[1]],'conflict':[[0,1],[1,2]],'time':[[1],[0]]}[rid]
    for lane,p in enumerate(run['packets']):
        selected=lanes[lane][:p['budget']] if p['enabled'] else []
        assert len(p['rows'])==len(selected)
        for r,i in zip(p['rows'],selected):
            expect=F(f['state'][i])+(rid=='conflict' and lane==1 and i==1)
            assert F(r['value'])==expect
            assert list(map(F,r['coefficients']))==[F(j==i) for j in range(n)]
            if i in values and values[i]!=expect:conflict=True
            values[i]=expect
    result=run['result'];rank=len(values)
    assert result['rank']==rank and result['nullity']==n-rank
    assert result['status']==('inconsistent' if conflict else 'unique' if rank==n else 'ambiguous')
    if not conflict:
        assert list(map(F,result['solution']))==[values.get(i,F(0)) for i in range(n)]
assert len(payload['reflections'])==12 and len(payload['runs'])==36
print('PASS: 12 rational reflection cases; 36 independently reconstructed fixture selections')
