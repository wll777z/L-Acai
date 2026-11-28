# Modelo de site de açaí

Landing page em React, TypeScript, Vite e Tailwind CSS, com GSAP, ScrollTrigger, Framer Motion e Lenis. A vitrine, a montagem de açaí e o carrinho são demonstrativos. Os itens do carrinho ficam no navegador.

## Desenvolvimento e build

```sh
npm ci
npm run dev
npm run build
npm run preview
```

O build fica em `dist/`. Em Vercel e Netlify, use `npm run build` e a saída `dist`. O GitHub Pages publica o conteúdo de `dist/` na raiz da branch `gh-pages`, com o arquivo `.nojekyll`.

## Configuração do cardápio

Edite `src/catalog.ts` para atualizar sabores, tamanhos, ingredientes, preços em centavos, adicionais e o limite de opções. As imagens em `public/assets` são ilustrativas.
