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

As bebidas ficam no `index.html`, uma por `<li class="drink">`. Estão no HTML, não em um arquivo de dados, para o Google ler os nomes e a página funcionar sem script.

- **Busca** (`search.js`): esconde o que não combina com o texto. `search-text.js` tira acento e maiúscula, então "ciroc" encontra "Cîroc". Quando nada combina, oferece perguntar no WhatsApp.
- **Garrafa que serve**: `pour.js` lê a rolagem e desenha no `canvas`; `pour-frames.js` tem as contas (a cena persegue o dedo com suavização por tempo); `pour-store.js` guarda os 96 quadros comprimidos e abre só os vizinhos do atual, para não gastar memória. Baixa só depois da primeira rolagem. Com "reduzir movimento", economia de dados ou sem JavaScript, fica a imagem final.
- **Lista** (`drink-list.js`): guarda no navegador só o código e a quantidade. Nome e preço vêm sempre do HTML (`<data value>`), e o kit é uma opção à parte (`codigo+kit`); se a bebida sair do cardápio, sai da lista. `drink-list-text.js` monta a mensagem única.

## O convite da turma

Três arquivos, um trabalho cada: `crew-invite-text.js` monta os textos, `crew-invite-image.js` desenha a imagem em um canvas de 1080 × 1350 e `crew-invite.js` liga o formulário ao envio. Nada vai para servidor.

O envio usa a Web Share API com arquivo. Onde o aparelho não aceita, o botão "Enviar no grupo" some e fica "Baixar a imagem". Sem JavaScript, a seção não aparece e "Convidar a turma" manda um convite em texto.

## Os copos

São imagens em 3D feitas com o Blender por `tools/assets/copos.py`: vidro, gelo e líquido são geometria, e a luz é calculada. O site recebe só o WebP pronto, sem 3D no navegador.

## Outras decisões

**O convite não leva número.** A pessoa escolhe o amigo ou o grupo. Os links para a loja levam o número de `data/store.js`.

**O mapa só carrega depois do toque.** O `iframe` do Google é pesado e recebe dados do visitante. A CSP libera `frame-src` apenas para o Google Maps.

**Sem JavaScript**, o cardápio, o endereço, rota e telefone continuam funcionando.

## Segurança

Texto vindo de `data/campaigns.js` passa por `escapeHtml`. A CSP só aceita scripts do próprio site; o pequeno script do `<head>` é liberado por hash, e `npm test` acusa se um mudar sem o outro. Não há chave, senha ou formulário que envie dados. O navegador guarda só a confirmação de idade e a lista de bebidas.
