# Design system

## Ideia central

**Saiu do serviço? Aqui é o lugar certo.** O site é o começo da noite, não um catálogo. O teste para um elemento novo: ele dá vontade de ir à Locomotiva ou ajuda a chegar? Se não, fica fora.

A peça que só esta casa tem é a **mesa de sinuca que funciona**. Cada bola que cai acende uma palavra do letreiro "Lugar de gente feliz", a frase da loja.

## Cores

| Token | Valor | De onde vem | Uso |
|---|---|---|---|
| `--night` | `#160b2e` | Salão à noite | Abertura, narguilé, rodapé, texto sobre claro |
| `--ball` | `#f6c51b` | Bola 1 | Ação principal e "Tá procurando o quê?" |
| `--cue` / `--cue-deep` | `#d3222f` / `#8d1420` | Bola 2 | Balcão e destaques |
| `--felt` / `--felt-deep` | `#0f7a5a` / `#06392b` | Feltro | Mesa e localização |
| `--violet`, `--orange` | `#8f5bff`, `#ff7a1a` | Neon e bola 4 | Letreiro e bolas |
| `--wood`, `--wood-light` | `#5b2c17`, `#8a4a26` | Mesa e balcão | Madeira |
| `--foam` | `#fffaf0` | Espuma do chope | Texto claro e bolachas |

Uma cor chapada por seção. Brilho só no letreiro, porque ali é luz.

## Tipografia

- **Caprasimo** (títulos): gorda e redonda, próxima da letra que a loja usa nos stories.
- **Tilt Neon** (letreiro): desenhada como tubo de neon. Só no letreiro.
- **Figtree** (texto).

## Formas

Seções começam em onda e passam por cima da anterior. Fotos ficam em arco, sem cortar o objeto. Botões são pílulas. Nada de grade de cartões.

## Voz

"Tu", como se fala em Eldorado. Frase curta, de quem chama um amigo.

## Movimento

O movimento responde à pessoa: a tacada, o neon que acende, a garrafa que inclina. Nada anima sozinho, fora o anel que mostra onde puxar a bola branca. `prefers-reduced-motion` desliga os efeitos; as bolas continuam rolando, porque são o próprio jogo.

## Acessibilidade

A sinuca funciona por teclado (setas miram e dão força, Enter joga) e avisa o resultado em uma região viva. O letreiro é lido inteiro, mesmo apagado. Alvos de toque de 44 px e foco visível em todos os fundos.
