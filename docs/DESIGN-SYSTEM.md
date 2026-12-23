# Design system

## Ideia central

**Bar raiz. Saiu do serviço? Aqui é o lugar certo.** O site é para homens e mulheres adultos que querem um lugar sem frescura depois do trabalho. O teste para um elemento novo: ele existiria dentro do bar? Madeira, pano verde, luminária, comanda, placa de rua e giz passam. Bolha, onda, adesivo e cor chapada de brinquedo não passam.

## Cores

| Token | Valor | De onde vem |
|---|---|---|
| `--dark` | `#0e0906` | Bar com a luz baixa; fundo do site |
| `--cream` | `#ecdfc3` | Tinta de placa; texto e títulos |
| `--lamp` | `#e9a23b` | Luz da luminária; ação principal |
| `--smoke` | `#b9a88a` | Texto secundário |
| `--paper`, `--ink`, `--pen` | `#e9dcbf`, `#2b1d14`, `#173a8a` | Comanda, impressão e caneta |
| `--enamel` | `#123a7c` | Placa de rua |
| `--night` | `#0b0716` | Salão com a luz roxa |

O amarelo da luminária é a única cor de destaque. As cores fortes vêm das fotos e das bolas.

## Tipografia

- **Rakkas** (títulos, botões e placas): pesada e irregular, como letra pintada à mão.
- **Special Elite** (comanda e recados): máquina de escrever.
- **Covered By Your Grace**: só o que a pessoa escreve na comanda.
- **Archivo Narrow** (texto).

## Seções

| Seção | Material |
|---|---|
| Abertura | A mesa de sinuca em 3D, sob a luminária. Placar em riscos de giz |
| Bar raiz | Três fotos reais da mesma mesa; com o mesmo corte, a borda verde continua de uma para a outra |
| Comanda | Papel picotado sobre o tampo; o que se marca vira convite |
| Narguilé | A luz roxa do salão, em fotos grandes |
| Onde fica | Placa de rua e número esmaltado na parede de tábua |

As madeiras saem de `tools/assets/wood.mjs`, com a mesma fórmula da mesa.

## Movimento

O movimento é resposta: a tacada, o X que a caneta risca. Nada anima sozinho. `prefers-reduced-motion` tira as transições; as bolas continuam rolando, porque são o próprio jogo.

## Acessibilidade

A sinuca funciona por teclado e avisa o resultado em uma região viva. Alvos de toque de 44 px, foco visível e campos com rótulo.
