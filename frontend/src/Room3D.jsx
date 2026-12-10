import React from 'react';
import {HALL,hallY} from './arenaLayout.js';

/* Auction hall seen from EYE LEVEL — as if you are standing at the back of the room looking toward the
   auctioneer. Everything is projected from one vanishing point on the horizon line (see HALL in
   arenaLayout.js, which the tables use too), so the floor, the side walls and the ceiling all
   converge and the room has real depth instead of being a flat backdrop.
   Pure visuals (pointer-events: none). Does not read or change any auction state. */

const {HORIZON:H,EYE,CEIL,HALF,S_WALL:SW,S_NEAR:SN}=HALL;
const yFloor=s=>H+EYE*s, yCeil=s=>H-CEIL*s, xL=s=>50-HALF*s, xR=s=>50+HALF*s;
const pts=a=>a.map(p=>p.join(',')).join(' ');
const ln={vectorEffect:'non-scaling-stroke'};

// depth stations (s = 1/distance) where wall panels / floor joints / ceiling strips sit
const BAYS=[.4,.5,.62,.8,1.05,1.4];
const RUG=17;

function Room3D() {
  const wl=xL(SW),wr=xR(SW),wt=yCeil(SW),wb=yFloor(SW);
  return (
    <div className="room3d" aria-hidden="true">
      <svg className="r3-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="r3Wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a080d"/><stop offset=".55" stopColor="#1a1420"/><stop offset="1" stopColor="#120F17"/></linearGradient>
          <radialGradient id="r3Panel" cx=".5" cy="1" r="1"><stop offset="0" stopColor="#8b5cf6" stopOpacity=".8"/><stop offset=".5" stopColor="#6f4ac5" stopOpacity=".35"/><stop offset="1" stopColor="#1a1420" stopOpacity="0"/></radialGradient>
          <linearGradient id="r3SideL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000"/><stop offset=".55" stopColor="#0d0a12"/><stop offset="1" stopColor="#2a1f45"/></linearGradient>
          <linearGradient id="r3SideR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#000"/><stop offset=".55" stopColor="#0d0a12"/><stop offset="1" stopColor="#2a1f45"/></linearGradient>
          <linearGradient id="r3Ceil" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#241a38"/><stop offset=".5" stopColor="#0a080d"/><stop offset="1" stopColor="#000"/></linearGradient>
          <linearGradient id="r3Floor" x1="0" y1={wb/100} x2="0" y2="1"><stop offset="0" stopColor="#2b2140"/><stop offset=".18" stopColor="#17111f"/><stop offset=".6" stopColor="#0c0910"/><stop offset="1" stopColor="#030205"/></linearGradient>
          <linearGradient id="r3Rug" x1="0" y1={wb/100} x2="0" y2="1"><stop offset="0" stopColor="#3b2d63"/><stop offset=".35" stopColor="#261b40"/><stop offset="1" stopColor="#120c20"/></linearGradient>
          <radialGradient id="r3Pool" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#f3eff8" stopOpacity=".34"/><stop offset=".45" stopColor="#dfd1fc" stopOpacity=".12"/><stop offset="1" stopColor="#dfd1fc" stopOpacity="0"/></radialGradient>
          <linearGradient id="r3Mirror" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d8b37a" stopOpacity=".34"/><stop offset="1" stopColor="#d8b37a" stopOpacity="0"/></linearGradient>
          <linearGradient id="r3Cove" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8b5cf6" stopOpacity="0"/><stop offset=".25" stopColor="#8b5cf6"/><stop offset=".5" stopColor="#dfd1fc"/><stop offset=".75" stopColor="#8b5cf6"/><stop offset="1" stopColor="#8b5cf6" stopOpacity="0"/></linearGradient>
        </defs>

        {/* ceiling */}
        <polygon points={pts([[wl,wt],[wr,wt],[xR(SN),yCeil(SN)],[xL(SN),yCeil(SN)]])} fill="url(#r3Ceil)"/>
        {[.36,.41,.47,.55].map(s=><line key={s} {...ln} x1={xL(s)+8*s} x2={xR(s)-8*s} y1={yCeil(s)} y2={yCeil(s)} stroke="#f3eff8" strokeOpacity={.55} strokeWidth="2" className="r3-strip"/>)}

        {/* side walls */}
        <polygon points={pts([[wl,wt],[wl,wb],[xL(SN),yFloor(SN)],[xL(SN),yCeil(SN)]])} fill="url(#r3SideL)"/>
        <polygon points={pts([[wr,wt],[wr,wb],[xR(SN),yFloor(SN)],[xR(SN),yCeil(SN)]])} fill="url(#r3SideR)"/>
        {BAYS.map(s=>[[xL(s),'l'],[xR(s),'r']].map(([x,k])=>
          <line key={k+s} {...ln} x1={x} x2={x} y1={yCeil(s)} y2={yFloor(s)} stroke="#d2bc99" strokeOpacity={.2+.25*Math.min(1,s)} strokeWidth="1.4"/>))}

        {/* back wall */}
        <rect x={wl} y={wt} width={wr-wl} height={wb-wt} fill="url(#r3Wall)"/>
        {Array.from({length:22},(_,i)=><line key={i} {...ln} x1={wl+(wr-wl)*(i+.5)/22} x2={wl+(wr-wl)*(i+.5)/22} y1={wt} y2={wb} stroke="#fff" strokeOpacity=".035" strokeWidth="1"/>)}
        <rect x={50-9.5} y={wt+(wb-wt)*.12} width="19" height={(wb-wt)*.88} fill="url(#r3Panel)" stroke="#d2bc99" strokeOpacity=".65" strokeWidth="1.2" {...ln}/>
        {[38.6,61.4].map(x=><g key={x}><rect x={x-.55} y={wt+(wb-wt)*.1} width="1.1" height={(wb-wt)*.9} fill="#1a1420" stroke="#d2bc99" strokeOpacity=".4" {...ln}/><line {...ln} x1={x} x2={x} y1={wt+(wb-wt)*.16} y2={wb-(wb-wt)*.08} stroke="#f3eff8" strokeOpacity=".7" strokeWidth="2" className="r3-glowline"/></g>)}
        <line {...ln} x1={wl} x2={wr} y1={wt+.7} y2={wt+.7} stroke="#d2bc99" strokeWidth="2.5"/>
        <line {...ln} x1={wl} x2={wr} y1={wb-.5} y2={wb-.5} stroke="#d2bc99" strokeOpacity=".85" strokeWidth="2"/>
        <rect x={wl} y={wb-1.1} width={wr-wl} height="1.1" fill="url(#r3Cove)" className="r3-glowline"/>

        {/* floor: polished, with joints that recede to the vanishing point */}
        <polygon points={pts([[wl,wb],[wr,wb],[xR(SN),yFloor(SN)],[xL(SN),yFloor(SN)]])} fill="url(#r3Floor)"/>
        {/* lights mirrored in the floor */}
        {[38.6,61.4].map(x=><rect key={x} x={x-.5} y={wb} width="1" height="9" fill="url(#r3Mirror)"/>)}
        <ellipse cx="50" cy={wb+3} rx="14" ry="5" fill="url(#r3Pool)"/>

        {/* violet velvet runway, gold-edged */}
        <polygon points={pts([[50-RUG*SW,wb],[50+RUG*SW,wb],[50+RUG*SN,yFloor(SN)],[50-RUG*SN,yFloor(SN)]])} fill="url(#r3Rug)"/>
        {[RUG,RUG-2].map((R,i)=>[-1,1].map(d=><line key={R+'_'+d} {...ln} x1={50+d*R*SW} y1={wb} x2={50+d*R*SN} y2={yFloor(SN)} stroke="#d2bc99" strokeOpacity={i?.35:.9} strokeWidth={i?1:2}/>))}
        <ellipse cx="50" cy={yFloor(.62)} rx="14" ry="6" fill="url(#r3Pool)"/>
        <ellipse cx="50" cy={yFloor(1.0)} rx="22" ry="7" fill="url(#r3Pool)" opacity=".55"/>
      </svg>
      <i className="r3-sconce l"/><i className="r3-sconce r"/>
      <i className="r3-beam a"/><i className="r3-beam b"/>
      <i className="r3-haze"/>
      <i className="r3-drape l"/><i className="r3-drape r"/>
      <i className="r3-vignette"/>
    </div>
  );
}

export default React.memo(Room3D);