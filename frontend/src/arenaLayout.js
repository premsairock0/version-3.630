// Side banks curve outward around the central stage, then inward at the foreground.
// Works with any 2–10 team array without hardcoded franchise IDs.
export function arenaSeats(ids) {
 const left=Math.ceil(ids.length/2), right=ids.length-left;
 return ids.map((id,i)=>{
  const side=i<left?'left':'right', count=side==='left'?left:right, row=side==='left'?i:i-left;
  const t=count===1?.5:row/(count-1);
  const x=ids.length<=4?14.8:18-7*Math.sin(Math.PI*t);
  return {id,side,x:side==='left'?x:100-x,y:count<=2?40+34*t:30+55*t};
 });
}
export function upcomingLots(pool,index,limit=16) {
 return pool.slice(Math.max(0,index+1),Math.max(0,index+1)+limit).map(p=>({id:p.id,name:p.full_name,role:p.specialism,set:p.auction_set,price:p.reserve_price_lakh,country:p.country}));
}

// Independent player and auction-set progress, based on the current pool.
export function auctionCounters(pool,index){
 let lotTotal=0,lotNumber=0,lastSet;
 for(let i=0;i<pool.length;i++){
  if(i===0||pool[i].auction_set!==lastSet)lotTotal++;
  lastSet=pool[i].auction_set;
  if(i===index)lotNumber=lotTotal;
 }
 return {lotNumber,lotTotal};
}

// ---- Eye-level hall camera ---------------------------------------------------------
// One shared projection so the room (Room3D) and the tables always agree.
// Spectator stands at the back of the hall looking toward the auctioneer.
// A point on the floor at lateral offset X and distance z lands on screen at
//   x = 50 + X*s,  y = HORIZON + EYE*s,  size = s   (s = 1/z, 1 = nearest row)
export const HALL={HORIZON:33,EYE:54,CEIL:80,HALF:50,S_WALL:.34,S_NEAR:1.5,AISLE:35};
const lerp=(a,b,t)=>a+(b-a)*t;
export function hallY(s){return HALL.HORIZON+HALL.EYE*s}
export function hallSeats(ids) {
 const left=Math.ceil(ids.length/2),right=ids.length-left,perSide=Math.max(left,right);
 // front row sits back from the bottom bar (s<1) so there is clear floor between the tables and the controls
 const sFar=perSide<=2?.62:perSide<=3?.56:.46, sNear=.86;
 return ids.map((id,i)=>{
  const side=i<left?'left':'right',count=side==='left'?left:right,row=side==='left'?i:i-left;
  // rows are evenly spaced in distance (z), not in screen space, so they bunch up toward the back
  const zNear=1/sNear,zFar=1/sFar,t=count===1?.5:row/(count-1);
  const s=1/lerp(zFar,zNear,t); // row 0 = far, last row = near
  // nearer rows step a little wider so they never cover the row behind them or the player card
  const off=((perSide>=4?HALL.AISLE+6:HALL.AISLE)+6*t)*s;
  return {id,side,s:+s.toFixed(4),x:+(side==='left'?50-off:50+off).toFixed(3),y:+hallY(s).toFixed(3),z:Math.round(s*100)};
 });
}