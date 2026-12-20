import React, {useEffect,useRef} from 'react';
import testimonials from './testimonials.js';

function Atmosphere(){
 const canvas=useRef(null);
 useEffect(()=>{
  let disposed=false, timer;const el=canvas.current,ctx=el.getContext('2d');
  Promise.all([fetch('https://assets.21st.dev/42nd/studio/2c9c93c9c986466055d8022934244843b47a8c08d9129942b187db914801a96e/assets/community-ascii.json').then(r=>r.json()),document.fonts.load('8px RobotoMono')]).then(([frames])=>{
   if(disposed)return;
   ctx.font='8px RobotoMono, monospace';
   const rows=frames[0].split('\n');const width=Math.max(...rows.map(r=>r.length))*ctx.measureText('X').width;
   const ratio=window.devicePixelRatio||1;el.width=width*ratio;el.height=510*ratio;el.style.width=width+'px';el.style.height='510px';ctx.scale(ratio,ratio);
   let frame=0;const draw=()=>{ctx.clearRect(0,0,width,510);ctx.font='8px RobotoMono, monospace';ctx.fillStyle='rgba(0,0,0,.2)';ctx.textBaseline='top';frames[frame].split('\n').forEach((line,y)=>ctx.fillText(line,0,y*10));frame=(frame+1)%frames.length};
   draw();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>{if(!document.hidden)draw()},80);
  });return()=>{disposed=true;clearInterval(timer)};
 },[]);
 return <div className="atmosphere"><canvas width="1110" height="510" ref={canvas}/></div>
}
function Arrow(){return <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><path d="M25.2 22.7V14.8m0 0h-7.9m7.9 0L15 25" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/></svg>}
function Card({item,duplicate=false}){return <a className="card" inert={duplicate} aria-hidden={duplicate||undefined} tabIndex={duplicate?-1:undefined} href={item.href} target="_blank" rel="noopener noreferrer"><i className="edge"/><div className="person"><img src={item.image} alt=""/><div className="identity"><div className="name">{item.name}</div><div className="handle">{item.handle}</div></div><span className="arrow"><Arrow/></span></div><div className="quote" dangerouslySetInnerHTML={{__html:item.quote}}/></a>}
function Ticker({items,reverse=false}){const track=useRef(null);useEffect(()=>{let node=track.current;let size=node.scrollWidth/2;let animation=node.animate([{transform:`translateX(${reverse?-size:0}px)`},{transform:`translateX(${reverse?0:-size}px)`}],{duration:size/32.25*1000,iterations:Infinity,easing:'linear'});let tween;const rate=(target)=>{cancelAnimationFrame(tween);const initial=animation.playbackRate,start=performance.now();const tick=(now)=>{const progress=Math.min(1,(now-start)/400);animation.playbackRate=initial+(target-initial)*(1-Math.pow(1-progress,3));if(progress<1)tween=requestAnimationFrame(tick)};tween=requestAnimationFrame(tick)};let pause=()=>rate(0),resume=()=>rate(1);node.parentElement.addEventListener('mouseenter',pause);node.parentElement.addEventListener('mouseleave',resume);return()=>{cancelAnimationFrame(tween);animation.cancel();node.parentElement?.removeEventListener('mouseenter',pause);node.parentElement?.removeEventListener('mouseleave',resume)}},[reverse]);return <div className="ticker"><div ref={track} className="track">{[...items,...items].map((item,i)=><Card item={item} duplicate={i>=items.length} key={i}/>)}</div></div>}
export default function App(){return <main><div className="section-marker"><div className="marker-inner"><div className="marker-left"><span className="tick"/><span className="counter">[ <b>06</b> / 07 ]</span><span>·</span><span className="marker-title">TESTIMONIALS</span></div></div></div><section className="community-body"><header className="intro"><Atmosphere/><div className="intro-inner"><div className="badge"><span className="slashes">//</span><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 2.5c-5.3 0-8.75 2.7-8.75 7.5 0 1.2.6 2.8 1 3.6.3.9-.1 1.8-.9 2.8 1.4.7 2.9.2 4.3-.7 1.4.6 2.9.8 4.3.8 5.3 0 8.75-2.7 8.75-7.5S15.3 2.5 10 2.5Z"/></svg><span>Community</span><span className="slashes back">//</span></div><div className="headline"><h1>People love<br/>building with <span>Firecrawl</span></h1><p>Discover why developers choose Firecrawl every day.</p></div></div></header><div className="testimonials"><Ticker items={testimonials.slice(0,8)}/><Ticker items={testimonials.slice(8)} reverse/></div></section></main>}
