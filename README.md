# L’Açaí Delivery

Landing page em React, TypeScript, Vite e Tailwind CSS, com GSAP, ScrollTrigger, Framer Motion e Lenis. O carrinho guarda os itens no navegador e monta uma mensagem para a loja pelo WhatsApp. Nome, endereço de entrega e observações ficam no formulário até o envio.

## Desenvolvimento e build

```sh
npm ci
npm run dev
npm run build
npm run preview
```

O build fica em `dist/`. Em Vercel e Netlify, use `npm run build` e a saída `dist`. No GitHub Pages, envie `dist` como artefato de deploy do Pages. O Vite usa base relativa para servir também de um subdiretório.

## Configuração comercial

Edite `src/catalog.ts` para atualizar a marca, links, sabores, tamanhos, ingredientes, preços em centavos, adicionais e taxa. Valor ausente aparece como “A confirmar” no total e na mensagem. O limite de opções também é configurável.

- Confirmar o horário e endereço atuais e se a loja oferece retirada.
- Confirmar áreas atendidas, taxas, preços, tamanhos e disponibilidade dos sabores e adicionais.
- Confirmar os canais de delivery ainda ativos.
- As imagens em `public/assets` e a assinatura visual foram criadas para a prévia. Substitua por material aprovado pela loja conforme necessário.
- A página usa `noindex` durante a prévia. Revise os dados acima antes de habilitar a indexação.
