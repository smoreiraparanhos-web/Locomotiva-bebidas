# Locomotiva Bebidas

Site da Locomotiva Bebidas, bar com sinuca e narguilé na Av. Emancipação, 417, em Eldorado do Sul (RS).

A proposta é uma só: **"Saiu do serviço? Aqui é o lugar certo."** Quem abre o site precisa sentir vontade de ir hoje à noite, chamar a turma e achar o caminho.

**Tecnologia:** HTML, CSS e JavaScript em módulos nativos. Sem framework, sem dependências e sem etapa de build. O arquivo que você edita é o que o visitante recebe.

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm start
```

Abra o endereço que aparecer no terminal. Abrir o `index.html` com dois cliques não funciona: o navegador bloqueia módulos JavaScript fora de um servidor.

## Tarefas comuns

### Trocar uma bebida do balcão

O balcão mostra seis destaques, sem preço. No `index.html`, ache `counter__row` e troque a imagem e o nome. A foto vai em `assets/images/bar/`: 480 × 720 px, fundo transparente, base da garrafa encostada embaixo. Rode `npm test`: ele acusa foto faltando ou sem uso.

### Mudar as opções de "Tá procurando o quê?"

Cada opção é um `<label>` em `index.html`. O `value` é o texto que entra na frase e no convite: `value="jogar sinuca"` vira "Hoje eu quero jogar sinuca".

### Divulgar uma campanha ou evento

Preencha `data/campaigns.js` (há um exemplo no arquivo). A seção aparece no início do prazo e some no fim, sozinha.

### Trocar telefone ou endereço

Em `data/store.js` e no `index.html`. Se um dos dois ficar para trás, `npm test` avisa.

## Estrutura

```
index.html            conteúdo e SEO
404.html              página de erro do GitHub Pages
privacidade.html      o que o site guarda
data/                 loja e campanhas
css/base/             tokens de design, fontes e regras gerais
css/components/       botões e janela de idade
css/sections/         abertura, seções da noite, localização e páginas avulsas
js/main.js            liga os módulos
js/modules/           um comportamento por arquivo (a sinuca são três: física, desenho e jogo)
js/services/          links de WhatsApp
js/utils/             funções de apoio
assets/images/        imagens usadas no site
assets/originals/     as 35 fotos originais, intocadas
tools/                servidor local, recorte das fotos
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

Confere a física da sinuca, caminhos, links e SEO em menos de um segundo.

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
