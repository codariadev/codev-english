# Codev English

App Android de inglês feito para o Lucas: compreensão boa, trava ao montar frase e falar. Treina reflexo de produção oral com frase de trabalho, não vocabulário solto.

## Visual

Fundo claro, trilha serpenteante com nós redondos grandes, cores vivas por unidade, botões 3D, barra de progresso e mascote próprio do Codev. A 1.0.1 instala por cima da 1.0.0 sem perder progresso.

## Como usar

1. Abre a trilha e toca na lição aberta.
2. Cada lição leva de 3 a 5 minutos: ouvir e repetir, transformar, montar com blocos, completar, produzir frase própria e ritmo cronometrado.
3. Fala sempre em voz alta. Marca Travou, Quase ou Saiu com honestidade, é isso que agenda a revisão.
4. Quando a aba Revisão mostrar número, faz a revisão antes de abrir lição nova.

## Trilha

I need to, I'm going to, I have to, Can/Could you, I think, When/If e Revisão falada. Três lições por unidade, desbloqueio em sequência. Revisão espaçada simples: 1, 3, 7, 16 e 35 dias conforme a nota.

## Instalar e atualizar

- Instalar: abrir `codev-english-1.0.1.apk` no Android e confirmar a instalação. Se pedir, permitir instalar de fonte desconhecida só para este arquivo.
- Atualizar: instalar o APK novo por cima, sem desinstalar. Mesma chave de assinatura, progresso mantido.
- Desinstalar apaga o progresso, porque tudo fica só no aparelho, sem login e sem servidor.

## Técnica

WebView offline com HTML/CSS/JS em `assets/`, voz pelo TextToSpeech do Android em inglês americano, com botão 0,75x. Sem microfone nesta versão: a autoavaliação Travou/Quase/Saiu substitui correção de pronúncia, sem fingir que o app ouviu. Progresso em armazenamento local do app.

Build: `./build.sh` gera e assina o APK em `~/workspace/your_files/codev-english/`. A chave fica em `codev-english.keystore` neste projeto e precisa ser guardada: sem ela, atualização por cima não instala.

## 1.0.2 — voz, blocos e backup fora do CRM

- **Falar e comparar:** nos exercícios de ouvir/repetir e transformar, o botão vermelho usa o reconhecimento de voz do Android (permissão de microfone na primeira vez), mostra a transcrição e compara palavra por palavra: certas em verde, faltantes riscadas em vermelho, diferentes listadas, nota em %. Não é análise fina de pronúncia. O áudio não vai para servidor nosso; o serviço de voz do aparelho pode usar a internet dele. Sem reconhecimento, sem internet ou com permissão negada, cai na autoavaliação Travou/Quase/Saiu.
- **Blocos por palavras:** "⌫ Apagar palavra" tira só a última, um toque por palavra. Tocar numa palavra já montada tira só ela. "Limpar tudo" continua, separado e menor.
- **Backup/nuvem (fora do CRM):** no Placar, Exportar backup abre o compartilhamento do Android para guardar no Drive, Proton Drive ou Arquivos; Copiar código copia o backup; Importar e mesclar restaura colando o backup, mesclando sem apagar o progresso maior (XP maior, lições unidas, dias unidos, revisão mais distante). Automático opcional: sincronizar com repositório privado do GitHub do próprio Lucas, token fino colado só no aparelho, nunca no APK nem no chat. Sem token, o manual já resolve troca de aparelho.
- Instala por cima da 1.0.1, mesma chave, progresso mantido. Permissões novas: microfone (voz) e internet (reconhecimento do aparelho e sincronização opcional).

## 1.0.3 — correção do reconhecimento de voz

Bug relatado no aparelho: demorava para iniciar, já dava erro e, quando iniciava logo após o clique, bugava e não ouvia. Causa provável: a tela dizia "Ouvindo… fala agora" antes de o serviço estar pronto, o reconhecedor anterior era destruído e um novo criado na mesma hora (serviço ocupado/erro de cliente), sem resultados parciais, sem cancelar e com erro genérico.

Correção:
- Estados reais na tela: **Preparando o microfone… ainda não fala** → **Ouvindo agora — fala a frase** (só no `onReadyForSpeech`) → **Comparando…**. Barra de nível do microfone e transcrição parcial enquanto fala.
- Clique duplo ignorado, botão **Cancelar escuta**, timeouts claros (preparar 9s, ouvir 14s, comparar 7s, vigia na tela 25s) e limpeza da instância anterior com espera de 400ms antes de criar outra.
- Erro de cliente/ocupado/desconectado antes de falar: tenta de novo uma vez sozinho após 800ms.
- Erros traduzidos com código (rede 1/2, microfone 3, servidor 4, cliente 5, sem fala 6, não entendeu 7, ocupado 8, permissão 9, muitas tentativas 10, desconectado 11, idioma 12/13). Erro não perde o exercício: tentar de novo ou Travou/Quase/Saiu.
- A voz do app (TTS) para antes de ouvir, para não disputar o áudio. Idioma en-US com preferência forçada, resultados parciais ligados.
- Instala por cima da 1.0.2, mesma chave, progresso mantido.

## 1.0.4 — tela de fala do sistema (fim do erro 8)

Reteste da 1.0.3 no aparelho do Lucas: erro 8, reconhecimento ocupado. O reconhecedor embutido (`SpeechRecognizer`) retorna ocupado nesse aparelho, então a estratégia mudou:

- **Caminho principal:** o botão **Falar e comparar** abre a tela de fala do Android/Google do aparelho (`RecognizerIntent.ACTION_RECOGNIZE_SPEECH`), com idioma en-US, prompt "Fala: <frase>", resultados parciais pedidos e até 3 alternativas. A transcrição volta para o app e a comparação palavra por palavra continua igual.
- Cancelar na tela do sistema, voltar sem transcrição, não haver tela de reconhecimento ou permissão negada: nada trava nem perde o exercício; aparece Tentar de novo e Travou/Quase/Saiu.
- O reconhecedor embutido virou só reserva para aparelho sem tela de fala do sistema. Ele não bloqueia mais o caminho principal.
- A voz do app (TTS) para antes de abrir a tela de fala. Abrir a tela do sistema não cancela a escuta ao pausar o app.
- Instala por cima da 1.0.3, mesma chave, progresso mantido.

## 1.0.5 — comparação justa
- Até 5 alternativas do reconhecedor; vale a que melhor casa com a frase alvo.
- Palavra parecida/som trocado conta quase certa; aprovação com 75% (estrutura e palavras, não pronúncia perfeita).
- Tela "Ouvi perto disso" com certa/quase/não ouvi; abaixo do limiar, tentar de novo ou marcar Saiu manualmente.

## 1.0.6 — atualização pelo app via GitHub Releases

- No Placar, **Procurar atualização** consulta as Releases públicas de `codariadev/codev-english`, compara com a versão instalada e, havendo versão nova, mostra versão e notas e oferece **Baixar e instalar**.
- O download só aceita APK das Releases oficiais desse repositório. Nada baixa nem instala silenciosamente: o Android pede a confirmação e, na primeira vez, pode pedir liberar "Instalar apps desconhecidos" para o Codev English.
- Instala por cima, mesma chave, progresso mantido. Temporada 2 e correções futuras chegam por esse botão, sem baixar arquivo manualmente de novo.
- Repositório público sem segredos: keystore, senha da chave, token e progresso nunca vão para o GitHub (ver `.gitignore`). O APK assinado de cada versão entra em `releases/*.apk.b64` e o workflow `.github/workflows/publicar-release.yml` publica a Release correspondente.

## 1.1.0 — temporadas B1/B2, trilha informal e nível visível

- **Temporada 1 (A2 → B1):** as 21 lições originais, na mesma ordem, sem mexer no progresso salvo.
- **Temporada 2 (B1, formal de trabalho):** 6 unidades e 18 lições — I've already/Have you ever, will/might/probably, should/shouldn't, more/less than, because/so/although, would like/would rather.
- **Temporada 3 (B2, formal de trabalho):** 6 unidades e 18 lições — If I were/would, unless/as long as, passiva is done/was built, he said/she asked, which/that/who, The issue is/It depends para reunião, negociação, suporte e explicação técnica.
- **Trilha informal (B1 informal):** 3 unidades e 9 lições de gíria leve e conversa do dia a dia, separada, rotulada "Informal — não usar com cliente" e depois das temporadas formais.
- Total: 22 unidades e 66 lições, mesmo formato: ouvir/repetir com voz tolerante, transformar falando antes de revelar, blocos palavra por palavra, lacuna, frase própria de trabalho, ritmo cronometrado e revisão espaçada 1/3/7/16/35 dias por unidade.
- **Nível CEFR visível:** cartão "Nível atual na trilha" no topo da trilha e do placar (A2, A2 → B1, B1, B1 → B2 ou B2 conforme o progresso formal), selo de nível em cada temporada, em cada unidade e no topo de cada lição. É nível da trilha/progresso neste app, não certificado oficial. A trilha informal não entra no nível formal.
- Progresso e backup compatíveis com as versões anteriores: mesmo pacote, mesma chave, mesma chave de armazenamento e mesmo formato/mescla de backup. Instalar por cima, sem desinstalar.
- Atualização pelo app: o repositório público `codariadev/codev-english` existe desde 2027-01-01 e as Releases públicas dele são a fonte do botão **Procurar atualização** no Placar. O workflow `.github/workflows/publicar-release.yml` publica a Release de cada APK em `releases/*.apk.b64`; a integração do Muse não tem permissão para subir arquivo de workflow, então esse arquivo entra uma vez pela mão do Lucas no GitHub. Quem está na 1.0.6 ou anterior instala a 1.1.0 uma vez pelo APK da Release, por cima e sem desinstalar; da 1.1.0 em diante, versão nova chega pelo botão, com confirmação do Android.

## 1.1.1 — lição sem rolagem, Continuar fixo e Falar a frase

- Durante a lição a tela é fixa, sem rolagem: topo enxuto (sair, progresso, XP e nível/contagem curtos, ex.: A2 → B1 · 5 de 12), exercício no meio com menos informação e **Continuar** sempre visível embaixo, liberando só depois da resposta. A barra Trilha/Revisão/Placar some durante a lição e volta ao sair ou terminar.
- Vale para todos os exercícios: ouvir/repetir, transformar, blocos palavra por palavra, lacuna, frase própria, ritmo cronometrado e revisão. Feedback de blocos/lacuna/frase própria fica na tela até tocar em Continuar, sem avanço automático por tempo.
- O botão "Já falei, mostra" saiu. No lugar, **Falar a frase** abre o microfone/tela de fala do Android, mostra **Ouvindo…**, depois o resultado compacto (Saiu/Quase/ainda não, "Ouvi perto disso", frase certa, palavras certa/quase/não ouvi e **Ouvir a certa**), com a mesma comparação tolerante: melhor de até 5 alternativas, palavra parecida conta quase certa e passa com 75% — estrutura e palavras, não pronúncia perfeita. Abaixo do limiar dá para tentar de novo ou marcar "Falei certo — Saiu". Sem microfone, sem permissão ou com erro, aparece a autoavaliação Travou/Quase/Saiu e a lição não trava.
- A tela de fala do Android não mostra mais a frase alvo no prompt, para o transformar continuar sendo sem ler a resposta.
- Mesmo pacote e mesma chave, progresso e backup compatíveis: instala por cima da 1.1.0, sem desinstalar, e chega pelo botão **Procurar atualização** no Placar.
