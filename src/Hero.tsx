import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, ShoppingBag, MapPin, ArrowDown, Plus } from 'lucide-react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { art, flavors, whatsapp } from './catalog';
import type { Flavor } from './catalog';

gsap.registerPlugin(useGSAP);
const interval = 7;
const count = flavors.length;
const motionPreference = '(prefers-reduced-motion: reduce)';

function sceneTheme(flavor: Flavor): CSSProperties {
  return { '--tone':flavor.tone, '--light':flavor.light, '--scene-text':flavor.ink, '--accent':flavor.accent } as CSSProperties;
}

export function Logo() {
  return <span className="wordmark"><span className="wordmark-main">L’<i>Açaí</i><b>.</b></span><span className="wordmark-small">DELIVERY</span></span>;
}

export function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19.4 4.7a10 10 0 0 0-15.9 12l-1.3 4.9 5-1.3A10 10 0 0 0 19.4 4.7Z"/>
    <path d="M9 7.4c-.5-.6-1.9-.2-2 1.2-.2 2.3 3.1 5.6 5.3 6.7 1.6.8 3 .8 3.8-.5.5-.8-.4-1-1.8-1.8-.6-.3-.8.7-1.5.7-1.1-.2-2.6-1.7-3-2.5-.3-.7.8-1.1.6-1.8L9 7.4Z"/>
  </svg>;
}

function Preloader({ onReveal }: { onReveal:()=>void }) {
  const layer = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(() => {
    if (matchMedia(motionPreference).matches) return false;
    try { return !sessionStorage.getItem('lacai-intro'); } catch { return true; }
  });
  useGSAP(() => {
    if (!visible) { onReveal(); return; }
    if (!layer.current) return;
    const intro = layer.current;
    const timeline = gsap.timeline({ paused:true, onComplete:() => setVisible(false) })
      .to('.intro-copy', { opacity:0, scale:1.08, duration:.22, ease:'power3.out' }, 0)
      .to('.intro-top', { yPercent:-107, duration:.55, ease:'power4.inOut' }, 0)
      .to('.intro-bottom', { yPercent:107, duration:.55, ease:'power4.inOut' }, 0);
    gsap.from('.intro-copy', { y:18, opacity:0, duration:.35, ease:'power3.out' });
    const nodes = Array.from(document.querySelectorAll<HTMLImageElement>('.hero-scene:first-of-type [data-essential]'));
    let settled = 0;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setProgress(100);
      try { sessionStorage.setItem('lacai-intro','1'); } catch { /* Storage may be disabled. */ }
      onReveal();
      timeline.play();
    };
    const loaded = () => {
      if (finished) return;
      setProgress(Math.round(++settled / nodes.length * 100));
      if (settled === nodes.length) finish();
    };
    for (const image of nodes) {
      if (image.complete) loaded();
      else {
        image.addEventListener('load',loaded,{ once:true });
        image.addEventListener('error',loaded,{ once:true });
      }
    }
    if (!nodes.length) finish();
    const timeout = window.setTimeout(finish, 2600);
    return () => {
      window.clearTimeout(timeout);
      for (const image of nodes) {
        image.removeEventListener('load',loaded);
        image.removeEventListener('error',loaded);
      }
      gsap.killTweensOf(intro);
    };
  }, { scope:layer, dependencies:[visible], revertOnUpdate:true });
  if (!visible) return null;
  return <div className="intro" ref={layer} aria-hidden="true">
    <div className="intro-top"/><div className="intro-bottom"/>
    <div className="intro-copy"><Logo/><div className="intro-progress"><span style={{ width:progress+'%' }}/></div><span>{progress}%</span></div>
  </div>;
}

const positions = [
  {x:57,y:2,w:35,r:25,depth:6,z:1},
  {x:13,y:22,w:17,r:-20,depth:12,z:4},
  {x:75,y:27,w:21,r:22,depth:18,z:5},
  {x:71,y:72,w:24,r:20,depth:15,z:4},
  {x:9,y:67,w:23,r:-25,depth:19,z:5},
  {x:12,y:44,w:79,r:-10,depth:7,z:2},
];

function HeroScene({ flavor, first, active }: { flavor:Flavor; first:boolean; active:boolean }) {
  return <article className={`hero-scene ${first?'initial':''}`} style={sceneTheme(flavor)} aria-hidden={!active} inert={!active}>
    <div className="scene-bg"/>
    <div className="scene-inner">
      <div className="hero-copy">
        <p className="hero-tag"><span/>{flavor.tag}</p>
        <h1 aria-label={`L’Açaí Delivery — ${flavor.title.join(' ')}`}>{flavor.title.map((line,i) => <span className="hero-line" key={line}><span className={i?'highlight':''}>{line}</span></span>)}</h1>
        <p className="hero-description">{flavor.description}</p>
        <div className="hero-actions">
          <a className="btn btn-lime" href="#monte"><ShoppingBag size={17}/> Peça seu açaí</a>
          <a className="btn btn-outline" href="#sabores">Ver cardápio <ArrowDown size={16}/></a>
        </div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="art-orbit"><i/><i/><i/></div>
        <Plus className="art-spark one" strokeWidth={1}/><Plus className="art-spark two" strokeWidth={1}/>
        {flavor.fruit.map((name,index) => {
          const p=positions[index];
          return <div className={`ingredient ingredient-${index}`} key={index} data-depth={p.depth} style={{left:p.x+'%',top:p.y+'%',width:p.w+'%',zIndex:p.z}}>
            <div className="floating" style={{'--rotation':p.r+'deg','--float-height':(7+index*2)+'px','--float-duration':(3.7+index*.49)+'s','--float-delay':(-index*.52)+'s'} as CSSProperties}>
              <img src={art(name)} alt="" draggable="false" data-essential={first && index < 5 ? '' : undefined} />
            </div>
          </div>;
        })}
        <div className="cup-position" data-depth="10"><div className="hero-cup"><div className="floating" style={{'--rotation':'-11deg','--float-height':'15px','--float-duration':'5.8s'} as CSSProperties}>
          <img src={art(flavor.id)} alt="" draggable="false" fetchPriority={first?'high':'low'} data-essential={first?'':undefined}/>
          <span className="cup-brand"><Logo/></span>
        </div></div></div>
      </div>
    </div>
  </article>;
}

export function Hero() {
  const root=useRef<HTMLElement>(null);
  const bar=useRef<HTMLSpanElement>(null);
  const activeIndex=useRef(0);
  const timeline=useRef<gsap.core.Timeline | null>(null);
  const progress=useRef<gsap.core.Tween | null>(null);
  const start=useRef<{x:number;y:number}|null>(null);
  const [active,setActive]=useState(0);
  const [paused,setPaused]=useState(() => matchMedia(motionPreference).matches);
  const [hovered,setHovered]=useState(false);
  const [focused,setFocused]=useState(false);
  const [visible,setVisible]=useState(true);
  const [onscreen,setOnscreen]=useState(true);
  const [moving,setMoving]=useState(false);
  const opening=useRef(false);
  const selector=gsap.utils.selector(root);
  const { contextSafe }=useGSAP({ scope:root });
  const reveal=contextSafe(() => {
    if (opening.current) return;
    opening.current=true;
    if (activeIndex.current!==0 || matchMedia(motionPreference).matches) return;
    const first=gsap.utils.selector(selector('.hero-scene')[0]);
    timeline.current=gsap.timeline({defaults:{ease:'power3.out'}})
      .from(first('.hero-cup'),{x:96,rotation:11,opacity:0,duration:.93,clearProps:'transform,opacity'},0)
      .from(first('.ingredient .floating'),{y:22,opacity:0,duration:.64,stagger:.055,clearProps:'transform,opacity'},.12)
      .from(first('.hero-line > span'),{yPercent:105,duration:.63,stagger:.075,clearProps:'transform'},.15)
      .from(first('.hero-tag, .hero-description, .hero-actions'),{y:10,opacity:0,duration:.38,stagger:.085,clearProps:'transform,opacity'},.28);
  });
  const go=contextSafe((index:number) => {
    const previous=activeIndex.current;
    const next=(index+count)%count;
    if(next===previous) return;
    const slides=selector('.hero-scene');
    const from=slides[previous], to=slides[next];
    if (!from || !to) return;
    if(timeline.current) timeline.current.progress(1).kill();
    progress.current?.kill();
    if(bar.current) gsap.set(bar.current,{scaleX:0});
    activeIndex.current=next;
    setActive(next);
    if (matchMedia(motionPreference).matches) {
      gsap.set(slides,{visibility:'hidden',zIndex:0});
      gsap.set(to,{visibility:'visible',zIndex:2});
      setMoving(false);
      return;
    }
    setMoving(true);
    const old=gsap.utils.selector(from), incoming=gsap.utils.selector(to);
    const direction=index>=previous ? 1 : -1;
    gsap.set(from,{zIndex:1});
    gsap.set(to,{visibility:'visible',zIndex:2});
    timeline.current=gsap.timeline({onComplete:() => {
      gsap.set(from,{visibility:'hidden',zIndex:0});
      gsap.set([...old('.hero-line > span, .hero-tag, .hero-description, .hero-actions, .hero-cup, .floating')],{clearProps:'transform,opacity'});
      setMoving(false);
    }});
    timeline.current
      .to(old('.hero-line > span'),{yPercent:-115,duration:.27,stagger:.045,ease:'power3.in'},0)
      .to(old('.hero-description, .hero-tag, .hero-actions'),{opacity:0,duration:.2},0)
      .to(old('.hero-cup'),{x:-direction*95,rotation:-9,opacity:0,duration:.45,ease:'power3.in'},.06)
      .to(old('.ingredient .floating'),{y:(i:number) => i%2?50:-40,opacity:0,duration:.34,stagger:.025},.08)
      .fromTo(incoming('.scene-bg'),{clipPath:'ellipse(0% 0% at 79% 48%)'},{clipPath:'ellipse(155% 145% at 79% 48%)',duration:.72,ease:'power4.inOut'},.12)
      .fromTo(incoming('.hero-cup'),{x:direction*130,y:30,scale:.8,rotation:12,opacity:0},{x:0,y:0,scale:1,rotation:0,opacity:1,duration:.8,ease:'expo.out'},.28)
      .fromTo(incoming('.ingredient .floating'),{x:(i:number) => i%2?58:-68,y:(i:number) => i%2?-50:45,opacity:0},{x:0,y:0,opacity:1,duration:.66,stagger:.06,ease:'power3.out'},.34)
      .fromTo(incoming('.hero-line > span'),{yPercent:115},{yPercent:0,duration:.61,stagger:.065,ease:'expo.out'},.46)
      .fromTo(incoming('.hero-tag, .hero-description, .hero-actions'),{opacity:0,y:12},{opacity:1,y:0,duration:.4,stagger:.065,ease:'power3.out'},.64);
  });

  useEffect(() => {
    const handleVisibility=() => setVisible(!document.hidden);
    document.addEventListener('visibilitychange',handleVisibility);
    const observer=new IntersectionObserver(([entry]) => setOnscreen(entry.isIntersecting),{threshold:.2});
    if(root.current) observer.observe(root.current);
    const motion=matchMedia(motionPreference);
    const handleMotion=() => setPaused(motion.matches);
    motion.addEventListener('change',handleMotion);
    return () => {
      document.removeEventListener('visibilitychange',handleVisibility);
      observer.disconnect();
      motion.removeEventListener('change',handleMotion);
    };
  },[]);

  const blocked=paused || hovered || focused || !visible || !onscreen || moving;
  const goRef=useRef(go);
  goRef.current=go;
  useEffect(() => {
    if (!bar.current || moving) return;
    progress.current?.kill();
    progress.current=gsap.fromTo(bar.current,{scaleX:0},{scaleX:1,duration:interval,ease:'none',paused:true,onComplete:() => goRef.current(activeIndex.current+1)});
    return () => { progress.current?.kill(); };
  },[active,moving]);
  useEffect(() => { progress.current?.paused(blocked); },[blocked,active]);

  useGSAP(() => {
    const match=gsap.matchMedia();
    match.add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)', () => {
      const el=root.current;
      if(!el) return;
      const layers=selector('[data-depth]').map(node => ({
        node,
        depth:Number((node as HTMLElement).dataset.depth),
        x:gsap.quickTo(node,'x',{duration:.55,ease:'power3.out'}),
        y:gsap.quickTo(node,'y',{duration:.55,ease:'power3.out'}),
      }));
      let bounds: DOMRect;
      const enter=() => { bounds=el.getBoundingClientRect(); };
      const move=(event: globalThis.PointerEvent) => {
        if(!bounds) return;
        const x=(event.clientX-bounds.left)/bounds.width-.5;
        const y=(event.clientY-bounds.top)/bounds.height-.5;
        for(const p of layers) if(p.node.closest('[aria-hidden="false"]')) { p.x(x*p.depth*2); p.y(y*p.depth*2); }
      };
      const reset=() => { for(const p of layers) { p.x(0); p.y(0); } };
      el.addEventListener('pointerenter',enter);
      el.addEventListener('pointermove',move);
      el.addEventListener('pointerleave',reset);
      return () => {
        el.removeEventListener('pointerenter',enter);
        el.removeEventListener('pointermove',move);
        el.removeEventListener('pointerleave',reset);
      };
    });
    return () => match.revert();
  },{scope:root});

  function keyboard(event: KeyboardEvent<HTMLElement>) {
    if(event.key==='ArrowRight' || event.key==='ArrowLeft') {
      event.preventDefault();
      go(active+(event.key==='ArrowRight'?1:-1));
    }
  }
  function endSwipe(event: PointerEvent<HTMLElement>) {
    const origin=start.current;
    start.current=null;
    if (!origin) return;
    const dx=event.clientX-origin.x, dy=event.clientY-origin.y;
    if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.3) go(active+(dx<0?1:-1));
  }
  const flavor=flavors[active];
  useEffect(()=>{
    document.documentElement.dataset.flavor=flavor.id;
    return ()=>{delete document.documentElement.dataset.flavor;};
  },[flavor.id]);
  return <>
    <section id="inicio" className="hero" style={sceneTheme(flavor)} ref={root} aria-roledescription="carrossel" aria-label="Sabores da L’Açaí Delivery"
      data-idle={visible && onscreen} onKeyDown={keyboard}
      onFocusCapture={() => setFocused(true)} onBlurCapture={e => { if(!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
      onPointerEnter={e => { if(e.pointerType==='mouse') setHovered(true); }} onPointerLeave={() => setHovered(false)}
      onPointerDown={e => { if(e.pointerType==='touch') start.current={x:e.clientX,y:e.clientY}; }}
      onPointerUp={endSwipe} onPointerCancel={() => { start.current=null; }}>
      {flavors.map((item,index) => <HeroScene key={item.id} flavor={item} first={index===0} active={index===active}/>)}
      <div className="hero-side" aria-hidden="true"><MapPin size={13}/> ARRUDA, RECIFE</div>
      <div className="slider-deck">
        <div className="slider-arrows">
          <button type="button" className="icon-btn" aria-label="Sabor anterior" onClick={() => go(active-1)}><ChevronLeft size={20}/></button>
          <button type="button" className="icon-btn" aria-label="Próximo sabor" onClick={() => go(active+1)}><ChevronRight size={20}/></button>
        </div>
        <div className="slider-progress">
          <div><span>{String(active+1).padStart(2,'0')}</span> / 04</div><div className="progress-track"><span ref={bar}/></div>
        </div>
        <div className="slider-flavors" role="group" aria-label="Escolher sabor">
          {flavors.map((item,index) => <button key={item.id} type="button" className="flavor-tab" aria-pressed={active===index} onClick={() => go(index)}>
            <span className="tab-image" style={{background:item.card}}><img src={art(item.id+'-mini')} alt="" /></span><span>{item.name}</span>
          </button>)}
        </div>
        <button className="icon-btn play-toggle" type="button" aria-label={paused?'Reproduzir slides':'Pausar slides'} onClick={() => setPaused(p => !p)}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>
        <span className="sr-only" aria-live={paused || focused?'polite':'off'}>{flavor.name}, sabor {active+1} de 4</span>
      </div>
      <svg className="hero-wave" viewBox="0 0 1440 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 19C200 44 417 41 718 20C1000 0 1251 0 1440 23V50H0Z"/></svg>
    </section>
    <Preloader onReveal={reveal}/>
  </>;
}

export const orderLink=whatsapp('Olá! Gostaria de fazer um pedido na L’Açaí Delivery.');
