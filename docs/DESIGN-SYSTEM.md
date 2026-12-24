# Design system

## Ideia central

**Eldorado tem onde beber.** O site mostra o que a casa serve e como chegar. A referência é o Maré de Essências, do mesmo autor: produto grande em luz de cinema e uma cor para cada categoria. O público tem 18 anos ou mais; nada pode ter apelo infantil.

## A luz da casa

Tudo que é colorido usa dois tokens: `--light` (a luz) e `--deep` (a sombra dela). O atributo `data-tema` troca os dois de uma vez, na página inteira ou em um bloco só.

| Tema | `--light` | `--deep` |
|---|---|---|
| `cervejas` (padrão) | `#f7a928` | `#5a2f06` |
| `whiskies` | `#ff7f3a` | `#5b1c08` |
| `vodkas` | `#62a8ff` | `#0b2f73` |
| `gins` | `#3fd694` | `#06462f` |
| `licores` | `#ff75a6` | `#62103a` |
| `salao` | `#a987ff` | `#2e1472` |

Base: `--night` `#08060f`, `--wall` `#120d1f`, `--text` `#f4efe6`, `--soft` `#b6adc6`.

## Tipografia

- **League Gothic**: títulos em caixa alta, estreitos e altos, como nas artes do Instagram da loja.
- **Yellowtail** (`em` dentro do título): a palavra acesa no letreiro. Só uma por título.
- **Hanken Grotesk**: texto.

## Garrafas

As garrafas nascem atrás de uma borda: a base fica fora do quadro. Isso dá a ideia de prateleira e resolve as fotos em que a base não aparece.

## Movimento

Não há animação. A resposta ao toque é a troca de cor.

## Acessibilidade

Alvos de 44 px, foco visível, prateleiras roláveis por teclado, categoria escolhida marcada com `aria-current`.
