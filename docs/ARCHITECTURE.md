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

**A abertura junta quadros prontos e shader.** A locomotiva tem 36 quadros renderizados no Blender (30 no celular), com fundo transparente. O vapor é calculado ao vivo em WebGL (`hero-renderer.js`), atrás e na frente da máquina. Three.js em tempo real exigiria uns 170 KB de biblioteca e uma placa de vídeo melhor para um resultado pior.
- O pôster estático aparece primeiro; os quadros só baixam depois da página pronta.
- O vapor é calculado em 240 px de largura e ampliado: é névoa, ninguém vê a diferença, e o celular agradece.
- Sem WebGL, com economia de dados ou com "reduzir movimento", fica o pôster.
- O laço de animação para quando a abertura sai da tela.

**O trem usa a mesma escala em tudo.** `--u` equivale a um metro. Locomotiva, vagões e rodas saíram da mesma cena 3D, então encaixam por conta, sem ajuste visual. As rodas giram pelo deslocamento real dividido pela circunferência.

**No computador a rolagem puxa o trem; no celular, o dedo.** Prender a rolagem vertical em tela pequena atrapalha. O trilho nativo é mais previsível.

**O anoitecer são duas camadas e um `clip-path`.** A frase clara e a escura ocupam o mesmo lugar; a de cima é recortada por um círculo que cresce com a rolagem. Como "puxa" está na segunda linha das duas, a palavra parece trocar de cor. Sem JavaScript ou com movimento reduzido, as duas aparecem uma abaixo da outra.

**O painel de partidas nasce de links comuns.** O HTML tem cinco links para o WhatsApp; `departures.js` os transforma em palhetas e guarda a pergunta inteira no `aria-label`, para o leitor de tela não soletrar.

**Várias folhas de CSS em vez de uma com `@import`.** O `@import` baixa em cascata; os `<link>` baixam em paralelo.

**O link do WhatsApp é `api.whatsapp.com/send`.** O `wa.me` redireciona para lá e, em alguns aparelhos, estraga acentos. No HTML puro fica o `wa.me`, que funciona sem mensagem.

**A lista fica no navegador** (`localStorage`). Não há servidor, conta nem dado pessoal guardado.

## Segurança

Texto vindo de dados ou da busca passa por `escapeHtml` antes de entrar na página. Links externos usam `rel="noopener noreferrer"`. A CSP do `index.html` só aceita scripts do próprio site; o pequeno script do `<head>` é liberado por hash, e `npm test` acusa se um mudar sem o outro. Esse script também revela o conteúdo em 4 segundos se o `main.js` não carregar. Não há chave, senha ou formulário que envie dados.

## Endereços

`#cervejas`, `#whiskies`, `#vodkas`, `#gins` e `#licores` abrem o catálogo já filtrado e podem ser compartilhados.
