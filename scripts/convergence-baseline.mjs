import {pathToFileURL} from 'node:url';
import { buildGraph, seedState, step, reconstruct, metrics } from '../src/engine.js';
import { Rational } from '../src/first-machine/contracts.js';
import { fibonacciTransform, reconstruct as recover } from '../src/first-machine/bidirectional-geometry.js';
import { createReplayFixture, makePocketReplay, readPocketReplay } from '../src/first-machine/pocket-replay.js';
import { transferPocketLeaves, reconstructPocketSquare } from '../src/first-machine/pockets.js';

export function replayBaseline(){
 const formations=[];
 for (const topology of ['square','hex']){
  const graph=buildGraph({topology,radius:2,depth:2});
  const options={clutch:.65,crossScale:.3,phaseCoupling:.15,disabled:['0,0'],dt:.04};
  const initial=seedState(graph,369);
  const resumed=step(graph,initial,options);
  formations.push({topology,options,nodeIds:graph.nodes.map(n=>n.id),edges:graph.edges,initial,resumed,
    reconstructed:reconstruct(graph,resumed,3,true),metrics:metrics(graph,resumed,options)});
 }
 const pockets=[];
 const operations=[{from:[8,8,8],to:[0,0,0],amount:'1/3'},{from:[0,0,0],to:[4,3,2],amount:'2/7'}];
 for (const fixture of ['impulse','ramp']){
  let packet=createReplayFixture(fixture);
  for(const {from,to,amount} of operations) packet=transferPocketLeaves(packet,from,to,new Rational(...amount.split('/'))).packet;
  const envelope=makePocketReplay(fixture,operations,packet);
  const verified=readPocketReplay(new TextEncoder().encode(JSON.stringify(envelope)));
  pockets.push({fixture,envelope,recovered:reconstructPocketSquare(verified.packet).map(String)});
 }
 return {schema:'phiconvergence.baseline.v1',formations,pockets,
   recurrence:Array.from({length:65},(_,i)=>[i-32,fibonacciTransform(i-32).map(String)]), orderedPair:recover('observed-v','observed-u')};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 process.stdout.write(JSON.stringify(replayBaseline())+'\n');
}
