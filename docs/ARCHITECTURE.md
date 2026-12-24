# Arquitetura

## Por que sem framework

É uma página, sem dado de servidor. HTML, CSS e módulos nativos resolvem, carregam mais rápido e podem ser editados direto pelo GitHub. Isso mudaria com reserva de mesa em tempo real, pagamento ou painel para a loja.

## Camadas

```
data/  ->  js/services, campaign-schedule  ->  js/modules  ->  index.html
dados      regras puras, sem DOM (testadas com node)         tela
```

Os módulos de tela exportam uma função `init…`. O `main.js` chama cada um isolado: se um falhar, os outros continuam.

## O cardápio

As bebidas ficam no `index.html`, em cinco blocos `.shelf`. `menu.js` mostra um por vez e grava a categoria em `data-tema` no `<html>`; o CSS faz o resto da troca de cor.

**A escolha é um link comum** (`#gins`). Por isso dá para mandar no WhatsApp o endereço que já abre nos gins, o botão voltar funciona e, sem JavaScript, o cardápio aparece inteiro.

**As bebidas estão no HTML, não em um arquivo de dados**, para o Google ler os nomes e a página não depender de script.

## A abertura

É uma imagem parada, montada por `tools/assets/scene.py`: garrafas reais da loja sobre um cenário calculado. Há uma versão para tela larga e outra para tela em pé; o navegador baixa só uma.

## Outras decisões

**O convite não leva número.** A pessoa escolhe o amigo ou o grupo. Os links para a loja levam o número de `data/store.js`.

**O mapa só carrega depois do toque.** O `iframe` do Google é pesado e recebe dados do visitante. A CSP libera `frame-src` apenas para o Google Maps.

**Sem JavaScript**, o cardápio aparece inteiro, e endereço, rota e telefone continuam funcionando.

## Segurança

Texto vindo de `data/campaigns.js` passa por `escapeHtml`. A CSP só aceita scripts do próprio site; o pequeno script do `<head>` é liberado por hash, e `npm test` acusa se um mudar sem o outro. Não há chave, senha ou formulário que envie dados. O navegador guarda só a confirmação de idade.
