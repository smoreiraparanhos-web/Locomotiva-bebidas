# Design system

## Ideia central

Uma locomotiva puxa vagões; cada vagão leva uma categoria. Tudo na interface vem desse mundo: o número 417 é o da loja, o card tem a borda rebitada do vagão, a cidade é uma placa de estação, a lista é um bilhete com picote.

O teste para qualquer elemento novo: ele existe em uma ferrovia? Se não, provavelmente é enfeite.

## Cores

| Token | Valor | Uso |
|---|---|---|
| `--coal` | `#10100f` | Abertura, galeria, rodapé, texto |
| `--graphite` | `#20201e` | Contato |
| `--copper` / `--copper-deep` | `#a65e37` / `#83431f` | Destaque; a versão escura é a legível sobre creme |
| `--amber` | `#d49a48` | Farol: foco, contadores, ação no celular |
| `--aged-cream` | `#e8ddc9` | Papel: placa, bilhete |
| `--warm-white` | `#f5f0e8` | Fundo de leitura e do catálogo |
| `--verdigris` | `#24493f` | Cobre oxidado: a seção da cidade |

Cada categoria tem um `data-tone` com a pintura do vagão, repetida no palco do produto. Claro e escuro se alternam: a luz do farol "vira" a primeira seção clara.

## Tipografia

- **Bodoni Moda** (títulos): as letras gordas dos cartazes ferroviários do século XIX. O arquivo já vem no corte óptico 12 (`bodoni-moda-cut12.woff2`, pesos 700 a 800), porque no automático os traços finos somem na tela.
- **Barlow** (texto): desenhada a partir de placas de estrada, ônibus e trens.
- **Barlow Condensed** (`--plate`): só para inscrição pintada em vagão e painel de partidas.

Tamanhos fluidos com `clamp()`, de `--type-small` a `--type-display`.

## Espaço e quebras

`--gutter` (margem lateral), `--section` (respiro entre seções), `--content` (largura máxima). Quebras em 40, 45 e 60rem.

## Movimento

| Token | Valor | Uso |
|---|---|---|
| `--fast` | 180 ms | Cor e resposta ao toque |
| `--medium` | 420 ms | Botões, menu |
| `--slow` | 1100 ms | Entrada de títulos |

Movimento grande só ligado à rolagem ou ao dedo. O vapor é o único que se move sozinho. `prefers-reduced-motion` desliga tudo e a página continua completa.

## Componentes

- **Botão** `.button` + `--light`, `--dark` ou `--outline`. Preenche da esquerda para a direita, no sentido da viagem.
- **Card** `.product`: palco 4:5, produto apoiado atrás da borda do vagão, nome, detalhe, preço, consulta e `+`. No computador, `--featured` ocupa 2 × 2. No celular, se a quantidade for ímpar, o último card ocupa a linha toda, com foto e texto lado a lado.
- **Anoitecer** `.nightfall`: o farol troca o dia pela noite. Uma vez por página, no máximo.
- **Painel** `.board`: palhetas de 34 colunas no computador e 18 no celular.
- **Vagão** `.wagon`, **placa** `.sign`, **bilhete** `.ticket`.

## Acessibilidade

Alvos de toque de 44 px, foco âmbar visível, contraste mínimo AA, janelas com `<dialog>` nativo (prendem o foco e fecham com Esc), link para pular ao conteúdo.
