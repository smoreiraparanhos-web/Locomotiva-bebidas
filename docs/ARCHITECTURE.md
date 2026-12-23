# Arquitetura

## Por que sem framework

É uma página, sem dado de servidor. HTML, CSS e módulos nativos resolvem, carregam mais rápido e podem ser editados direto pelo GitHub. Isso mudaria com reserva de mesa em tempo real, pagamento ou painel para a loja.

## Camadas

```
data/  ->  js/services, pool-physics, invite, campaign-schedule  ->  js/modules  ->  index.html
dados      regras puras, sem DOM (testadas com node)         tela
```

Os módulos de tela exportam uma função `init…`. O `main.js` chama cada um isolado: se um falhar, os outros continuam.

## A sinuca

- `pool-physics.js`: posição, velocidade, atrito, batida e caçapa. Não conhece tela.
- `pool-scene.js`: desenha a mesa em 3D com WebGL puro, sem biblioteca.
- `pool-flat.js`: desenha a mesa vista de cima, para aparelho sem placa de vídeo.
- `pool-game.js`: liga dedo, mouse e teclado à física e escolhe o desenho.

**Como o 3D funciona.** Para cada ponto da tela, o programa solta um raio e calcula onde ele bate: pano, madeira ou bola. Dali mede quanta luz da luminária chega, a sombra e o reflexo. Tudo é fórmula, então não há modelo nem textura para baixar.

**Os dois desenhos têm as mesmas funções** (`resize`, `project`, `unproject`, `draw`). O jogo não sabe qual está em uso, e trocar um pelo outro é uma linha.

**Desempenho.** A mesa só é desenhada quando algo muda. Em movimento, a resolução cai se o aparelho demorar; parada, sai um quadro com acabamento fino. Se mesmo assim ficar lento, entra o desenho simples.

**Enquadramento calculado.** Em tela em pé, a câmera procura a altura em que a mesa cabe exatamente entre o texto e o pé da tela.

**Passo fixo.** A física avança em fatias de 1/240 s. A mesma tacada dá sempre o mesmo resultado, em qualquer aparelho. Por isso o teste consegue planejar a partida e jogá-la inteira.

**Só a bola branca prende o dedo.** Um botão invisível acompanha a bola com `touch-action: none`; o resto da tela rola normalmente.

## A comanda

`invite.js` monta o texto, `order-image.js` desenha a comanda como PNG e `order.js` cuida da tela. No celular que compartilha arquivos, vai a imagem com o texto. Nos outros, o link abre o WhatsApp só com o texto. A imagem é feita antes do toque, porque o navegador só permite compartilhar logo após o gesto. Nada é guardado nem enviado para servidor.

## Outras decisões

**O convite não leva número.** A pessoa escolhe o amigo ou o grupo. Os links para a loja levam o número de `data/store.js`.

**O mapa só carrega depois do toque.** O `iframe` do Google é pesado e recebe dados do visitante. A CSP libera `frame-src` apenas para o Google Maps.

**Sem JavaScript**, a mesa some, e endereço, rota e telefone continuam funcionando.

## Segurança

Texto vindo de `data/campaigns.js` passa por `escapeHtml`. A CSP só aceita scripts do próprio site; o pequeno script do `<head>` é liberado por hash, e `npm test` acusa se um mudar sem o outro. Não há chave, senha ou formulário que envie dados. O navegador guarda só a confirmação de idade.
