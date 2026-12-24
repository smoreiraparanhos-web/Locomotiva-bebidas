# Design system

## Ideia central

**O site é o rótulo da Locomotiva.** A abertura é o rótulo da frente, o cardápio é a lista da casa, a seção da sinuca e do narguilé usa o papel recortado do verso da garrafa. O público tem 18 anos ou mais.

O emblema é um desenho feito para o site, não o logotipo oficial. Quando a loja mandar o arquivo do logotipo, ele deve substituir o emblema.

## Cores

| Token | Valor | Uso |
|---|---|---|
| `--red` / `--red-deep` | `#b3151d` / `#860b13` | Fundo do rótulo |
| `--paper` | `#f6e7c1` | Papel: cardápio, sinuca e narguilé, rótulo da turma, rodapé |
| `--wine` | `#6e0910` | Tinta sobre o papel |
| `--gold` | `#e6b54a` | Molduras, ação principal, número 417 |
| `--bottle` | `#0d3323` | Vidro da garrafa: destilados |
| `--ink` | `#3a2413` | Texto corrido sobre o papel |

## Tipografia

- **Pirata One**: nome, títulos e o número 417. Só em tamanho grande.
- **Antonio**: caixa alta em nomes de bebidas, botões e textos do rótulo.
- **Alegreya**: texto corrido.

## Peças

- `.frame`: moldura dupla dourada.
- `.paper`: papel com os cantos recortados em curva (`mask`).
- `.lineup`: bebidas em fila. Todo recorte tem 720 px de altura e nenhuma sobra lateral; `--h` define a altura da fila e as bebidas mantêm a proporção entre si.

## Textos

- O título diz o assunto da seção; quem lê só os títulos entende o site.
- O botão diz a ação, com verbo: "Ver o cardápio", "Enviar no grupo".
- Trate a pessoa por "você": toque, escreva, escolha. Não misturar com "toca", "põe", "manda".
- A mensagem do WhatsApp é a fala do cliente, em frase completa.

## Movimento

Não há animação.

## Acessibilidade

Alvos de 44 px, foco visível. O emblema é um SVG com descrição em texto; o nome da casa é lido como título da página.
