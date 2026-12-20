import React, {useEffect, useRef, useState} from 'react';
import icons from './icons.json';
const actions = [
 ['Navigate','Navigate to a new URL before scraping.'],
 ['Click','Click on an element to interact with it.'],
 ['Type','Type text into an input field.'],
 ['Wait','Wait for a specific amount of time before continuing.'],
 ['Scroll','Scroll certain amount of pixels.'],
 ['Press','Press a key on the keyboard.'],
 ['Screenshot','Take a screenshot of the current page.'],
 ['Scrape','Finalize with scraping.']
];
function Icon({name}) {return <span className="icon" aria-hidden="true" dangerouslySetInnerHTML={{__html:icons[name]}}/>}
// The incoming probe accelerates along the same cubic timing curve on each pass.
function approach(t){let lo=0,hi=1;for(let i=0;i<16;i++){let p=(lo+hi)/2;if(1-Math.pow(1-p,3)<t)lo=p;else hi=p;}let p=(lo+hi)/2;return 2.1*(1-p)*p*p+p*p*p;}
function Coverage(){
 const [step,setStep]=useState(0);const probe=useRef(null);const card=useRef(null);const canvas=useRef(null);const active=useRef(false);
 useEffect(()=>{let id,start=performance.now(),direction=3,previous=-1;const vectors=[[0,-300],[300,0],[0,300],[-300,0]];
 const frame=now=>{let t=now-start;if(t>=3000){start=now;t=0;const choices=[0,1,2,3].filter(n=>n!==direction);direction=choices[Math.floor(Math.random()*3)];}
 const progress=approach(Math.min(t/1000,1));let current=t<1000?Math.floor(progress*300/40)+1:Math.max(0,8-Math.floor((t-1000)/50));
 if(current!==previous){setStep(current);previous=current;}active.current=current>=4;
 const [x,y]=vectors[direction];if(probe.current){probe.current.querySelector('.streak').style.width=(96*(1-Math.max(0,Math.min(1,(t-800)/500))))+'px';}if(probe.current)probe.current.style.transform=`translate(${x*(1-progress)}px, ${y*(1-progress)}px) rotate(${[90,180,270,0][direction]}deg)`;
 if(card.current){const p=(t-1000)/500;card.current.style.scale=p>=0&&p<=1?1+Math.sin(p*Math.PI)*.01:1;}
 id=requestAnimationFrame(frame);};id=requestAnimationFrame(frame);return()=>cancelAnimationFrame(id);},[]);
 useEffect(()=>{let frames=[],n=0;let disposed=false;Promise.all([fetch('https://assets.21st.dev/42nd/studio/2f91178d9b9d6e97b4cec31d450abcbfcc7a6d76e98700bc230a5d445db78c26/assets/coverage-frames.json').then(r=>r.json()),document.fonts.load('8px "Roboto Mono"')]).then(([f])=>{if(!disposed)frames=f;});const ctx=canvas.current.getContext('2d');const tick=setInterval(()=>{ctx.clearRect(0,0,308,320);if(!frames.length)return;ctx.font='8px "Roboto Mono"';ctx.fillStyle='#FA5D19';ctx.textBaseline='top';frames[n++%frames.length].split('\n').forEach((line,i)=>ctx.fillText(line,0,i*10));},60);return()=>{disposed=true;clearInterval(tick)};},[]);
 return <div className="coverage-art" aria-label="Animated enhanced web coverage"><div className="art-clip">
 <canvas className={'particles '+(step>=4?'visible':'')} ref={canvas} width="308" height="320"/>
 {[600,520,440,360,280,200,120].map((size,i)=><div className={'ring '+(step>i?'disabled':'')} key={i} style={{width:size+(step>i?20:0),height:size+(step>i?20:0)}}>{i>0&&i<5&&<div className="orbit" style={{animationDelay:`${-15*i*.0625}s`}}>{[0,1,2,3].map((n)=><div className={'satellite satellite-'+n} key={n}><div className="counter-orbit" style={{animationDelay:`${-15*i*.0625}s`}}><Icon name={['Globe','Fingerprint','Mouse','Check'][(n+i-1)%4]}/></div></div>)}</div>}</div>)}
 <div className="probe-center"><div className="probe" ref={probe}><div className="streak"/><img src="https://assets.21st.dev/42nd/studio/2f91178d9b9d6e97b4cec31d450abcbfcc7a6d76e98700bc230a5d445db78c26/assets/fire.svg" alt=""/></div></div>
 <div className="browser-card" ref={card}><div className="card-toolbar"><i/><span><b/><b/></span><em/></div><div className="card-line"/><div className="card-line short"/></div>
 </div></div>
}
function ActionTile({name,tip}){
 const [hover,setHover]=useState(false);
 const tooltip=useRef(null), appeared=useRef(false);
 useEffect(()=>{
  if(!hover&&!appeared.current)return;
  appeared.current=true;
  const element=tooltip.current;
  // Damped spring: mass 1, stiffness 160, damping 13.
  const decay=6.5,frequency=Math.sqrt(160-decay*decay);
  const keys=Array.from({length:91},(_,i)=>{
   const time=i/60;
   const residual=Math.exp(-decay*time)*(Math.cos(frequency*time)+decay/frequency*Math.sin(frequency*time));
   const y=hover?16*residual:-16*(1-residual);
   const opacity=Math.max(0,Math.min(1,hover?1-residual:residual));
   const blur=4*(hover?1-Math.min(1,time/.4):Math.min(1,time/.4));
   return {transform:`translate(-50%,${y}px)`,opacity,filter:`blur(${blur}px)`};
  });
  element.style.visibility='visible';
  const animation=element.animate(keys,{duration:1500,fill:'forwards'});
  animation.onfinish=()=>{if(!hover)element.style.visibility='hidden';};
  return()=>animation.cancel();
 },[hover]);
 return <button type="button" className="action" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocus={()=>setHover(true)} onBlur={()=>setHover(false)} aria-label={name} aria-describedby={'tip-'+name}><div className="action-pill"><Icon name={name}/></div><span className="action-label">{name}</span><span ref={tooltip} role="tooltip" id={'tip-'+name} className={'tooltip '+(hover?'show':'')}>{tip}</span></button>
}
export default function App(){return <main><section className="feature-section" aria-label="Enhanced coverage and page actions"><article className="feature coverage"><header className="feature-copy"><div className="eyebrow"><Icon name="Coverage"/>Advanced web coverage</div><p><strong>Enhanced mode.</strong> Reaches every corner of the web with comprehensive coverage and high reliability.</p></header><Coverage/></article><div className="gutter" aria-hidden="true"/><article className="feature pages"><header className="feature-copy"><div className="eyebrow"><Icon name="Actions"/>Interact with pages</div><p><strong>Actions.</strong> Click, scroll, write, wait, press and more — interact with any page.</p></header><div className="actions-art"><div className="address-bar"><div className="traffic"><i/><i/><i/></div><div className="address"><i/>https://example.com</div></div><div className="action-grid">{actions.map(([name,tip])=><ActionTile key={name} name={name} tip={tip}/>)}{[25,50,75].map(p=><svg key={p} className="junction" style={{left:`calc(${p}% - 10.5px)`,top:p===75?'calc(25% - 10px)':'calc(50% - 10px)'}} width="22" height="21" viewBox="0 0 22 21"><path d="M10.5 4C10.5 7.31371 7.81371 10 4.5 10H.5V11H4.5C7.81371 11 10.5 13.6863 10.5 17V21H11.5V17C11.5 13.6863 14.1863 11 17.5 11H21.5V10H17.5C14.1863 10 11.5 7.31371 11.5 4V0H10.5V4Z" fill="#ededed"/></svg>)}</div></div></article></section></main>}
