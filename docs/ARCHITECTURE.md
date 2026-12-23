# Arquitetura

## Por que sem framework

É uma página, sem dado de servidor. HTML, CSS e módulos nativos resolvem, carregam mais rápido e podem ser editados direto pelo GitHub. Isso mudaria com reserva de mesa em tempo real, pagamento ou painel para a loja.

## Camadas

```
data/  ->  js/services, pool-physics, campaign-schedule  ->  js/modules  ->  index.html
dados      regras puras, sem DOM (testadas com node)         tela
```

Os módulos de tela exportam uma função `init…`. O `main.js` chama cada um isolado: se um falhar, os outros continuam.

## A sinuca, em três arquivos

- `pool-physics.js`: posição, velocidade, atrito, batida e caçapa. Não conhece tela, por isso o teste joga partidas inteiras em milissegundos.
- `pool-view.js`: desenha o estado no `<canvas>`. Não decide nada.
- `pool-game.js`: liga dedo, mouse e teclado à física, e o resultado ao letreiro.

**Passo fixo.** A física avança em fatias de 1/240 s, não importa a velocidade da tela. Assim o jogo é igual em celular lento e monitor rápido, e a bola não atravessa a tabela.

**Só a bola branca prende o dedo.** Um botão invisível acompanha a bola com `touch-action: none`. O resto da mesa não captura o toque, então a página rola normalmente.

**O desenho para quando a mesa para.** Sem tacada, não há `requestAnimationFrame` gastando bateria.

## Outras decisões

**O convite não leva número.** `api.whatsapp.com/send?text=` abre a lista de contatos, e a pessoa escolhe o amigo ou o grupo. Os links para a loja levam o número de `data/store.js`.

**O mapa só carrega depois do toque.** O `iframe` do Google é pesado e recebe dados do visitante. A CSP libera `frame-src` apenas para o Google Maps.

**Sem JavaScript**, a mesa some, o letreiro aparece aceso, e endereço, rota e telefone continuam funcionando.

## Segurança

Texto vindo de `data/campaigns.js` passa por `escapeHtml`. A CSP só aceita scripts do próprio site; o pequeno script do `<head>` é liberado por hash, e `npm test` acusa se um mudar sem o outro. Não há chave, senha ou formulário que envie dados. O navegador guarda só a confirmação de idade.
