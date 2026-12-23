# Relatório de testes

Versão 2.0.0, 23 de dezembro de 2026. Chromium com tela simulada, no servidor local. Repita com `npm test` e `npm run test:browser`.

## Resultado

| O quê | Como | Resultado |
|---|---|---|
| Dados, busca, lista, mensagens, arquivos e CSP | `npm test` | 25 de 25 |
| 360×640, 412×915, 820×1180, 1366×768 e 1920×1080 | `npm run test:browser` | Passou nas cinco |
| Movimento reduzido e página 404 | `npm run test:browser` | Passou |
| Acessibilidade (axe-core), 1440 e 390 px | manual | Nenhuma violação |
| Contraste medido na imagem da tela | manual | AA nos textos conferidos |
| Sem JavaScript e com `main.js` bloqueado | manual | Texto e contato visíveis; o catálogo depende de JavaScript |

Em cada tela, o teste confere: pergunta de idade, imagens carregadas, ausência de rolagem lateral, alvos de toque, número e texto de todos os links do WhatsApp, filtro, busca, lista, galeria, menu e erros no console.

## Desempenho

Medição de laboratório, sem compressão do servidor.

| Tela | Condição | LCP | CLS | Baixado até a página ficar pronta |
|---|---|---|---|---|
| Celular | 1,6 Mbps, 150 ms, processador 4× mais lento | 2,1 s | 0,002 | 288 KB |
| Computador | sem limite | 0,2 s | 0,001 | 287 KB |

Metas do Google: LCP até 2,5 s e CLS até 0,1. Os quadros da abertura (2,1 MB no celular e 2,5 MB no computador) só baixam depois disso, e não baixam com economia de dados ligada.

## Defeitos encontrados e corrigidos

- A pergunta de idade fechava com Esc no Chrome.
- Logotipo e painel tinham menos de 44 px de altura no celular.
- A barra fixa do celular apagava uma faixa no topo da abertura.
- A animação do texto da abertura atrasava o LCP para 2,7 s.

## Não testado

- Aparelhos físicos, Safari e Firefox.
- Envio real de mensagem: os testes conferem o link, não enviam nada à loja.
- INP, que depende de visitantes reais.

## Checklist de entrega: depende da loja

- [ ] Horário de atendimento, entrega e formas de pagamento
- [ ] Preços atuais e volumes que faltam
- [ ] Arquivo oficial do logotipo
- [ ] Autorização de uso das fotos
- [ ] Perfil da Empresa no Google com o mesmo nome, endereço e telefone do site
- [ ] Aprovação final
