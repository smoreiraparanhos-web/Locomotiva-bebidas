# Relatório de testes

Versão 3.0.0, 23 de dezembro de 2026. Chromium com tela simulada, no servidor local. Repita com `npm test` e `npm run test:browser`.

## Resultado

| O quê | Como | Resultado |
|---|---|---|
| Dados, busca, lista, mensagens, arquivos e CSP | `npm test` | 24 de 24 |
| 360×640, 412×915, 820×1180, 1366×768 e 1920×1080 | `npm run test:browser` | Passou nas cinco |
| Movimento reduzido e página 404 | `npm run test:browser` | Passou |
| Acessibilidade (axe-core), 1366 e 390 px | manual | Nenhuma violação |
| Sem JavaScript | manual | Texto e contato visíveis; o catálogo depende de JavaScript |

Em cada tela, o teste confere: pergunta de idade, imagens carregadas, ausência de rolagem lateral, alvos de toque, número e texto de todos os links do WhatsApp, filtro, busca, lista, galeria, mapa, menu e erros no console.

## Desempenho

Medição de laboratório, sem compressão do servidor.

| Tela | Condição | LCP | Baixado sem rolar a página |
|---|---|---|---|
| Celular | 1,6 Mbps, 150 ms, processador 4× mais lento | 1,3 s | 270 KB |
| Computador | sem limite | 0,1 s | 542 KB |

CLS até 0,005. Metas do Google: LCP até 2,5 s e CLS até 0,1. Na versão 2, a abertura baixava mais 2,1 MB no celular e 2,5 MB no computador depois da página pronta.

## Defeitos encontrados e corrigidos na versão 3

- Em monitor largo, os botões da abertura ficavam espremidos ao lado do título.
- No tablet, "Whiskies" passava por cima das garrafas. Há teste para isso.
- Entre 960 e 1200 px, o menu quebrava em duas linhas.
- No celular, as abas de categoria criavam rolagem lateral na página.
- Acentos dos títulos encostavam na linha de cima.

## Não testado

- Aparelhos físicos, Safari e Firefox.
- Envio real de mensagem: os testes conferem o link, não enviam nada à loja.
- Mapa real do Google: o teste usa uma página simulada no lugar.
- INP, que depende de visitantes reais.

## Checklist de entrega: depende da loja

- [ ] Horário de atendimento, entrega e formas de pagamento
- [ ] Preços atuais e volumes que faltam
- [ ] Arquivo oficial do logotipo
- [ ] Fotos em alta da fachada e do interior; fotos de refrigerantes, energéticos e águas
- [ ] Autorização de uso das fotos
- [ ] Perfil da Empresa no Google com o mesmo nome, endereço e telefone do site
- [ ] Aprovação final
