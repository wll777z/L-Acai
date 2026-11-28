export const filters = ['Todos', 'Tradicionais', 'Especiais', 'Frutas', 'Chocolate', 'Cremes', 'Combos'] as const;

export const flavors = [
  { id:'original', name:'Original', title:['AÇAÍ DE','VERDADE.'], tag:'Açaí original', description:'Intenso, cremoso e irresistível.', detail:'Açaí com banana, morango, mirtilos e granola.', tone:'#380b48', light:'#65176f', ink:'#fff3e8', accent:'#d2f345', card:'#522065', groups:['Tradicionais','Frutas'], fruit:['leaf','berry','strawberry-cut','banana','strawberry','splash'] },
  { id:'morango', name:'Morango', title:['UMA DOSE DE','FELICIDADE.'], tag:'Açaí com morango', description:'Açaí, morangos e uma camada de creme.', detail:'Açaí com morangos e creme de morango.', tone:'#8c2249', light:'#c63e66', ink:'#fff3e8', accent:'#ffdbba', card:'#a03554', groups:['Especiais','Frutas','Cremes'], fruit:['leaf','strawberry','strawberry-cut','strawberry','strawberry-cut','splash'] },
  { id:'tropical', name:'Tropical', title:['ENERGIA EM','CADA COLHER.'], tag:'Açaí tropical', description:'Uma explosão de sabor e frescor tropical.', detail:'Açaí com banana, manga e creme de maracujá.', tone:'#e6b34c', light:'#f6d873', ink:'#310d38', accent:'#561264', card:'#eec256', groups:['Especiais','Frutas'], fruit:['leaf','banana','banana','leaf','banana','splash'] },
  { id:'chocolate', name:'Chocolate', title:['IMPOSSÍVEL','RESISTIR.'], tag:'Açaí com chocolate', description:'A intensidade do açaí com o sabor do chocolate.', detail:'Açaí com creme de chocolate, pedaços de chocolate e brownie.', tone:'#421b24', light:'#743426', ink:'#fff3e8', accent:'#f8bb79', card:'#622e30', groups:['Especiais','Chocolate','Cremes'], fruit:['leaf','chocolate-chunks','chocolate-chunks','granola','chocolate-chunks','splash'] },
] as const;

export type Flavor = typeof flavors[number];
export type FlavorId = Flavor['id'];
export const sizes = ['300 ml', '500 ml', '700 ml', '1 litro'] as const;
export type Size = typeof sizes[number];
export const bases = ['Açaí tradicional', 'Açaí com creme de morango', 'Açaí com creme de maracujá', 'Açaí com creme de chocolate'] as const;
export const ingredientGroups = [
  { name:'Frutas', options:['Banana','Morango','Mirtilo'] },
  { name:'Acompanhamentos', options:['Granola','Leite em pó','Paçoca'] },
  { name:'Cremes', options:['Creme de avelã','Creme de morango'] },
  { name:'Coberturas', options:['Leite condensado','Chocolate'] },
] as const;
export const ingredientArt: Record<string,string> = { Banana:'banana', Morango:'strawberry-cut', Mirtilo:'berry', Granola:'granola', Chocolate:'chocolate-chunks', 'Creme de avelã':'chocolate-chunks', 'Creme de morango':'strawberry' };
export const extrasLimit = 4;
export const priceByProduct: Partial<Record<FlavorId | 'custom', Partial<Record<Size,number>>>> = {};
// Cadastre valores confirmados em centavos. null indica adicional pago com valor a confirmar.
export const paidExtras: Partial<Record<string,number | null>> = { 'Creme de avelã': null };

export function asset(name: string) { return `${import.meta.env.BASE_URL}assets/${name}`; }
export function art(name: string) { return asset(`${name}.webp`); }
export function money(cents: number) { return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents / 100); }
