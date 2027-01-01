# FMEA — lição sem rolagem (1.1.1)

Pedido do Lucas em 2027-01-01, com preview aprovado: durante a lição não pode ter rolagem, barra inferior some, Continuar fixo embaixo liberando só depois da resposta, e "Já falei, mostra" sai — entra "Falar a frase" com microfone, estado Ouvindo, resultado e frase certa.

## Falhas previstas e prevenção

| # | Falha | Efeito | Prevenção |
|---|---|---|---|
| 1 | Exercício alto (blocos, voz com resultado, frase própria com teclado) estoura a altura e volta a rolar ou corta o Continuar | Lucas perde o botão ou a frase | Lição vira coluna de altura fixa `100dvh` com `overflow:hidden`; corpo flexível com `min-height:0`; fonte/espaçamento compactos e menores em telas baixas (media query por altura); Continuar fora do corpo, sempre visível |
| 2 | Barra Trilha/Revisão/Placar continua aparecendo na lição | Ocupa altura e distrai | Classe `em-licao` no body esconde a nav; removida ao sair/finalizar |
| 3 | Continuar libera antes da resposta ou avança duas vezes | Pula exercício ou conta XP dobrado | Estado pendente único: `responder()` grava pontos/acerto uma vez e só então habilita; clique no Continuar consome o pendente e desabilita |
| 4 | Resultado da voz (chips, frase certa, botões) não cabe junto da frase base | Corte ou rolagem no momento mais importante | Resultado compacto substitui a área de ação; frase base encolhe; chips menores; sem textos longos de explicação |
| 5 | Sem microfone/permissão/reconhecimento, exercício trava sem saída | Lição impossível de terminar | Erro/cancelamento mostra autoavaliação Travou/Quase/Saiu compacta; escolher libera o Continuar |
| 6 | Transformar revela a resposta antes de falar (prompt da tela do Android mostrava a frase alvo) | Exercício perde o sentido | Prompt da tela de fala vira genérico "Fala a frase em inglês"; resposta só aparece no resultado |
| 7 | Teclado aberto na frase própria empurra/corta a tela | Campo ou Continuar somem | Textarea menor; layout de altura fixa com corpo flexível; Continuar continua no rodapé da coluna |
| 8 | Ritmo cronometrado avança sozinho sem Continuar | Fluxo diferente do resto | Fim do ritmo grava pendente e libera o mesmo Continuar fixo |
| 9 | Lacuna/blocos avançavam por timer de 1,4s | Lucas não lê o feedback | Timer sai: feedback fica na tela e o Continuar libera |
| 10 | Progresso/backup quebram na troca de versão | Perde XP/lições | Mesma chave de armazenamento, mesmo formato e mescla; suíte testa backup antigo |
| 11 | Área segura (câmera frontal) corta topo/rodapé | Botão sob a barra do sistema | Padding com `--safe-*` mantido na coluna da lição |
| 12 | Atualização não chega ou instala outra chave | App não atualiza por cima | Mesmo pacote/chave, versionCode maior; Release conferida no endpoint latest |

## Verificação

- Screenshots de cada tipo de exercício em 390x844 e 360x640, conferidas visualmente, medindo `scrollHeight <= clientHeight` na lição.
- Suíte `?teste=1` rodada no Chromium headless.
- APK assinado com a mesma chave; SHA-256 registrado; Release v1.1.1 e `releases/latest` conferidos.
- Sem aparelho real: voz de verdade e instalação por cima ficam para o teste do Lucas via Procurar atualização.
