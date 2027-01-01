# FMEA curto — temporadas e nível CEFR (1.1.0)

Verificação teórica antes da alteração, antecipando o que pode quebrar:

| Risco | Efeito | Prevenção nesta entrega |
|---|---|---|
| Reordenar unidades antigas | Progresso salvo por índice (`unidade:lição`) apontaria para lição errada | As 7 unidades/21 lições atuais ficam intactas e na mesma ordem; temporadas novas só entram depois |
| Backup antigo não importar | Perda de progresso ao trocar de aparelho | Mesmo formato de backup e mesma mescla; teste importa backup só com lições da Temporada 1 |
| Nível virar promessa de certificado | Lucas achar que o app certifica CEFR | Tela diz nível da trilha/progresso no app, não certificado oficial |
| Gíria misturar com cliente | Frase informal usada em reunião | Informal é trilha separada, rotulada, depois das formais, com aviso em cada unidade |
| Desbloqueio pular temporada | Lição B2 aberta sem base | Desbloqueio sequencial continua valendo entre temporadas |
| Revisão espaçada quebrar | Estrutura nova nunca volta | Revisão continua por unidade (`id`), intervalos 1/3/7/16/35 |
| Voz reprovar frase longa B2 | Frustração e trava | Mesma comparação tolerante: melhor alternativa, quase certa, aprovação em 75%, botão Falei certo |
| Atualização por cima perder dados | Progresso some | Mesmo pacote e mesma chave; versionCode sobe; instalar sem desinstalar |
| Repo público não existir | Botão de atualização não achar Release | Conferido em 2027-01-01: `codariadev/codev-english` ainda não existe; não afirmar que está ligado |

Folha de verificação depois: build reproduzível, testes de conteúdo/progresso/backup/voz/atualização, screenshots mobile da trilha com nível e temporadas, conferência visual, SHA-256 e certificado igual ao da 1.0.6.
