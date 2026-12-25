# Locomotiva Bebidas

Site da Locomotiva Bebidas, bar com sinuca e narguilé na Av. Emancipação, 417, em Eldorado do Sul (RS).

A proposta: **um cardápio de bar em forma de aplicativo.** Quem abre vê o que a casa serve, pergunta pelo WhatsApp e acha o caminho.

**Tecnologia:** HTML, CSS e JavaScript em módulos nativos. Sem framework, sem dependências e sem etapa de build. O arquivo que você edita é o que o visitante recebe.

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm start
```

Abra o endereço que aparecer no terminal. Abrir o `index.html` com dois cliques não funciona: o navegador bloqueia módulos JavaScript fora de um servidor.

## Tarefas comuns

### Incluir ou tirar uma bebida

No `index.html`, cada bebida é um `<li class="drink">`. Copie um inteiro e troque: `data-drink` (código único), `data-item` (como aparece na lista e na mensagem), `data-whatsapp` (pergunta ao tocar na bebida), a foto, o nome, o detalhe e o `aria-label` do botão. A busca e a lista encontram a bebida nova sozinhas. Para a foto, rode `python tools/assets/product_photos.py <pasta>` com o WebP transparente de 480 × 720: ele apara, salva em `assets/images/bebidas/` e acerta o tamanho no HTML.

### Mudar um preço

No `<li>` da bebida, o preço aparece em três lugares: no `value` (o número que a lista soma, com ponto), no texto (o que a pessoa lê, com vírgula) e na mensagem do WhatsApp:

```html
<data class="drink__price" value="9.5">R$ 9,50</data>
```

O kit fica em `drink__kit`, do mesmo jeito. `npm test` acusa se os três não baterem. Quando a loja confirmar a tabela, troque o aviso "Preços publicados no Instagram da loja" pelo mês da confirmação.

### Trocar as fotos

Coloque o arquivo em `assets/images/photos/` e troque o nome no `index.html`. `npm test` acusa foto faltando ou sem uso.

### Divulgar uma campanha ou evento

Preencha `data/campaigns.js` (há um exemplo no arquivo). A seção aparece no início do prazo e some no fim, sozinha.

### Trocar telefone, endereço ou horário

Em `data/store.js` e no `index.html` (o horário aparece na tabela e no JSON-LD). Se um dos dois ficar para trás, `npm test` avisa.

## Estrutura

```
index.html            conteúdo e SEO
404.html              página de erro do GitHub Pages
privacidade.html      o que o site guarda
data/                 loja e campanhas
css/base/             tokens de design, fontes e regras gerais
css/components/       botões, cartão de bebida, lista, barra do celular e janela de idade
css/sections/         topo, abertura, cardápio, sinuca e narguilé, convite, localização e páginas avulsas
js/main.js            liga os módulos
js/modules/           um comportamento por arquivo
js/services/          links de WhatsApp
js/utils/             funções de apoio
assets/images/        imagens usadas no site
assets/originals/     as 35 fotos originais, intocadas
tools/                servidor local, recorte das fotos e copos em 3D
tests/                testes automáticos
docs/                 arquitetura, design system, imagens, publicação, auditoria e testes
archive/              versão anterior (destilaria fictícia), fora do Google
```

## Melhorar com o Claude Code

O agente `.claude/agents/locomotiva.md` conhece as regras do projeto. Os prompts prontos estão em [docs/PROMPT-MELHORIAS.md](docs/PROMPT-MELHORIAS.md).

## Testes

```bash
npm test
```

Confere caminhos, links e SEO em menos de um segundo.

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
