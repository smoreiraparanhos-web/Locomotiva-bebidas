# Relatório de testes

Versão 8.0.0, 25 de dezembro de 2026. Chromium com tela simulada, no servidor local. Repita com `npm test` e `npm run test:browser`.

## Resultado

| O quê | Como | Resultado |
|---|---|---|
| Links, lista, busca, campanhas, arquivos, SEO e CSP | `npm test` | 16 de 16 |
| 360×640, 412×915, 820×1180, 1366×768 e 1920×1080 | `npm run test:browser` | Passou nas cinco |
| Busca, lista, convite da turma (baixar e enviar), copiar endereço, sem JavaScript e página 404 | `npm run test:browser` | Passou |
| Acessibilidade (axe-core), 1366 e 390 px | manual | Nenhuma violação |

Em cada tela, o teste confere: pergunta de idade, "Como chegar" à vista na chegada, as 32 bebidas inteiras no cartão, imagens, rolagem lateral, alvos de toque, número dos links do WhatsApp, atalhos que não ficam atrás do topo, mapa e erros no console.

## Desempenho

Medição de laboratório, sem compressão do servidor.

| Tela | Condição | LCP | Baixado sem rolar a página |
|---|---|---|---|
| Celular | 1,6 Mbps, 150 ms, processador 4× mais lento | 2,1 s | 656 KB |
| Computador | sem limite | 0,1 s | 912 KB |

Meta do Google para o LCP: até 2,5 s.

## Defeitos encontrados e corrigidos na versão 8

- Endereço caía para a linha de baixo no topo em tela de 360 px.
- Latas pequenas demais no cartão.
- Título da categoria encoberto pela imagem do copo no computador.
- Acento do nome da turma encostava em "Encontro marcado".

## Não testado

- Aparelhos físicos, Safari e Firefox.
- Envio real de mensagem: os testes conferem o link.
- Mapa real do Google: o teste usa uma página simulada no lugar.

## Checklist de entrega: depende da loja

- [ ] Preço de Tanqueray London Dry e Tanqueray Malacca
- [ ] Tabela completa: os preços vêm de destaques antigos do Instagram
- [x] Horário de funcionamento (ficha da loja no Google, 25/12/2026)
- [ ] Fotos do salão, da sinuca, da fachada e da turma, com autorização
- [ ] Como funciona a sinuca e a sessão de narguilé
- [ ] Arquivo oficial do logotipo
- [ ] Autorização de uso das fotos atuais
- [ ] Perfil da Empresa no Google com o mesmo nome, endereço e telefone do site
- [ ] Aprovação final
