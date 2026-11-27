import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowUp, Clock3, MapPin, Menu, Plus, ShoppingBag, Truck, X } from 'lucide-react';
import { Hero, Logo, WhatsAppIcon, orderLink } from './Hero';
import { Builder, Cart, Customize, Dialog, emptyItem, useOrder } from './Order';
import type { OrderItem } from './Order';
import { art, brand, filters, flavors, money, priceByProduct, sizes, whatsapp } from './catalog';

gsap.registerPlugin(ScrollTrigger);
const nav = [['inicio','Início'],['sabores','Sabores'],['monte','Monte seu açaí'],['localizacao','Localização']] as const;

function Header({count,onCart}: {count:number; onCart:()=>void}) {
  const [open,setOpen]=useState(false);
  const [active,setActive]=useState('inicio');
  const [scrolled,setScrolled]=useState(false);
  const root=useRef<HTMLElement>(null);
  useEffect(() => {
    let frame=0;
    function update() {
      frame=0;
      setScrolled(window.scrollY>65);
      const section=[...nav].reverse().find(([id])=>(document.getElementById(id)?.getBoundingClientRect().top ?? Infinity)<window.innerHeight*.38);
      setActive(section?.[0] ?? 'inicio');
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    update();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    return ()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);cancelAnimationFrame(frame);};
  },[]);
  useGSAP(() => {
    const media=gsap.matchMedia();
    media.add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',()=>{
      const button=root.current?.querySelector<HTMLElement>('.header-order');
      if(!button)return;
      const x=gsap.quickTo(button,'x',{duration:.32,ease:'power3.out'});
      const y=gsap.quickTo(button,'y',{duration:.32,ease:'power3.out'});
      let rect:DOMRect;
      const enter=()=>{rect=button.getBoundingClientRect();};
      const move=(event:PointerEvent)=>{if(rect){x((event.clientX-rect.left-rect.width/2)*.12);y((event.clientY-rect.top-rect.height/2)*.21);}};
      const leave=()=>{x(0);y(0);};
      button.addEventListener('pointerenter',enter);
      button.addEventListener('pointermove',move);
      button.addEventListener('pointerleave',leave);
      return ()=>{button.removeEventListener('pointerenter',enter);button.removeEventListener('pointermove',move);button.removeEventListener('pointerleave',leave);};
    });
    return ()=>media.revert();
  },{scope:root});

  return <>
    <header ref={root} className={`header ${scrolled?'is-scrolled':''}`}>
      <div className="header-inner">
        <a className="brand-link" href="#inicio" aria-label="L’Açaí Delivery, início"><Logo/></a>
        <nav className="header-nav" aria-label="Menu principal">{nav.map(([id,label])=><a href={'#'+id} key={id} aria-current={active===id?'location':undefined}>{label}</a>)}</nav>
        <div className="header-actions">
          <button type="button" className="icon-btn header-bag" onClick={onCart} aria-label={`Abrir pedido, ${count} ${count===1?'item':'itens'}`}>
            <ShoppingBag size={19}/>{count>0&&<span key={count}>{count}</span>}
          </button>
          <a href={orderLink} target="_blank" rel="noopener noreferrer" className="btn btn-lime header-order"><WhatsAppIcon size={16}/> Fazer pedido</a>
          <button type="button" className="icon-btn menu-toggle" aria-label="Abrir menu" aria-haspopup="dialog" onClick={()=>setOpen(true)}><Menu size={24}/></button>
        </div>
      </div>
    </header>
    <Dialog open={open} onClose={()=>setOpen(false)} label="Menu de navegação" className="menu-dialog">
      <div className="menu-content">
        <div className="menu-top"><a className="brand-link" href="#inicio" onClick={()=>setOpen(false)} aria-label="L’Açaí Delivery, início"><Logo/></a><button className="icon-btn" type="button" aria-label="Fechar menu" onClick={()=>setOpen(false)}><X size={25}/></button></div>
        <nav aria-label="Menu principal">{nav.map(([id,label],i)=><a href={'#'+id} key={id} style={{'--order':i} as CSSProperties} aria-current={active===id?'location':undefined} onClick={()=>setOpen(false)}>{label}</a>)}</nav>
        <a href={orderLink} target="_blank" rel="noopener noreferrer" className="btn btn-lime"><WhatsAppIcon/> Fazer pedido</a>
      </div>
    </Dialog>
  </>;
}

function Showcase({onSelect}:{onSelect:(id:OrderItem['product'])=>void}) {
  const [filter,setFilter]=useState<(typeof filters)[number]>('Todos');
  const reduce=useReducedMotion();
  const matches=flavors.filter(flavor=>filter==='Todos'||flavor.groups.some(group=>group===filter));
  return <section className="showcase section-pad" id="sabores" aria-labelledby="sabores-title">
    <div className="content-width">
      <div className="section-heading show-heading">
        <div><p className="section-kicker"><span/> O cardápio</p><h2 id="sabores-title">NOSSOS <em>SABORES.</em></h2></div>
        <div><p>Seu açaí, do seu jeito.</p><a className="under-link" href={brand.menu} target="_blank" rel="noopener noreferrer">Ver cardápio da loja</a></div>
      </div>
      <div className="filters" role="group" aria-label="Filtrar sabores">{filters.map(option=><button key={option} type="button" aria-pressed={filter===option} onClick={()=>setFilter(option)}>{option}</button>)}</div>
      <p className="preview-note">Sabores, tamanhos e imagens ilustrativos. Consulte o cardápio da loja para ver opções e preços atuais.</p>
      <div className="product-grid">
        <AnimatePresence initial={false} mode="popLayout">
          {matches.map(flavor=><m.article layout={reduce?false:'position'} key={flavor.id} className="product-tile"
            style={{'--card':flavor.card,'--card-text':flavor.ink,'--card-accent':flavor.accent} as CSSProperties}
            initial={reduce?{opacity:0}:{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.24,ease:[.23,1,.32,1]}}>
            <div className="tile-media">
              <span aria-hidden="true">{flavor.name}</span><img src={art(flavor.id)} alt={`Copo ilustrativo de açaí sabor ${flavor.name.toLowerCase()}`} loading="lazy"/>
              <img src={art(flavor.fruit[4])} alt="" loading="lazy" className="tile-fruit"/>
            </div>
            <div className="tile-info"><div><h3>{flavor.name}</h3><p>{flavor.detail}</p><p className="tile-sizes">{sizes.join(' · ')}</p><p className="tile-price">{Object.values(priceByProduct[flavor.id]??{}).length? `A partir de ${money(Math.min(...Object.values(priceByProduct[flavor.id]!)))}`:'Preço a confirmar'}</p></div>
            <button type="button" className="tile-add" onClick={()=>onSelect(flavor.id)} aria-label={`Personalizar e adicionar açaí ${flavor.name}`}><Plus size={19}/> <span>Adicionar</span></button></div>
          </m.article>)}
        </AnimatePresence>
        {!matches.length && <p className="filter-empty">Consulte os combos e as promoções disponíveis no <a className="under-link" href={brand.menu} target="_blank" rel="noopener noreferrer">cardápio da loja</a>.</p>}
      </div>
    </div>
  </section>;
}

const burstIngredients = ['strawberry','banana','granola','berry','splash','strawberry-cut'];

function Experience() {
  const root=useRef<HTMLElement>(null);
  useGSAP(()=>{
    const media=gsap.matchMedia();
    media.add({
      desktop:'(min-width:900px) and (prefers-reduced-motion:no-preference)',
      mobile:'(max-width:899px) and (prefers-reduced-motion:no-preference)',
    }, context=>{
      const desktop=!!context.conditions?.desktop;
      const section=root.current;
      if(!section)return;
      const select=gsap.utils.selector(section);
      const moment=gsap.timeline({scrollTrigger:{trigger:section,start:desktop?'top top':'top 86%',end:desktop?'+=82%':'bottom 86%',pin:desktop,scrub:.48,anticipatePin:1}});
      moment.fromTo(select('.bowl'),{scale:.68,y:desktop?105:30},{scale:1,y:0,duration:2.6,ease:'none'},0);
      select('.burst-fruit').forEach((fruit,i)=>moment.fromTo(fruit,{xPercent:i%2?-135:135,yPercent:i<2?-70:100,scale:.52,opacity:0},{xPercent:0,yPercent:0,scale:1,opacity:1,duration:1.5,ease:'power2.out'},.43+i*.44));
      moment.fromTo(select('.burst-title'),{y:40,opacity:.15},{y:0,opacity:1,duration:1.4,ease:'power2.out'},2);
      moment.fromTo(select('.burst-copy .btn'),{y:15,opacity:.15},{y:0,opacity:1,duration:1,ease:'power2.out'},2.65);
      moment.to(select('.bowl'),{scale:1.08,duration:1,ease:'power1.inOut'},3.1);
    });
    return ()=>media.revert();
  },{scope:root});
  return <section className="experience" ref={root} aria-labelledby="experience-title">
    <div className="burst-art"><div className="burst-rings"/>
      {burstIngredients.map((name,index)=><img className={`burst-fruit f-${index}`} key={name} src={art(name)} alt="" loading="lazy"/>)}
      <img className="bowl" src={art('bowl')} alt="Tigela ilustrativa de açaí com frutas e granola" loading="lazy"/>
    </div>
    <div className="burst-copy"><p className="section-kicker"><span/> Monte do seu jeito</p><h2 className="burst-title" id="experience-title">CADA COLHER,<br/><em>UMA EXPERIÊNCIA.</em></h2><a className="btn btn-lime" href="#monte">Monte seu açaí <ArrowDown size={17}/></a></div>
  </section>;
}

function Marquee(){
  const ref=useRef<HTMLDivElement>(null);
  const [viewport,setViewport]=useState(false);
  const [paused,setPaused]=useState(false);
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setViewport(entry.isIntersecting));
    if(ref.current)observer.observe(ref.current);
    return ()=>observer.disconnect();
  },[]);
  const copy=['AÇAÍ','CREMOSO','GELADO','INTENSO','IRRESISTÍVEL'];
  return <div className="marquee" ref={ref}>
    <div className="marquee-track" data-playing={viewport && !paused}>
      {[0,1].map(n=><div className="marquee-row" key={n} aria-hidden={n===1}>{copy.map(word=><span key={word}>{word}<i aria-hidden="true">✳</i></span>)}</div>)}
    </div>
    <button type="button" className="marquee-pause" aria-pressed={paused} onClick={()=>setPaused(p=>!p)}>{paused?'Retomar faixa':'Pausar faixa'}</button>
  </div>;
}

function Promo(){
  return <section className="promo">
    <div className="content-width promo-inner">
      <div><p className="section-kicker"><span/> L’Açaí Delivery</p><h2>O SABOR QUE<br/>FALTAVA <em>NO SEU DIA.</em></h2><a className="btn btn-dark" href={orderLink} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/> Pedir pelo WhatsApp</a></div>
      <div className="promo-art" aria-hidden="true"><img className="promo-cup" src={art('morango')} alt="" loading="lazy"/><img className="promo-strawberry" src={art('strawberry-cut')} alt="" loading="lazy"/></div>
    </div>
  </section>;
}

function Location(){
  return <section className="location section-pad" id="localizacao" aria-labelledby="location-title">
    <div className="content-width location-layout">
      <div><p className="section-kicker"><span/> Onde atendemos</p><h2 id="location-title">AÇAÍ NO<br/><em>RECIFE.</em></h2><p>Fale com a loja para confirmar se entregamos no seu bairro.</p><a className="btn btn-lime" href={whatsapp('Olá! A L’Açaí Delivery entrega no meu bairro?')} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/> Consultar entrega</a></div>
      <dl className="location-list">
        <div><dt><MapPin size={21}/> Localização</dt><dd>{brand.location}<a className="under-link" href={brand.maps} target="_blank" rel="noopener noreferrer">Ver o bairro no mapa</a></dd></div>
        <div><dt><Clock3 size={21}/> Horário de atendimento</dt>
          {brand.publishedHours
            ? <dd>{brand.publishedHours}<small>Confirme o horário pelo WhatsApp.</small></dd>
            : <dd>Consulte o horário com a loja pelo WhatsApp.</dd>}
        </div>
        <div><dt><Truck size={21}/> Entrega pela Brendi</dt><dd>{brand.courierEstimate} · pedido mínimo de {money(brand.minimumCents)}<small>Consulte taxas e retirada com a loja.</small></dd></div>
      </dl>
    </div>
  </section>;
}

function Footer(){
  return <footer className="footer"><div className="content-width">
    <div className="footer-main">
      <a href="#inicio" aria-label="L’Açaí Delivery, início" className="footer-brand"><Logo/></a>
      <div><h2>Pedidos</h2><a href={orderLink} target="_blank" rel="noopener noreferrer">{brand.displayPhone}</a><a href={brand.menu} target="_blank" rel="noopener noreferrer">Cardápio Brendi</a><a href={brand.profile} target="_blank" rel="noopener noreferrer">Redes da loja</a></div>
      <div><h2>Apps de entrega</h2><a href={brand.ifood} target="_blank" rel="noopener noreferrer">iFood</a><a href={brand.food99} target="_blank" rel="noopener noreferrer">99Food</a><a href={brand.rappi} target="_blank" rel="noopener noreferrer">Rappi</a></div>
      <a href="#inicio" className="icon-btn back-top" aria-label="Voltar ao topo"><ArrowUp size={21}/></a>
    </div>
    <div className="footer-foot"><span>L’Açaí Delivery / Açaí & Lanches</span><span>{brand.location}</span></div>
  </div></footer>;
}

export default function App() {
  const {items,setItems,save}=useOrder();
  const [cartOpen,setCartOpen]=useState(false);
  const [editing,setEditing]=useState<OrderItem|null>(null);
  const [draft,setDraft]=useState(()=>emptyItem());
  const [announced,setAnnounced]=useState('');
  const [confirmation,setConfirmation]=useState(0);
  const announcementTimer=useRef<number>(0);
  const count=items.reduce((sum,item)=>sum+item.quantity,0);
  useEffect(()=>()=>window.clearTimeout(announcementTimer.current),[]);
  useGSAP(()=>{
    const media=gsap.matchMedia();
    media.add('(min-width:900px) and (pointer:fine) and (prefers-reduced-motion:no-preference)',()=>{
      const lenis=new Lenis({anchors:{offset:-74},allowNestedScroll:true,lerp:.12});
      lenis.on('scroll',ScrollTrigger.update);
      const update=(time:number)=>lenis.raf(time*1000);
      gsap.ticker.add(update);
      return ()=>{gsap.ticker.remove(update);lenis.destroy();};
    });
    return ()=>media.revert();
  });

  function select(product:OrderItem['product']) {
    setDraft(emptyItem(product));
    window.location.hash='monte';
  }
  function added(item:OrderItem) {
    save(item);
    setDraft(emptyItem());
    setConfirmation(n=>n+1);
    setAnnounced('Açaí adicionado ao pedido.');
    window.clearTimeout(announcementTimer.current);
    announcementTimer.current=window.setTimeout(()=>setAnnounced(''),3700);
  }
  function closeEdit() { setEditing(null);setCartOpen(true); }

  return <>
    <a className="skip-link" href="#sabores">Pular para o conteúdo</a>
    <Header count={count} onCart={()=>setCartOpen(true)}/>
    <main>
      <Hero/>
      <Showcase onSelect={select}/>
      <Experience/>
      <Marquee/>
      <section className="build-section section-pad" id="monte" aria-labelledby="builder-title">
        <div className="content-width">
          <div className="section-heading"><div><p className="section-kicker"><span/> Personalize seu pedido</p><h2 id="builder-title">MONTE <em>SEU AÇAÍ.</em></h2></div><p>Escolha o tamanho, a base e seus acompanhamentos favoritos. A loja confirma as opções e os preços pelo WhatsApp.</p></div>
          <Builder key={draft.id} initial={draft} editing={false} onSave={added} onCancel={()=>setDraft(emptyItem())}/>
        </div>
      </section>
      <Promo/>
      <Location/>
    </main>
    <Footer/>
    <button type="button" className="mobile-order btn btn-lime" onClick={()=>setCartOpen(true)}><ShoppingBag size={18}/> Ver meu pedido <span aria-label={`${count} itens`}>{count}</span></button>
    <div className="order-announcement" role="status">{announced && <div key={confirmation}><span>{announced}</span><button type="button" className="text-btn" onClick={()=>{setCartOpen(true);setAnnounced('');}}>Ver pedido</button></div>}</div>
    <Cart open={cartOpen} items={items} onClose={()=>setCartOpen(false)}
      onEdit={item=>{setCartOpen(false);setEditing(item);}}
      onQuantity={(id,quantity)=>setItems(current=>current.map(item=>item.id===id?{...item,quantity}:item))}
      onRemove={id=>setItems(current=>current.filter(item=>item.id!==id))}
      onClear={()=>setItems([])}/>
    <Customize item={editing} onClose={closeEdit} onSave={item=>{save(item);closeEdit();}}/>
  </>;
}
