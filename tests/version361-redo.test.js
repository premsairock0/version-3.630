import test from 'node:test';
import assert from 'node:assert/strict';
import {auctionCue,createCueTracker} from '../frontend/src/auctionCues.js';
import {auctionCounters} from '../frontend/src/arenaLayout.js';
import {Engine} from '../backend/engine.js';
import {readFileSync} from 'node:fs';
const players=JSON.parse(readFileSync(new URL('../backend/data/players.json',import.meta.url)));
const bid=(amount,leader='SRH',round=1)=>({code:'TEST',round,phase:'live',amount,leader,player:{full_name:'Ben Stokes',reserve_price_lakh:30}});
test('first bid and milestones announce player; normal bids speak only amount and franchise',()=>{
 const tracker=createCueTracker();
 assert.match(auctionCue(tracker,bid(0,null),15).text,/Ben Stokes/);
 for(const [amount,named] of [[30,true],[35,false],[195,false],[200,true],[220,false],[480,false],[500,true],[525,false],[975,false],[1000,true],[1050,false],[1950,false],[2000,true],[2050,false]]){
  const cue=auctionCue(tracker,bid(amount),15);
  assert.equal(cue.text.includes('Ben Stokes'),named,amount+' lakh');
  assert.equal(auctionCue(tracker,bid(amount),14),null);
 }
 assert.match(auctionCue(tracker,bid(30,'MI',2),15).text,/Ben Stokes/);
});
test('jump across milestone announces once, a rejoin on an ordinary bid does not repeat player',()=>{
 const tracker=createCueTracker();auctionCue(tracker,bid(30),15);
 assert.match(auctionCue(tracker,bid(1200),15).text,/Ben Stokes/);
 assert.doesNotMatch(auctionCue(tracker,bid(1250),15).text,/Ben Stokes/);
 const state={...bid(220,'CSK'),history:[{amount:220},{amount:200}]};
 const fresh=createCueTracker();
 assert.equal(auctionCue(fresh,state,13).text,'2 crore 20 lakh with CSK.');
 assert.equal(auctionCue(fresh,state,6).text,'Going once.');
 assert.equal(auctionCue(fresh,state,3).text,'Going twice.');
});
test('PLAYER tracks overall queue, LOT tracks sets; actual selected pool determines totals',()=>{
 const e=new Engine(players),{r}=e.create('host','quick');r.phase='live';r.index=0;
 let s=e.snapshot(r);assert.deepEqual([s.index+1,s.total,s.lotNumber,s.lotTotal],[1,12,1,2]);
 r.index=7;s=e.snapshot(r);assert.deepEqual([s.index+1,s.total,s.lotNumber,s.lotTotal],[8,12,2,2]);
 assert.deepEqual(auctionCounters(players,0),{lotNumber:1,lotTotal:39});
 assert.deepEqual(auctionCounters(players,players.length-1),{lotNumber:39,lotTotal:39});
});
test('paddle intro is document scoped and retains original duration',()=>{
 const src=readFileSync(new URL('../frontend/src/Intro.jsx',import.meta.url),'utf8');
 assert.match(src,/let playedInThisDocument=false/);
 assert.match(src,/useState\(\(\)=>playedInThisDocument\)/);
 assert.doesNotMatch(src,/sessionStorage/);
 assert.match(src,/TOTAL_MS=4200/);
});
