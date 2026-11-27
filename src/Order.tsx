import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Trash2, X, Pencil } from 'lucide-react';
import { art, bases, brand, extrasLimit, flavors, ingredientArt, ingredientGroups, money, paidExtras, priceByProduct, sizes, whatsapp } from './catalog';
import type { FlavorId, Size } from './catalog';
import { WhatsAppIcon } from './Hero';

export type OrderItem = {
  id:string;
  product:FlavorId | 'custom';
  size:Size;
  base:string;
  extras:string[];
  quantity:number;
};

export const productName = (item:OrderItem) => item.product==='custom'?'Açaí personalizado':`Açaí ${flavors.find(flavor=>flavor.id===item.product)?.name}`;
const cartKey = 'lacai-order-v1';
const allExtras = ingredientGroups.flatMap(group => [...group.options]);
const maxQuantity=30;

export function changeQuantity(value:number, change:number) {
  return Math.max(1, Math.min(maxQuantity,value+change));
}
export function emptyItem(product:OrderItem['product']='custom'):OrderItem {
  const index=flavors.findIndex(flavor => flavor.id===product);
  return {id:crypto.randomUUID(),product,size:'500 ml',base:bases[Math.max(0,index)],extras:[],quantity:1};
}
function sanitizeItem(value:unknown):value is OrderItem {
  if(!value || typeof value!=='object') return false;
  const item=value as OrderItem;
  return typeof item.id==='string' && (item.product==='custom'||flavors.some(flavor=>flavor.id===item.product)) &&
    sizes.includes(item.size) && bases.some(base=>base===item.base) && Array.isArray(item.extras) &&
    item.extras.length<=extrasLimit && new Set(item.extras).size===item.extras.length && item.extras.every(extra=>allExtras.some(name=>name===extra)) &&
    Number.isInteger(item.quantity) && item.quantity>=1 && item.quantity<=maxQuantity;
}
export function useOrder() {
  const [items,setItems]=useState<OrderItem[]>(() => {
    try {
      const saved:unknown=JSON.parse(localStorage.getItem(cartKey) || '[]');
      return Array.isArray(saved)?saved.filter(sanitizeItem):[];
    } catch { return []; }
  });
  useEffect(() => {
    try { localStorage.setItem(cartKey,JSON.stringify(items)); } catch { /* The order remains usable in memory. */ }
  },[items]);
  function save(item:OrderItem) {
    setItems(current => current.some(existing=>existing.id===item.id)?current.map(existing=>existing.id===item.id?item:existing):[...current,item]);
  }
  return { items, setItems, save };
}
function price(item:OrderItem):number | null {
  const base=priceByProduct[item.product]?.[item.size];
  if(base===undefined || item.extras.some(extra=>paidExtras[extra]===null)) return null;
  return item.quantity * (base+item.extras.reduce((sum,extra)=>sum+(paidExtras[extra]??0),0));
}
const priceText = (value:number | null) => value===null?'A confirmar':money(value);
const priceSum = (items:OrderItem[]) => items.some(item=>price(item)===null)?null:items.reduce((sum,item)=>sum+(price(item)??0),0);

function Quantity({ value,onChange,label }: { value:number; onChange:(quantity:number)=>void; label:string }) {
  return <div className="quantity" role="group" aria-label={label}>
    <button type="button" disabled={value<=1} aria-label={`Diminuir ${label.toLowerCase()}`} onClick={()=>onChange(changeQuantity(value,-1))}><Minus size={16}/></button>
    <output aria-live="polite">{value}</output>
    <button type="button" disabled={value>=maxQuantity} aria-label={`Aumentar ${label.toLowerCase()}`} onClick={()=>onChange(changeQuantity(value,1))}><Plus size={16}/></button>
  </div>;
}

export function Builder({ initial, editing, onSave, onCancel }: {initial:OrderItem; editing:boolean; onSave:(item:OrderItem)=>void; onCancel:()=>void}) {
  const [item,setItem]=useState(initial);
  const [notice,setNotice]=useState('');
  const reduce=useReducedMotion();
  const displayedExtras=item.extras.filter(extra=>ingredientArt[extra]);
  const baseArt=flavors[bases.findIndex(base=>base===item.base)]?.id ?? 'original';

  function toggle(extra:string) {
    if(item.extras.includes(extra)){
      setItem({...item,extras:item.extras.filter(value=>value!==extra)});
      setNotice('');
    } else if(item.extras.length<extrasLimit) {
      setItem({...item,extras:[...item.extras,extra]});
      setNotice('');
    } else {
      setNotice(`Você pode escolher até ${extrasLimit} opções. Remova uma opção para escolher outra.`);
    }
  }

  return <div className="builder-layout">
    <div className="builder-visual">
      <div className="builder-orbit" aria-hidden="true"/>
      <div className="builder-product"><img src={art(baseArt)} alt="Imagem ilustrativa de um copo de açaí" loading="lazy"/></div>
      <AnimatePresence initial={false}>
        {displayedExtras.map((extra,index) => <m.img key={extra} className={`builder-extra extra-slot-${index}`} src={art(ingredientArt[extra])} alt=""
          initial={reduce?{opacity:0}:{opacity:0,scale:.92,y:20}} animate={{opacity:1,scale:1,y:0}} exit={reduce?{opacity:0}:{opacity:0,y:-10}}
          transition={{duration:.22,ease:[.23,1,.32,1]}} />)}
      </AnimatePresence>
      <span className="builder-caption">Imagem ilustrativa</span>
    </div>
    <form className="builder-form" onSubmit={event=>{event.preventDefault();onSave(item);}}>
      {item.product!=='custom' && <p className="builder-product-label">{productName(item)}</p>}
      <fieldset><legend>Tamanho</legend><div className="option-row">
        {sizes.map(size=><label className="option" key={size}><input type="radio" name="volume" checked={item.size===size} value={size} onChange={()=>setItem({...item,size})}/><span>{size}</span></label>)}
      </div></fieldset>
      <label className="field"><span>Base</span><select value={item.base} onChange={event=>setItem({...item,base:event.target.value})}>
        {bases.map(base=><option key={base}>{base}</option>)}
      </select></label>
      <div className="extra-heading"><span>Escolha até {extrasLimit} opções</span><span aria-live="polite">{item.extras.length}/{extrasLimit}</span></div>
      <div className="extra-groups">
        {ingredientGroups.map(group=><fieldset key={group.name}><legend>{group.name}</legend><div className="option-row">
          {group.options.map(extra=><label className="option option-check" key={extra}><input type="checkbox" checked={item.extras.includes(extra)} onChange={()=>toggle(extra)} />
            <span>{item.extras.includes(extra)?<Check size={13}/>:<Plus size={13}/>} {extra}{extra in paidExtras?(paidExtras[extra]===null?' · adicional':` · ${money(paidExtras[extra]!)}`):''}</span></label>)}
        </div></fieldset>)}
      </div>
      {notice && <p className="field-notice" role="status">{notice}</p>}
      <div className="builder-summary">
        <div><strong>{item.size} · {item.base}</strong><p>{item.extras.length?item.extras.join(', '):'Sem acompanhamentos'}</p></div>
        <Quantity value={item.quantity} onChange={quantity=>setItem({...item,quantity})} label="Quantidade"/>
      </div>
      <div className="builder-total"><span>Subtotal</span><strong aria-live="polite">{priceText(price(item))}</strong></div>
      <button type="submit" className="btn btn-lime w-full"><ShoppingBag size={18}/> {editing?'Salvar alterações':'Adicionar ao pedido'}</button>
      {editing && <button type="button" className="text-btn" onClick={onCancel}>Cancelar alterações</button>}
    </form>
  </div>;
}

export function Dialog({ open, onClose, label, className, children }: {open:boolean; onClose:()=>void; label:string; className:string; children:ReactNode}) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog=ref.current;
    if(!dialog) return;
    if(open && !dialog.open) dialog.showModal();
    else if(!open && dialog.open) dialog.close();
  },[open]);
  return <dialog ref={ref} className={className} aria-label={label} onCancel={event=>{event.preventDefault();onClose();}}
    onClick={event=>{if(event.target===event.currentTarget)onClose();}}>
    {open && children}
  </dialog>;
}

export function Cart({open, items, onClose, onEdit, onQuantity, onRemove, onClear}: {
  open:boolean;
  items:OrderItem[];
  onClose:()=>void;
  onEdit:(item:OrderItem)=>void;
  onQuantity:(id:string,quantity:number)=>void;
  onRemove:(id:string)=>void;
  onClear:()=>void;
}) {
  const [method,setMethod]=useState('Entrega');
  const [details,setDetails]=useState({name:'',address:'',notes:''});
  const [confirmClear,setConfirmClear]=useState(false);
  const subtotal=priceSum(items);
  const fee=method==='Retirada'?0:brand.deliveryFeeCents;
  const total=subtotal===null || fee===null?null:subtotal+fee;
  const below=method==='Entrega' && subtotal!==null && subtotal<brand.minimumCents;
  function send(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(!items.length || below) return;
    const fields=new FormData(event.currentTarget);
    const name=String(fields.get('name')??'').trim();
    const address=String(fields.get('address')??'').trim();
    if(!name || (method==='Entrega' && !address)) {
      const field=event.currentTarget.elements.namedItem(!name?'name':'address') as HTMLInputElement;
      setDetails(current=>({...current,[!name?'name':'address']:''}));
      field.value='';
      field.reportValidity();
      return;
    }
    const notes=String(fields.get('notes')??'').trim();
    const products=items.map(item=>{
      const included=item.extras.filter(extra=>!(extra in paidExtras));
      const paid=item.extras.filter(extra=>extra in paidExtras);
      return [
        `• ${item.quantity}× ${productName(item)} (${item.size})`,
        `  Base: ${item.base}`,
        included.length?`  Acompanhamentos: ${included.join(', ')}`:'',
        paid.length?`  Adicionais: ${paid.join(', ')}`:'',
        `  Valor: ${priceText(price(item))}`,
      ].filter(Boolean).join('\n');
    });
    const message=[
      `PEDIDO PARA CONFIRMAR — ${brand.name}`,
      `Cliente: ${name}`,
      `Modalidade: ${method}${method==='Retirada'?' (sujeita à confirmação)':''}`,
      address?`Endereço: ${address}`:'',
      '',
      ...products,
      '',
      `Subtotal: ${priceText(subtotal)}`,
      method==='Entrega'?`Taxa de entrega: ${priceText(fee)}`:'',
      `Total: ${priceText(total)}`,
      notes?`Observações: ${notes}`:'',
      '',
      'Pode confirmar as opções disponíveis e o valor final, por favor?',
    ].filter((line,index,array)=>line || array[index-1]).join('\n');
    window.open(whatsapp(message),'_blank','noopener,noreferrer');
  }

  return <Dialog open={open} onClose={()=>{setConfirmClear(false);onClose();}} label="Seu pedido" className="cart-dialog">
    <div className="cart-panel">
      <header className="cart-head"><h2>Seu pedido<span>.</span></h2><button type="button" className="icon-btn" aria-label="Fechar pedido" onClick={()=>{setConfirmClear(false);onClose();}}><X/></button></header>
      {items.length===0?<div className="empty-cart"><ShoppingBag size={40} strokeWidth={1.3}/><p>Seu pedido está vazio.</p><a href="#sabores" className="btn btn-lime" onClick={onClose}>Explorar sabores</a></div>:
        <form className="cart-form" onSubmit={send}>
          <ul className="cart-items">{items.map(item=><li key={item.id} className="cart-item">
            <img src={art((item.product==='custom'?'original':item.product)+'-mini')} alt="" />
            <div className="cart-item-copy"><strong>{productName(item)}</strong><p>{item.size} · {item.base}</p>{item.extras.length>0 && <p>{item.extras.join(', ')}</p>}
              <button type="button" className="text-btn" onClick={()=>onEdit(item)}><Pencil size={13}/> Editar</button>
            </div>
            <div className="cart-item-controls"><button type="button" className="icon-btn" aria-label={`Remover ${productName(item)}`} onClick={()=>onRemove(item.id)}><Trash2 size={16}/></button>
              <Quantity value={item.quantity} onChange={quantity=>onQuantity(item.id,quantity)} label={`Quantidade de ${productName(item)}`}/>
            </div>
          </li>)}</ul>
          {confirmClear?<div className="clear-row"><span>Remover todos os itens?</span><button type="button" className="text-btn" onClick={()=>{onClear();setConfirmClear(false);}}>Sim, limpar</button><button type="button" className="text-btn" onClick={()=>setConfirmClear(false)}>Cancelar</button></div>:<button type="button" className="text-btn clear-btn" onClick={()=>setConfirmClear(true)}>Limpar pedido</button>}
          <div className="cart-details">
            <fieldset><legend>Como você quer receber?</legend><div className="option-row">
              {['Entrega','Retirada'].map(option=><label className="option" key={option}><input type="radio" name="method" value={option} checked={method===option} onChange={()=>setMethod(option)}/><span>{option}</span></label>)}
            </div></fieldset>
            {method==='Retirada' && <p className="field-notice">Confirme com a loja se há retirada e o endereço atual.</p>}
            <label className="field"><span>Seu nome</span><input name="name" value={details.name} onChange={event=>setDetails({...details,name:event.target.value})} autoComplete="name" required maxLength={70} placeholder="Nome completo"/></label>
            {method==='Entrega' && <label className="field"><span>Endereço de entrega</span><input name="address" value={details.address} onChange={event=>setDetails({...details,address:event.target.value})} autoComplete="street-address" required maxLength={180} placeholder="Rua, número e bairro"/></label>}
            <label className="field"><span>Observações <small>(opcional)</small></span><textarea name="notes" value={details.notes} onChange={event=>setDetails({...details,notes:event.target.value})} rows={2} maxLength={240} placeholder="Algum detalhe para o pedido?"/></label>
          </div>
          <dl className="cart-totals"><div><dt>Subtotal</dt><dd>{priceText(subtotal)}</dd></div>{method==='Entrega'&&<div><dt>Entrega</dt><dd>{priceText(fee)}</dd></div>}<div><dt>Total</dt><dd>{priceText(total)}</dd></div></dl>
          {below && <p className="field-notice">O pedido mínimo para entrega é {money(brand.minimumCents)}.</p>}
          <p className="cart-confirmation">A loja confirma disponibilidade e valores pelo WhatsApp.</p>
          <button type="submit" className="btn btn-lime w-full" disabled={below}><WhatsAppIcon/> Enviar pelo WhatsApp</button>
        </form>
      }
    </div>
  </Dialog>;
}

export function Customize({item, onClose, onSave}: {item:OrderItem|null; onClose:()=>void; onSave:(item:OrderItem)=>void}) {
  return <Dialog open={!!item} onClose={onClose} label="Editar açaí" className="customize-dialog">
    <div className="customize-panel"><header className="cart-head"><h2>Editar açaí<span>.</span></h2><button className="icon-btn" type="button" aria-label="Fechar edição" onClick={onClose}><X/></button></header>
    {item && <Builder key={item.id} initial={item} editing onSave={onSave} onCancel={onClose}/>}
    <button type="button" className="text-btn" onClick={onClose}><ArrowLeft size={15}/> Voltar ao pedido</button></div>
  </Dialog>;
}
