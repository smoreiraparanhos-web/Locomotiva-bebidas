# Auditoria da versão 1

Feita antes de qualquer alteração, no commit `ad6cd5a`.

## Decisão de identidade

A versão 1 vendia uma destilaria fictícia (Caldeira, Fornalha, Noturno). O briefing pedia para distinguir dois caminhos: A, evoluir a ficção, ou B, apresentar a loja real. O material recebido resolve por **B**: perfil do Instagram com endereço e WhatsApp, e 35 fotos feitas na loja. Nenhum produto, texto ou promessa da destilaria foi reaproveitado, porque um cliente real poderia tentar comprar algo que não existe.

## O que foi encontrado

| Área | Situação | Destino |
|---|---|---|
| Animação da garrafa (48 quadros ligados à rolagem) | Boa ideia, bem executada | Evoluída: agora é a locomotiva, com vapor ao vivo |
| Confirmação de idade | Funciona | Mantida, reescrita |
| JavaScript em módulos | Bem separado | Mantido como princípio |
| Janelas de produto e artigo | Conteúdo fictício em HTML dentro do JS | Substituídas por cards gerados de dados |
| WhatsApp | Número vazio: o link abria sem destinatário | Número real |
| CSS | Um arquivo de 386 linhas com todas as seções; estilos soltos no HTML gerado | Dividido por responsabilidade, com tokens |
| Fontes | Google Fonts, bloqueando a renderização | Hospedadas no site |
| SEO | Sem canonical, sitemap, robots nem dados estruturados; `og:image` relativo, que não abre no WhatsApp | Completo |
| Testes | Nenhum | Testes de dados e de navegador |
| `ferramentas/render/tomadas*.js`, `cena*.js` | Três e duas variantes do mesmo papel | Arquivadas |

Medição inicial: 69 requisições e 1,0 MB no computador, sem erro no console e sem rolagem lateral.

## Recuperação

Nada foi apagado. A versão 1 funciona em `archive/concept-distillery/` e o histórico do Git foi mantido (`git mv`). Para voltar atrás por completo, basta reverter o merge.
