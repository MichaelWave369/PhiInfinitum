import React,{useEffect,useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {buildGraph,seedState,step,metrics,transformState} from './engine.js';
import {ExactPocketExplorer} from './pocket-explorer.jsx';
import {MirageObservatory} from './mirage/observatory.jsx';
import {ConvergenceObservatory} from './convergence/observatory.jsx';
import './style.css';

const fmt=(x,n=3)=>x.toFixed(n);
const emptyOptions={clutch:.65,crossScale:.35,phaseCoupling:.45,disabled:[]};
function point([q,r],topology){
  return topology==='hex'?[Math.sqrt(3)*(q+r/2),1.5*r]:[1.8*q,1.8*r];
}
function polygon(x,y,r,topology){
  const count=topology==='hex'?6:4;
  return Array.from({length:count},(_,i)=>{
    const a=(i*360/count+(topology==='hex'?30:45))*Math.PI/180;
    return (x+r*Math.cos(a))+','+(y+r*Math.sin(a));
  }).join(' ');
}
function Lab(){
  const [topology,setTopology]=useState('hex'),[radius,setRadius]=useState(2),[depth,setDepth]=useState(2),[seed,setSeed]=useState(369);
  const graph=useMemo(()=>buildGraph({topology,radius,depth}),[topology,radius,depth]);
  return <Formation key={topology+radius+depth+':'+seed} {...{graph,topology,setTopology,radius,setRadius,depth,setDepth,seed,setSeed}}/>;
}
function Formation({graph,topology,setTopology,radius,setRadius,depth,setDepth,seed,setSeed}){
  const [state,setState]=useState(()=>seedState(graph,seed)),[opts,setOpts]=useState(emptyOptions),[running,setRunning]=useState(false);
  const [parent,setParent]=useState(null),[selected,setSelected]=useState(null),[history,setHistory]=useState([]);
  const [speed,setSpeed]=useState(35);
  const m=metrics(graph,state,opts);
  useEffect(()=>{
    if(!running)return;
    const timer=setInterval(()=>setState(s=>step(graph,s,opts)),speed);
    return ()=>clearInterval(timer);
  },[running,graph,opts,speed]);
  useEffect(()=>{
    setHistory(h=>[...h.slice(-119),{tick:state.tick,coherence:m.coherence,variance:m.variance}]);
  },[state]);
  const cells=graph.nodes.map((n,i)=>({...n,i})).filter(n=>n.parent===parent);
  const map=new Map(cells.map(n=>[n.i,n]));
  const localRadius=parent===null?radius:1;
  const u=150/(localRadius+0.75), center=n=>{const [x,y]=point(n.coord,topology);return [300+x*u,250+y*u];};
  const cellR=u*(topology==='hex'?.83:1.13);
  const selection=selected===null?null:graph.nodes[selected];
  const update=(key,value)=>setOpts(o=>({...o,[key]:value}));
  const reset=()=>{setRunning(false);setState(seedState(graph,seed));setHistory([]);setSelected(null);setParent(null);setOpts({...emptyOptions,disabled:[]});};
  const transform=(rotation,mirror)=>{
    setRunning(false);setState(s=>transformState(graph,s,rotation,mirror));
    // Isolation addresses remain fixed; transforms permute state, not the clutch map.
  };
  const save=()=>{
    const payload={schema:'phiinfinitum.snapshot.v1',parameters:{topology,radius,depth,seed},options:opts,state,metrics:m};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='phiinfinitum-tick-'+state.tick+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  const slider=(label,key)=><label className="range"><span>{label}<b>{Math.round(opts[key]*100)}%</b></span><input type="range" min="0" max="1" step=".05" value={opts[key]} onChange={e=>update(key,+e.target.value)}/></label>;
  return <main>
    <header><div className="brand"><div className="mark">Φ</div><div><div className="eyebrow">PHI369 LABS / RESEARCH SYSTEMS</div><h1>Infinitum <span>R0.1</span></h1></div></div><div className="status"><i className={running?'live':''}/> {running?'EVOLVING':'PAUSED'} · CPU REFERENCE</div></header>
    <section className="intro"><div><div className="eyebrow accent">OPERATION 01 · FIRST FORMATION</div><h2>Recursive Formation Laboratory</h2><p>Explore geometry, clutch engagement and resonance as computational operators.</p></div><div className="buttons"><a className="exact-explorer-link" href="#exact-pocket-explorer">↓ Exact Pocket Explorer</a><button className="secondary" onClick={save}>↓ Export evidence</button></div></section>
    <div className="workspace">
      <aside className="panel controls">
        <h3>Formation parameters</h3>
        <label>Topology<select value={topology} onChange={e=>setTopology(e.target.value)}><option value="hex">Hexagonal · D₆</option><option value="square">Square · D₄</option></select></label>
        <label>Root radius<select value={radius} onChange={e=>setRadius(+e.target.value)}>{[1,2,3].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Recursion depth<select value={depth} onChange={e=>setDepth(+e.target.value)}>{[1,2,3].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Seed<input type="number" min="0" max="4294967295" value={seed} onChange={e=>{const n=Number(e.target.value);if(Number.isInteger(n)&&n>=0&&n<=4294967295)setSeed(n);}}/></label>
        <div className="rule"/><h3>Clutch & resonance</h3>
        {slider('Horizontal engagement','clutch')}{slider('Vertical engagement','crossScale')}{slider('Phase coupling','phaseCoupling')}
        <label className="range"><span>Playback interval<b>{speed} ms</b></span><input type="range" min="20" max="200" step="5" value={speed} onChange={e=>setSpeed(+e.target.value)}/></label>
        <div className="rule"/><h3>Symmetry operators</h3>
        <div className="buttons"><button onClick={()=>transform(1,false)}>↻ Rotate</button><button onClick={()=>transform(-1,false)}>↺ Inverse</button><button onClick={()=>transform(0,true)}>⇋ Mirror</button></div>
        <p className="hint">Operators permute values and phases; clutch addresses remain fixed.</p>
      </aside>
      <section className="panel stage">
        <div className="stagehead"><div><div className="eyebrow">FORMATION VIEW</div><h3>{parent===null?'Root lattice':'Pocket '+graph.nodes[parent].id}</h3></div><div className="tag">Φ{String(parent===null?1:graph.nodes[parent].level+2).padStart(2,'0')}</div></div>
        <div className="nav"><button disabled={parent===null} onClick={()=>{setParent(graph.nodes[parent].parent);setSelected(null);}}>↑ Parent</button><span>Scale 10<sup>−{parent===null?0:graph.nodes[parent].level+1}</sup> · {cells.length} pockets</span></div>
        <svg className="lattice" viewBox="0 0 600 500" aria-label="Computational lattice">
          <defs><pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#4c6780" opacity=".45"/></pattern></defs><rect width="600" height="500" fill="url(#dots)"/>
          {graph.edges.filter(e=>e.kind==='horizontal'&&map.has(e.a)&&map.has(e.b)).map(e=>{const a=map.get(e.a),b=map.get(e.b),[x1,y1]=center(a),[x2,y2]=center(b),off=opts.disabled.includes(a.id)||opts.disabled.includes(b.id);return <line key={e.a+':'+e.b} x1={x1} y1={y1} x2={x2} y2={y2} stroke={off?'#596678':'#53e4d2'} opacity={off?.2:.15+opts.clutch*.8} strokeWidth={1+opts.clutch*3}/>;})}
          {cells.map(n=>{const [x,y]=center(n),value=state.values[n.i],phase=state.phases[n.i],off=opts.disabled.includes(n.id),isSelected=selected===n.i;
            return <g key={n.id} className="pocket" tabIndex={0} role="button" aria-label={'Select pocket '+n.id} onClick={()=>setSelected(n.i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelected(n.i);}}}>
              <polygon points={polygon(x,y,cellR,topology)} fill={off?'#1f2538':'hsl('+Math.round(230-100*value)+' 57% 17%)'} stroke={isSelected?'#f6dc8b':off?'#596678':'#566de0'} strokeWidth={isSelected?3:1.5}/>
              {[.73,.48,.24].map((k,i)=><polygon key={k} points={polygon(x,y,cellR*k,topology)} fill="none" stroke={off?'#667084':'#8a9bff'} strokeWidth="1" transform={'rotate('+((phase*180/Math.PI)*(i+1)/3)+' '+x+' '+y+')'} opacity=".65"/>)}
              <circle cx={x} cy={y} r={3+5*value} fill={off?'#8290a3':'#65f3dc'}/>
              <text x={x} y={y+cellR*.66} fontSize={Math.max(8,cellR*.16)} fill="#b8cbe3" textAnchor="middle">{n.coord.join(',')}</text>
            </g>;
          })}
        </svg>
        <div className="transport"><button className="primary" onClick={()=>setRunning(v=>!v)}>{running?'Ⅱ Pause':'▶ Run'}</button><button disabled={running} onClick={()=>setState(s=>step(graph,s,opts))}>Step +1</button><button onClick={reset}>Reset</button><span className="mono">TICK {String(state.tick).padStart(6,'0')}</span></div>
        <div className="legend"><span><i/> Value / phase</span><span><i className="link"/> Coupling</span><span><i className="isolated"/> Isolated</span></div>
      </section>
      <aside className="right">
        <section className="panel inspector"><h3>Telemetry</h3><div className="metrics">{[['Pockets',m.nodes],['Active edges',m.active+' / '+m.edges],['Coherence',fmt(m.coherence)],['Variance',fmt(m.variance,5)],['Total scalar',fmt(m.total,6)]].map(([k,v])=><div key={k}><span>{k}</span><strong>{v}</strong></div>)}</div>
          <svg viewBox="0 0 240 90" className="chart" aria-label="Phase coherence history"><path d="M0 0H240 M0 45H240 M0 90H240" stroke="#34425a" fill="none"/><polyline fill="none" stroke="#65f3dc" strokeWidth="2" points={history.map((h,i)=>((i/Math.max(1,history.length-1))*240)+','+(90-h.coherence*90)).join(' ')}/></svg><p className="hint">Phase coherence · recent samples</p>
        </section>
        <section className="panel inspector"><h3>Pocket inspector</h3>{selection?<><div className="address">{selection.id}</div><div className="metrics"><div><span>Value</span><strong>{fmt(state.values[selected],5)}</strong></div><div><span>Phase (rad)</span><strong>{fmt(state.phases[selected],5)}</strong></div><div><span>Scale address</span><strong>{selection.scale}</strong></div></div><button className="full" onClick={()=>update('disabled',opts.disabled.includes(selection.id)?opts.disabled.filter(x=>x!==selection.id):[...opts.disabled,selection.id])}>{opts.disabled.includes(selection.id)?'Engage pocket':'Disengage pocket'}</button><button className="full" disabled={selection.level+1>=depth} onClick={()=>{setParent(selected);setSelected(null);}}>Open nested formation →</button></>:<p className="hint">Select any pocket to inspect, isolate, or enter its nested formation.</p>}</section>
      </aside>
    </div>
    <ExactPocketExplorer/>
    <MirageObservatory/>
    <ConvergenceObservatory/>
    <footer><span>ΦInfinitum · R0.1 candidate · deterministic reference model</span><span>Experimental algorithms, not proof of intelligence or physical holography.</span></footer>
  </main>;
}
createRoot(document.getElementById('root')).render(<Lab/>);
