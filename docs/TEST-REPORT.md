# Relatório de testes

Versão 5.0.0, 23 de dezembro de 2026. Chromium com tela simulada, no servidor local. Repita com `npm test` e `npm run test:browser`.

## Resultado

| O quê | Como | Resultado |
|---|---|---|
| Física da sinuca, convite, arquivos, SEO e CSP | `npm test` | 19 de 19 |
| 360×640, 412×915, 820×1180, 1366×768 e 1920×1080 | `npm run test:browser` | Passou nas cinco |
| Partida inteira só pelo teclado, mesa em 3D, imagem da comanda, sem JavaScript e página 404 | `npm run test:browser` | Passou |
| Acessibilidade (axe-core), 1366 e 390 px | manual | Nenhuma violação |

Em cada tela, o teste confere: pergunta de idade, botão do topo inteiro, uma tacada de verdade, a comanda e o convite, imagens, rolagem lateral, alvos de toque, número dos links do WhatsApp, barra do celular, mapa e erros no console.

## Desempenho

Medição de laboratório, sem compressão do servidor.

| Tela | Condição | LCP | Baixado sem rolar a página |
|---|---|---|---|
| Celular | 1,6 Mbps, 150 ms, processador 4× mais lento | 0,8 s | 380 KB |
| Computador | sem limite | 0,1 s | 408 KB |

Meta do Google para o LCP: até 2,5 s.

## Defeitos encontrados e corrigidos na versão 5

- A comanda passava da lateral em telas de 360 px ou menos.
- No celular, a mesa saía cortada; agora a câmera calcula o enquadramento.
- A faixa de fotos não aceitava rolagem pelo teclado.
- Em aparelho sem placa de vídeo o jogo travava; agora troca para a mesa simples.

## Não testado

- Aparelhos físicos, Safari e Firefox.
- Fluidez da mesa 3D em placa de vídeo real: aqui ela rodou por software, no processador.
- Envio real de mensagem: os testes conferem o link.
- Mapa real do Google: o teste usa uma página simulada no lugar.

## Checklist de entrega: depende da loja

- [ ] Horário de funcionamento
- [ ] Fotos do salão, da sinuca, da fachada e da turma, com autorização
- [ ] Como funciona a sinuca e a sessão de narguilé
- [ ] Arquivo oficial do logotipo
- [ ] Autorização de uso das fotos atuais
- [ ] Perfil da Empresa no Google com o mesmo nome, endereço e telefone do site
- [ ] Aprovação final
