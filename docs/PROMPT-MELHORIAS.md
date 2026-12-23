# Prompt de melhorias

Cole no Claude Code, dentro deste repositório. Ele aciona o agente `.claude/agents/locomotiva.md`, que já conhece as regras do projeto.

## 1. Propor

```text
Use o agente locomotiva no modo Propor.

Objetivo: fazer mais visitantes chegarem ao WhatsApp com uma lista pronta, sem
perder a identidade da locomotiva e deixando o site mais leve.

Quem visita: morador de Eldorado do Sul, no celular, muitas vezes à noite,
querendo saber se tem, quanto custa e se está aberto.

Pontos de partida, medidos em 23/12/2026. Confira se ainda valem:
- Os 32 produtos mostram "Valor sob consulta", e o horário não aparece.
- Rolando a página, o catálogo começa depois de 6 telas no celular (390 x 844)
  e de 11 no computador (1366 x 768).
- A animação da abertura baixa cerca de 2,1 MB no celular depois que a página
  fica pronta.
- Vodkas, gins e licores têm fotos com luz roxa, que esconde a cor do rótulo.
- Não há compra por ocasião nem sugestão de complemento.
- Não há medição de cliques no WhatsApp.

Referências: estude o princípio, não copie o visual.
- The Whisky Exchange e Master of Malt: como organizam catálogo grande.
- Uisuki: como ajuda quem não sabe escolher.
- Varani Gin (Awwwards): como a rolagem conta uma história.

Entregue até cinco melhorias em ordem de efeito. Separe o que dá para fazer já
do que depende de dado da loja. Não altere arquivos.
```

## 2. Implementar

Depois de escolher, uma melhoria por vez:

```text
Use o agente locomotiva no modo Implementar.

Melhoria aprovada: [cole aqui o item da proposta]
Dados da loja: [preços, horário, entrega ou "nenhum"]
Pode mudar no visual: [o que você aprovou ou "nada"]

Abra um pull request com as telas de antes e depois. Não faça merge.
```

## O que pedir à loja

Isto destrava mais resultado do que qualquer efeito visual:

- Preço dos produtos mais vendidos. Dá para começar por dez.
- Horário de cada dia da semana.
- Se entrega, em quais bairros, por quanto e quais formas de pagamento aceita.
- Quais kits monta e o que vem em cada um.
- Fotos com luz branca dos rótulos que ficaram roxos.
