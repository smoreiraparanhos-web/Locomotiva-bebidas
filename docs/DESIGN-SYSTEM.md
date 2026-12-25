# Design system

## Ideia central

**Cardápio de bar em forma de aplicativo.** Preto de verdade, copos grandes com luz de estúdio e letra condensada em branco e dourado. A organização é a de um aplicativo de bebidas: endereço e busca no topo, atalhos por categoria, prateleiras e uma lista que vira mensagem. O público tem 18 anos ou mais.

A referência de uso é o aplicativo de entrega que o cliente já conhece. A marca, as cores e os desenhos dele não são copiados.

## Cores

| Token | Valor | Uso |
|---|---|---|
| `--black` | `#080706` | Fundo da página |
| `--surface` | `#171411` | Cartões, campos, painéis |
| `--line` | `#37302a` | Divisórias |
| `--white` | `#f6f2ea` | Títulos e texto |
| `--muted` | `#b8aea1` | Texto de apoio |
| `--gold` | `#e8b33c` | Categorias, segunda parte dos títulos, ação principal, contador |

A cor vem das bebidas. A interface só tem o dourado.

## Tipografia

- **Sofia Sans Extra Condensed**, peso 750 a 900, caixa alta: títulos e nomes de bebidas.
- **Sofia Sans**: todo o resto.

## Peças

- `.drink`: tocar na bebida pergunta no WhatsApp; o + coloca na lista. `--zoom` aumenta latas e garrafas baixas, para não sumirem no cartão.
- `.shelf`: o copo de um lado, as bebidas do outro; os lados se alternam no computador, e o copo acompanha a rolagem.
- `.list`: painel na lateral no computador, folha que sobe da base no celular.
- `.tabs`: barra de baixo do celular.
- Copos: imagem com fundo preto e `mix-blend-mode: lighten`, então só o copo aparece sobre a página.

As fotos das bebidas são recortes de catálogo com fundo transparente, sem filtro de cor. A origem de cada uma está em `docs/FONTES-FOTOS.md`.

## Textos

- O título diz o assunto da seção; quem lê só os títulos entende o site.
- O botão diz a ação, com verbo: "Ver o cardápio", "Enviar no grupo".
- Trate a pessoa por "você": toque, escreva, escolha. Não misturar com "toca", "põe", "manda".
- A mensagem do WhatsApp é a fala do cliente, em frase completa.

## Movimento

Não há animação.

## Acessibilidade

Alvos de 44 px, foco visível, contagem da busca anunciada para leitor de tela. O que depende de JavaScript usa `.js-only` e some sem ele.
