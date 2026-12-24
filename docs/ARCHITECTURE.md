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

As bebidas ficam no `index.html`: a fila de fotos (`.lineup`) e a lista de nomes (`.list`) de cada tipo. Estão no HTML, não em um arquivo de dados, para o Google ler os nomes e a página não depender de script.

## O emblema

É um SVG dentro do HTML. O texto em curva usa `<textPath>`, então continua sendo texto: fica nítido em qualquer tela e muda sem refazer imagem.

## Outras decisões

**O convite não leva número.** A pessoa escolhe o amigo ou o grupo. Os links para a loja levam o número de `data/store.js`.

**O mapa só carrega depois do toque.** O `iframe` do Google é pesado e recebe dados do visitante. A CSP libera `frame-src` apenas para o Google Maps.

**Sem JavaScript**, o cardápio, o endereço, rota e telefone continuam funcionando.

## Segurança

Texto vindo de `data/campaigns.js` passa por `escapeHtml`. A CSP só aceita scripts do próprio site; o pequeno script do `<head>` é liberado por hash, e `npm test` acusa se um mudar sem o outro. Não há chave, senha ou formulário que envie dados. O navegador guarda só a confirmação de idade.
