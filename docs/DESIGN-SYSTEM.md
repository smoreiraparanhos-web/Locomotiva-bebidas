# Design system

## Ideia central

**A mesa e o neon.** As fotos da loja têm dois cenários: a mesa de sinuca de dia e o salão com neon à noite. O site usa essas duas luzes como identidade. O teste para um elemento novo: ele existe na loja? Se não, provavelmente é enfeite.

## Cores

| Token | Valor | De onde vem | Uso |
|---|---|---|---|
| `--felt` / `--felt-deep` | `#0b4a3b` / `#062e25` | Feltro da mesa | Abertura, contato, rodapé |
| `--ball` | `#f6c51b` | Bola amarela | Ação principal, faixa "Procura outra coisa?" |
| `--cue` | `#b3202c` | Bola vermelha | Contadores e aba ativa |
| `--night` / `--neon` | `#150d33` / `#7c5cff` | Salão à noite | Destilados e galeria |
| `--chalk` | `#f1f2ec` | Giz do taco | Fundo de leitura |
| `--ink` | `#0c1512` | | Texto |

Uma seção escolhe o fundo com `data-surface` (`felt`, `night`, `ball`, `chalk`), e texto, linhas e foco trocam sozinhos.

## Tipografia

- **Big Shoulders Display** (títulos): desenhada para Chicago, cidade de ferrovia e indústria. Estreita e pesada, permite título grande no celular.
- **Barlow** (texto): inspirada em placas de estrada e de trem.

Títulos com acento usam entrelinha perto de 1, para o acento não encostar na linha de cima.

## Uma personalidade por seção

| Seção | Ideia |
|---|---|
| Abertura | Cartaz em cima, a mesa embaixo. As fotos chegam engatadas, como um trem |
| A Locomotiva | A frase da loja passa por cima da foto |
| Índice | A variedade em números; cada um abre a sua categoria |
| Catálogo | Garrafas em pé na mesma prateleira, sem caixa em volta |
| Procura outra coisa? | Faixa amarela, só palavras |
| Galeria | Mosaico assimétrico |
| Onde fica | O endereço é o título |
| Contato | Perguntas prontas |

## Movimento

`--fast` 180 ms para cor e toque, `--medium` 420 ms para botões e menu, `--slow` 900 ms para a entrada de títulos e fotos. `prefers-reduced-motion` desliga tudo.

## Componentes

- **Botão** `.button` + `--ball`, `--dark` ou `--outline`.
- **Produto** `.product`. O `+` é uma bola; na lista, vira uma bola vermelha com o número.
- **Prateleira** `.shelf`: `catalog.js` calcula quantas colunas o título ocupa para a grade fechar sem buraco.
- **Bilhete** `.ticket`: a lista.

## Acessibilidade

Alvos de toque de 44 px, foco visível em todos os fundos, janelas com `<dialog>` nativo, link para pular ao conteúdo.
