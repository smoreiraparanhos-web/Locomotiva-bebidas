# Prompt de melhorias

Cole no Claude Code, dentro deste repositório. Ele aciona o agente `.claude/agents/locomotiva.md`, que já conhece as regras do projeto.

## 1. Propor

```text
Use o agente locomotiva no modo Propor.

Objetivo: fazer mais gente ir à Locomotiva hoje à noite. A proposta do site é
"Cardápio de bar em forma de aplicativo, lugar de gente feliz."

Quem visita: maior de 18 anos, de Eldorado do Sul, no celular, saindo do
serviço e decidindo com a turma aonde ir.

Pontos de partida. Confira se ainda valem:
- O horário não aparece no site.
- Não há foto do salão, da fachada nem da turma.
- Não há medição de cliques em "Como chegar" e "Convidar a turma".

Entregue até cinco melhorias em ordem de efeito. Separe o que dá para fazer já
do que depende de dado da loja. Não altere arquivos.
```

## 2. Implementar

Depois de escolher, uma melhoria por vez:

```text
Use o agente locomotiva no modo Implementar.

Melhoria aprovada: [cole aqui o item da proposta]
Dados da loja: [horário, eventos, fotos ou "nenhum"]
Pode mudar no visual: [o que você aprovou ou "nada"]

Abra um pull request com as telas de antes e depois. Não faça merge.
```

## O que pedir à loja

Isto destrava mais resultado do que qualquer efeito visual:

- Horário de cada dia da semana.
- Fotos do salão, da sinuca, do neon, da fachada e da turma, com autorização.
- Como funciona a sinuca e a sessão de narguilé: valor, espera, reserva.
- Eventos e jogos no telão, para a seção "Na programação".
- Logotipo em arquivo.
