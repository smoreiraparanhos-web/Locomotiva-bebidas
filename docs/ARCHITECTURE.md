# Arquitetura

## Por que sem framework

É uma página, com um catálogo pequeno e nenhum dado de servidor. HTML, CSS e módulos nativos resolvem, carregam mais rápido e podem ser editados direto pelo GitHub. React ou Next.js somariam uma etapa de build e dependências para manter, sem ganho para o visitante.

Quando isso mudaria: pagamento online, estoque em tempo real ou painel para a loja editar sozinha.

## Camadas

```
data/  ->  js/services, js/modules/*-store, *-filter, *-schedule  ->  js/modules  ->  index.html
dados      regras puras, sem DOM (testadas com node --test)           tela
```

- **Dados** não sabem de tela. Preço muda em um lugar só.
- **Regras** (busca, lista, campanha, mensagem) não tocam no DOM, por isso têm teste rápido.
- **Módulos de tela** exportam uma função `init…`. O `main.js` chama cada um isolado: se um falhar, os outros continuam.

## Decisões

**O catálogo é montado no navegador.** Assim, editar `products.js` no GitHub já atualiza o site. O custo é depender de JavaScript para listar os produtos; o Google executa JavaScript, e nome, endereço, categorias e contato estão no HTML puro.

**A abertura é HTML e fotos.** A versão anterior baixava uma sequência 3D de cerca de 2 MB. Agora são cinco recortes de fotos da loja e animação em CSS.

**A saída da abertura usa `animation-timeline: scroll()`.** O navegador liga a animação à rolagem sem JavaScript. Onde não há suporte, a faixa fica parada.

**O mapa só carrega depois do toque.** O `iframe` do Google é pesado e recebe dados do visitante. `map.js` só o cria a pedido, e a CSP libera `frame-src` apenas para o Google Maps.

**Várias folhas de CSS em vez de uma com `@import`.** O `@import` baixa em cascata; os `<link>` baixam em paralelo.

**O link do WhatsApp é `api.whatsapp.com/send`.** O `wa.me` redireciona para lá e, em alguns aparelhos, estraga acentos. No HTML puro fica o `wa.me`, que funciona sem mensagem.

**A lista fica no navegador** (`localStorage`). Não há servidor, conta nem dado pessoal guardado.

## Segurança

Texto vindo de dados ou da busca passa por `escapeHtml` antes de entrar na página. Links externos usam `rel="noopener noreferrer"`. A CSP do `index.html` só aceita scripts do próprio site; o pequeno script do `<head>` é liberado por hash, e `npm test` acusa se um mudar sem o outro. Esse script também revela o conteúdo em 4 segundos se o `main.js` não carregar. Não há chave, senha ou formulário que envie dados.

## Endereços

`#cervejas`, `#whiskies`, `#vodkas`, `#gins` e `#licores` abrem o catálogo já filtrado e podem ser compartilhados.
