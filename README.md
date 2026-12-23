# Locomotiva Bebidas

Site da Locomotiva Bebidas, comércio de bebidas e conveniência na Av. Emancipação, 417, em Eldorado do Sul (RS).

O objetivo é um só: a pessoa encontra o rótulo, junta o que quer em uma lista e consulta valor e disponibilidade pelo WhatsApp.

**Tecnologia:** HTML, CSS e JavaScript em módulos nativos. Sem framework, sem dependências e sem etapa de build. O arquivo que você edita é o que o visitante recebe.

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm start
```

Abra o endereço que aparecer no terminal. Abrir o `index.html` com dois cliques não funciona: o navegador bloqueia módulos JavaScript fora de um servidor.

## Tarefas comuns

### Mudar ou incluir um preço

Em `data/products.js`, ache o produto e troque `price: null` pelo valor, com ponto:

```js
product({ id: 'polar-latao', name: 'Polar', detail: 'Latão', price: 7.5, ... })
```

Produto sem `price` aparece como "Valor sob consulta". Para uma promoção, some `promo: 'Leve 3, pague 2'`.

Os preços escritos nas artes do Instagram **não** foram usados: os stories têm de 1 a 2 anos.

### Incluir um produto

1. Salve a foto em `assets/images/products/<categoria>/<id>.webp`: 480 × 720 px, fundo transparente, base do produto encostada embaixo.
2. Copie uma linha de `data/products.js` e troque os dados. `volume` só quando estiver no rótulo.
3. Rode `npm test`. Ele acusa foto faltando, id repetido ou categoria errada.

### Divulgar uma campanha ou evento

Preencha `data/campaigns.js` (há um exemplo no arquivo). A seção aparece no início do prazo e some no fim, sozinha.

### Trocar telefone ou endereço

Em `data/store.js` e no `index.html`. Se um dos dois ficar para trás, `npm test` avisa.

## Estrutura

```
index.html            conteúdo e SEO
404.html              página de erro do GitHub Pages
data/                 o que muda no dia a dia: loja, produtos, categorias, campanhas
css/base/             tokens de design, fontes e regras gerais
css/components/       botão, cabeçalho, card de produto, janelas
css/sections/         uma folha por seção da página
js/main.js            liga os módulos
js/modules/           um comportamento por arquivo
js/services/          mensagens e links de WhatsApp
js/utils/             funções de apoio
assets/images/        imagens usadas no site
assets/originals/     as 35 fotos originais, intocadas
tools/                servidor local, recorte das fotos e cena 3D
tests/                testes automáticos
docs/                 arquitetura, design system, biblioteca de imagens, publicação, auditoria e testes
archive/              versão anterior (destilaria fictícia), fora do Google
```

## Melhorar com o Claude Code

O agente `.claude/agents/locomotiva.md` conhece as regras do projeto. Os prompts prontos estão em [docs/PROMPT-MELHORIAS.md](docs/PROMPT-MELHORIAS.md).

## Testes

```bash
npm test
```

Confere dados, caminhos, SEO e regras da lista em menos de um segundo.

```bash
npm run test:browser
```

Abre o site em um navegador real, em cinco tamanhos de tela. Precisa do Playwright (`npm i -g playwright && npx playwright install chromium`).

## Publicar

Todo merge na `main` publica pelo GitHub Pages. Detalhes em [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Contribuir

1. Crie uma branch a partir da `main`.
2. Um assunto por commit, com o motivo da mudança.
3. Rode `npm test` e abra um pull request.

Código em inglês, textos do site e comentários em português. Cor, espaço e fonte vêm dos tokens em `css/base/tokens.css`.
