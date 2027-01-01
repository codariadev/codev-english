"use strict";
const UNIDADES = [
{ id:"need", titulo:"I need to", foco:"O que você precisa fazer", cor:"#B565D8",
  licoes:[
   { nome:"Prazo e entrega", frases:[
     {en:"I need to finish the project today.", pt:"Preciso terminar o projeto hoje."},
     {en:"I need to send the invoice now.", pt:"Preciso enviar a fatura agora."},
     {en:"I need to fix this bug first.", pt:"Preciso corrigir este bug primeiro."},
     {en:"I need to deploy the update tonight.", pt:"Preciso publicar a atualização hoje à noite."}],
     transforma:[
     {de:"I need to finish the project today.", para:"She needs to finish the project today.", ordem:"Troca para ela: she"},
     {de:"I need to send the invoice now.", para:"I needed to send the invoice yesterday.", ordem:"Passado, ontem"},
     {de:"I need to fix this bug first.", para:"I don't need to fix this bug first.", ordem:"Negativa"},
     {de:"I need to deploy the update tonight.", para:"Do you need to deploy the update tonight?", ordem:"Pergunta para você"}],
     lacuna:{antes:"I need to", depois:"the client before Friday.", certa:"call", opcoes:["call","calls","called"]},
     produz:"Diz uma coisa que você precisa fazer hoje no trabalho. Começa com I need to." },
   { nome:"Cliente e reunião", frases:[
     {en:"I need to talk to the client first.", pt:"Preciso falar com o cliente primeiro."},
     {en:"I need to confirm the deadline with you.", pt:"Preciso confirmar o prazo com você."},
     {en:"I need to check the payment today.", pt:"Preciso verificar o pagamento hoje."},
     {en:"I need to review the contract again.", pt:"Preciso revisar o contrato de novo."}],
     transforma:[
     {de:"I need to talk to the client first.", para:"He needs to talk to the client first.", ordem:"Troca para ele: he"},
     {de:"I need to confirm the deadline with you.", para:"I will need to confirm the deadline with you.", ordem:"Futuro: will"},
     {de:"I need to check the payment today.", para:"I don't need to check the payment today.", ordem:"Negativa"},
     {de:"I need to review the contract again.", para:"Do I need to review the contract again?", ordem:"Pergunta: eu preciso?"}],
     lacuna:{antes:"She needs to", depois:"the proposal today.", certa:"approve", opcoes:["approve","approves","approved"]},
     produz:"Diz o que você precisa confirmar com um cliente. Começa com I need to confirm." },
   { nome:"Sistema e suporte", frases:[
     {en:"I need to test the system again.", pt:"Preciso testar o sistema de novo."},
     {en:"I need to restart the server now.", pt:"Preciso reiniciar o servidor agora."},
     {en:"I need to back up the database first.", pt:"Preciso fazer backup do banco primeiro."},
     {en:"I need to answer the client today.", pt:"Preciso responder o cliente hoje."}],
     transforma:[
     {de:"I need to test the system again.", para:"We need to test the system again.", ordem:"Troca para nós: we"},
     {de:"I need to restart the server now.", para:"I needed to restart the server yesterday.", ordem:"Passado, ontem"},
     {de:"I need to back up the database first.", para:"I don't need to back up the database first.", ordem:"Negativa"},
     {de:"I need to answer the client today.", para:"Do you need to answer the client today?", ordem:"Pergunta para você"}],
     lacuna:{antes:"I need to", depois:"the new version tonight.", certa:"publish", opcoes:["publish","publishes","published"]},
     produz:"Diz o que você precisa testar ou corrigir. Começa com I need to." }
  ]},
{ id:"going", titulo:"I'm going to", foco:"Plano e próximo passo", cor:"#60a5fa",
  licoes:[
   { nome:"Plano de hoje", frases:[
     {en:"I'm going to deploy the update tonight.", pt:"Vou publicar a atualização hoje à noite."},
     {en:"I'm going to build the new feature tomorrow.", pt:"Vou construir a função nova amanhã."},
     {en:"I'm going to talk to the client today.", pt:"Vou falar com o cliente hoje."},
     {en:"I'm going to test the payment flow now.", pt:"Vou testar o fluxo de pagamento agora."}],
     transforma:[
     {de:"I'm going to deploy the update tonight.", para:"He's going to deploy the update tonight.", ordem:"Troca para ele: he"},
     {de:"I'm going to build the new feature tomorrow.", para:"I'm not going to build the new feature tomorrow.", ordem:"Negativa"},
     {de:"I'm going to talk to the client today.", para:"Are you going to talk to the client today?", ordem:"Pergunta para você"},
     {de:"I'm going to test the payment flow now.", para:"I was going to test the payment flow yesterday.", ordem:"Era o plano ontem: was"}],
     lacuna:{antes:"I'm going to", depois:"the system this week.", certa:"finish", opcoes:["finish","finishes","finished"]},
     produz:"Diz teu plano de hoje no trabalho. Começa com I'm going to." },
   { nome:"Proposta e preço", frases:[
     {en:"I'm going to send the proposal today.", pt:"Vou enviar a proposta hoje."},
     {en:"I'm going to explain the price tomorrow.", pt:"Vou explicar o preço amanhã."},
     {en:"I'm going to start the project on Monday.", pt:"Vou começar o projeto na segunda."},
     {en:"I'm going to show you the system first.", pt:"Vou te mostrar o sistema primeiro."}],
     transforma:[
     {de:"I'm going to send the proposal today.", para:"She's going to send the proposal today.", ordem:"Troca para ela: she"},
     {de:"I'm going to explain the price tomorrow.", para:"I'm not going to explain the price tomorrow.", ordem:"Negativa"},
     {de:"I'm going to start the project on Monday.", para:"Are you going to start the project on Monday?", ordem:"Pergunta para você"},
     {de:"I'm going to show you the system first.", para:"We're going to show you the system first.", ordem:"Troca para nós: we"}],
     lacuna:{antes:"She's going to", depois:"the contract tomorrow.", certa:"sign", opcoes:["sign","signs","signed"]},
     produz:"Diz o que você vai enviar ou mostrar para um cliente. Começa com I'm going to." },
   { nome:"Entrega e suporte", frases:[
     {en:"I'm going to fix the bug today.", pt:"Vou corrigir o bug hoje."},
     {en:"I'm going to update the system tonight.", pt:"Vou atualizar o sistema hoje à noite."},
     {en:"I'm going to call you after lunch.", pt:"Vou te ligar depois do almoço."},
     {en:"I'm going to check the server now.", pt:"Vou verificar o servidor agora."}],
     transforma:[
     {de:"I'm going to fix the bug today.", para:"He's going to fix the bug today.", ordem:"Troca para ele: he"},
     {de:"I'm going to update the system tonight.", para:"I'm not going to update the system tonight.", ordem:"Negativa"},
     {de:"I'm going to call you after lunch.", para:"Are you going to call me after lunch?", ordem:"Pergunta: você vai me ligar?"},
     {de:"I'm going to check the server now.", para:"I was going to check the server yesterday.", ordem:"Era o plano ontem: was"}],
     lacuna:{antes:"I'm going to", depois:"the client after the meeting.", certa:"call", opcoes:["call","calls","called"]},
     produz:"Diz teu próximo passo num suporte ou entrega. Começa com I'm going to." }
  ]},
{ id:"have", titulo:"I have to", foco:"Obrigação e urgência", cor:"#fb923c",
  licoes:[
   { nome:"Antes de começar", frases:[
     {en:"I have to check the server first.", pt:"Tenho que verificar o servidor primeiro."},
     {en:"I have to restart the service now.", pt:"Tenho que reiniciar o serviço agora."},
     {en:"I have to review the code again.", pt:"Tenho que revisar o código de novo."},
     {en:"I have to back up the database today.", pt:"Tenho que fazer backup do banco hoje."}],
     transforma:[
     {de:"I have to check the server first.", para:"She has to check the server first.", ordem:"Troca para ela: she"},
     {de:"I have to restart the service now.", para:"I had to restart the service yesterday.", ordem:"Passado, ontem"},
     {de:"I have to review the code again.", para:"I don't have to review the code again.", ordem:"Negativa"},
     {de:"I have to back up the database today.", para:"Do I have to back up the database today?", ordem:"Pergunta: eu tenho que?"}],
     lacuna:{antes:"He has to", depois:"the contract today.", certa:"sign", opcoes:["sign","signs","signed"]},
     produz:"Diz uma obrigação real de hoje. Começa com I have to." },
   { nome:"Contrato e pagamento", frases:[
     {en:"I have to sign the contract today.", pt:"Tenho que assinar o contrato hoje."},
     {en:"I have to confirm the payment first.", pt:"Tenho que confirmar o pagamento primeiro."},
     {en:"I have to send the invoice this week.", pt:"Tenho que enviar a fatura esta semana."},
     {en:"I have to talk to the client before Friday.", pt:"Tenho que falar com o cliente antes de sexta."}],
     transforma:[
     {de:"I have to sign the contract today.", para:"She has to sign the contract today.", ordem:"Troca para ela: she"},
     {de:"I have to confirm the payment first.", para:"I had to confirm the payment yesterday.", ordem:"Passado, ontem"},
     {de:"I have to send the invoice this week.", para:"I don't have to send the invoice this week.", ordem:"Negativa"},
     {de:"I have to talk to the client before Friday.", para:"Do you have to talk to the client before Friday?", ordem:"Pergunta para você"}],
     lacuna:{antes:"I have to", depois:"the deadline today.", certa:"confirm", opcoes:["confirm","confirms","confirmed"]},
     produz:"Diz o que você tem que fechar com um cliente. Começa com I have to." },
   { nome:"Urgência sem pânico", frases:[
     {en:"I have to fix this today.", pt:"Tenho que corrigir isso hoje."},
     {en:"I have to test the new version first.", pt:"Tenho que testar a versão nova primeiro."},
     {en:"I have to answer the client now.", pt:"Tenho que responder o cliente agora."},
     {en:"I have to finish the system this week.", pt:"Tenho que terminar o sistema esta semana."}],
     transforma:[
     {de:"I have to fix this today.", para:"We have to fix this today.", ordem:"Troca para nós: we"},
     {de:"I have to test the new version first.", para:"I had to test the new version yesterday.", ordem:"Passado, ontem"},
     {de:"I have to answer the client now.", para:"I don't have to answer the client now.", ordem:"Negativa"},
     {de:"I have to finish the system this week.", para:"Do you have to finish the system this week?", ordem:"Pergunta para você"}],
     lacuna:{antes:"She has to", depois:"the proposal first.", certa:"approve", opcoes:["approve","approves","approved"]},
     produz:"Diz a coisa mais urgente do teu dia. Começa com I have to." }
  ]},
{ id:"can", titulo:"Can / Could you", foco:"Pedir sem travar", cor:"#34d399",
  licoes:[
   { nome:"Pedido direto", frases:[
     {en:"Can you send me the file?", pt:"Você pode me enviar o arquivo?"},
     {en:"Can you check this error?", pt:"Você pode verificar este erro?"},
     {en:"Can you confirm the price?", pt:"Você pode confirmar o preço?"},
     {en:"Can we talk tomorrow?", pt:"Podemos falar amanhã?"}],
     transforma:[
     {de:"Can you send me the file?", para:"Could you send me the file, please?", ordem:"Mais educado: could + please"},
     {de:"Can you check this error?", para:"Could you check this error, please?", ordem:"Mais educado: could + please"},
     {de:"Can you confirm the price?", para:"Can you confirm the deadline?", ordem:"Troca preço por prazo"},
     {de:"Can we talk tomorrow?", para:"Can we talk today?", ordem:"Troca amanhã por hoje"}],
     lacuna:{antes:"Could you", depois:"me the logo, please?", certa:"send", opcoes:["send","sends","sent"]},
     produz:"Pede uma coisa real para um cliente. Começa com Can you ou Could you." },
   { nome:"Reunião e explicação", frases:[
     {en:"Could you explain that again, please?", pt:"Você poderia explicar isso de novo, por favor?"},
     {en:"Can you show me the system?", pt:"Você pode me mostrar o sistema?"},
     {en:"Could you test this version today?", pt:"Você poderia testar esta versão hoje?"},
     {en:"Can you call me after lunch?", pt:"Você pode me ligar depois do almoço?"}],
     transforma:[
     {de:"Could you explain that again, please?", para:"Could you explain the price again, please?", ordem:"Troca isso por o preço"},
     {de:"Can you show me the system?", para:"Could you show me the system, please?", ordem:"Mais educado: could + please"},
     {de:"Could you test this version today?", para:"Could you test this version tomorrow?", ordem:"Troca hoje por amanhã"},
     {de:"Can you call me after lunch?", para:"Can you call me tomorrow?", ordem:"Troca depois do almoço por amanhã"}],
     lacuna:{antes:"Can you", depois:"the contract today?", certa:"review", opcoes:["review","reviews","reviewed"]},
     produz:"Pede uma explicação ou teste. Começa com Could you." },
   { nome:"Cliente e prazo", frases:[
     {en:"Could you approve the proposal today?", pt:"Você poderia aprovar a proposta hoje?"},
     {en:"Can you send the payment this week?", pt:"Você pode enviar o pagamento esta semana?"},
     {en:"Could you confirm the deadline, please?", pt:"Você poderia confirmar o prazo, por favor?"},
     {en:"Can we start on Monday?", pt:"Podemos começar na segunda?"}],
     transforma:[
     {de:"Could you approve the proposal today?", para:"Could you approve the proposal tomorrow?", ordem:"Troca hoje por amanhã"},
     {de:"Can you send the payment this week?", para:"Could you send the payment this week, please?", ordem:"Mais educado: could + please"},
     {de:"Could you confirm the deadline, please?", para:"Could you confirm the price, please?", ordem:"Troca prazo por preço"},
     {de:"Can we start on Monday?", para:"Can we start tomorrow?", ordem:"Troca segunda por amanhã"}],
     lacuna:{antes:"Could you", depois:"the file today, please?", certa:"check", opcoes:["check","checks","checked"]},
     produz:"Pede aprovação, pagamento ou prazo. Começa com Could you." }
  ]},
{ id:"think", titulo:"I think", foco:"Opinião e proposta", cor:"#fbbf24",
  licoes:[
   { nome:"Opinião direta", frases:[
     {en:"I think this approach is better.", pt:"Acho que esta abordagem é melhor."},
     {en:"I think the price is fair.", pt:"Acho que o preço é justo."},
     {en:"I think the system is ready.", pt:"Acho que o sistema está pronto."},
     {en:"I think we need more time.", pt:"Acho que precisamos de mais tempo."}],
     transforma:[
     {de:"I think this approach is better.", para:"I don't think this approach is better.", ordem:"Negativa: I don't think"},
     {de:"I think the price is fair.", para:"Do you think the price is fair?", ordem:"Pergunta para você"},
     {de:"I think the system is ready.", para:"I thought the system was ready.", ordem:"Passado: thought / was"},
     {de:"I think we need more time.", para:"In my opinion, we need more time.", ordem:"Troca por: in my opinion"}],
     lacuna:{antes:"I think we should", depois:"today.", certa:"start", opcoes:["start","starts","started"]},
     produz:"Diz tua opinião sobre um projeto ou preço. Começa com I think." },
   { nome:"Proposta e decisão", frases:[
     {en:"I think we should start today.", pt:"Acho que devemos começar hoje."},
     {en:"I think this plan works for you.", pt:"Acho que este plano funciona para você."},
     {en:"In my opinion, we should wait.", pt:"Na minha opinião, devemos esperar."},
     {en:"I think the deadline is possible.", pt:"Acho que o prazo é possível."}],
     transforma:[
     {de:"I think we should start today.", para:"I don't think we should start today.", ordem:"Negativa: I don't think"},
     {de:"I think this plan works for you.", para:"Do you think this plan works for you?", ordem:"Pergunta para você"},
     {de:"In my opinion, we should wait.", para:"In my opinion, we should start.", ordem:"Troca esperar por começar"},
     {de:"I think the deadline is possible.", para:"I thought the deadline was possible.", ordem:"Passado: thought / was"}],
     lacuna:{antes:"I think the system is", depois:".", certa:"ready", opcoes:["ready","readily","readiness"]},
     produz:"Defende uma decisão de trabalho. Começa com I think we should." },
   { nome:"Discordar sem travar", frases:[
     {en:"I don't think this is the best way.", pt:"Não acho que este seja o melhor caminho."},
     {en:"I think we need a simpler system.", pt:"Acho que precisamos de um sistema mais simples."},
     {en:"In my opinion, the price is fair.", pt:"Na minha opinião, o preço é justo."},
     {en:"I think we can finish this week.", pt:"Acho que conseguimos terminar esta semana."}],
     transforma:[
     {de:"I don't think this is the best way.", para:"I think this is the best way.", ordem:"Afirmativa"},
     {de:"I think we need a simpler system.", para:"Do you think we need a simpler system?", ordem:"Pergunta para você"},
     {de:"In my opinion, the price is fair.", para:"I think the price is fair.", ordem:"Troca por: I think"},
     {de:"I think we can finish this week.", para:"I don't think we can finish this week.", ordem:"Negativa: I don't think"}],
     lacuna:{antes:"I don't think we", depois:"more time.", certa:"need", opcoes:["need","needs","needed"]},
     produz:"Discorda de uma ideia com educação. Começa com I don't think." }
  ]},
{ id:"when", titulo:"When / If", foco:"Condição e combinado", cor:"#f87171",
  licoes:[
   { nome:"Combinado com cliente", frases:[
     {en:"When the client pays, I start the project.", pt:"Quando o cliente paga, começo o projeto."},
     {en:"If the client pays today, I start tomorrow.", pt:"Se o cliente pagar hoje, começo amanhã."},
     {en:"When the system is ready, we launch it.", pt:"Quando o sistema estiver pronto, lançamos."},
     {en:"If it breaks, I fix it the same day.", pt:"Se quebrar, corrijo no mesmo dia."}],
     transforma:[
     {de:"When the client pays, I start the project.", para:"When the client pays, I start tomorrow.", ordem:"Troca o projeto por amanhã"},
     {de:"If the client pays today, I start tomorrow.", para:"If the client pays tomorrow, I start on Monday.", ordem:"Troca hoje/amanhã por amanhã/segunda"},
     {de:"When the system is ready, we launch it.", para:"If the system is ready, we launch it today.", ordem:"Troca when por if e soma hoje"},
     {de:"If it breaks, I fix it the same day.", para:"If it breaks, call me the same day.", ordem:"Troca eu corrijo por me liga"}],
     lacuna:{antes:"When you approve, I", depois:"the project.", certa:"start", opcoes:["start","starts","started"]},
     produz:"Faz um combinado real com cliente. Começa com When ou If." },
   { nome:"Prazo e entrega", frases:[
     {en:"When you approve the proposal, I start.", pt:"Quando você aprovar a proposta, começo."},
     {en:"If you need changes, tell me today.", pt:"Se precisar de mudanças, me fala hoje."},
     {en:"When the payment arrives, I publish it.", pt:"Quando o pagamento cair, publico."},
     {en:"If the deadline changes, I tell you first.", pt:"Se o prazo mudar, te aviso primeiro."}],
     transforma:[
     {de:"When you approve the proposal, I start.", para:"When you approve the proposal, I start tomorrow.", ordem:"Soma amanhã no fim"},
     {de:"If you need changes, tell me today.", para:"If you need changes, tell me tomorrow.", ordem:"Troca hoje por amanhã"},
     {de:"When the payment arrives, I publish it.", para:"If the payment arrives today, I publish it.", ordem:"Troca when por if e soma hoje"},
     {de:"If the deadline changes, I tell you first.", para:"When the deadline changes, I tell you first.", ordem:"Troca if por when"}],
     lacuna:{antes:"If it breaks, I", depois:"it today.", certa:"fix", opcoes:["fix","fixes","fixed"]},
     produz:"Liga prazo com pagamento ou aprovação. Começa com When." },
   { nome:"Suporte e problema", frases:[
     {en:"If you find a bug, send me a photo.", pt:"Se achar um bug, me manda uma foto."},
     {en:"When the update is ready, I call you.", pt:"Quando a atualização estiver pronta, te ligo."},
     {en:"If the system stops, restart it first.", pt:"Se o sistema parar, reinicia primeiro."},
     {en:"When we finish the test, we deploy it.", pt:"Quando terminarmos o teste, publicamos."}],
     transforma:[
     {de:"If you find a bug, send me a photo.", para:"If you find a bug, call me today.", ordem:"Troca manda foto por me liga hoje"},
     {de:"When the update is ready, I call you.", para:"When the update is ready, I call you tomorrow.", ordem:"Soma amanhã no fim"},
     {de:"If the system stops, restart it first.", para:"If the system stops, call me first.", ordem:"Troca reinicia por me liga"},
     {de:"When we finish the test, we deploy it.", para:"If we finish the test today, we deploy it.", ordem:"Troca when por if e soma hoje"}],
     lacuna:{antes:"When the system is ready, we", depois:"it.", certa:"launch", opcoes:["launch","launches","launched"]},
     produz:"Explica o que acontece se der problema. Começa com If." }
  ]},
{ id:"revisao", titulo:"Revisão falada", foco:"Mistura tudo, sem ler", cor:"#F5F0E8",
  licoes:[
   { nome:"Conta tua semana", frases:[
     {en:"I need to finish the system today.", pt:"Preciso terminar o sistema hoje."},
     {en:"I'm going to talk to the client tomorrow.", pt:"Vou falar com o cliente amanhã."},
     {en:"I have to test the payment flow first.", pt:"Tenho que testar o fluxo de pagamento primeiro."},
     {en:"I think we can launch this week.", pt:"Acho que conseguimos lançar esta semana."}],
     transforma:[
     {de:"I need to finish the system today.", para:"I needed to finish the system yesterday.", ordem:"Passado, ontem"},
     {de:"I'm going to talk to the client tomorrow.", para:"Are you going to talk to the client tomorrow?", ordem:"Pergunta para você"},
     {de:"I have to test the payment flow first.", para:"She has to test the payment flow first.", ordem:"Troca para ela: she"},
     {de:"I think we can launch this week.", para:"I don't think we can launch this week.", ordem:"Negativa: I don't think"}],
     lacuna:{antes:"When the client pays, I", depois:"tomorrow.", certa:"start", opcoes:["start","starts","started"]},
     produz:"Conta em voz alta o que você fez esta semana. Usa I need to, I'm going to e I think." },
   { nome:"Reunião relâmpago", frases:[
     {en:"Could you confirm the deadline, please?", pt:"Você poderia confirmar o prazo, por favor?"},
     {en:"When you approve, I start tomorrow.", pt:"Quando você aprovar, começo amanhã."},
     {en:"I think the price is fair.", pt:"Acho que o preço é justo."},
     {en:"I'm going to send the proposal today.", pt:"Vou enviar a proposta hoje."}],
     transforma:[
     {de:"Could you confirm the deadline, please?", para:"Could you confirm the price, please?", ordem:"Troca prazo por preço"},
     {de:"When you approve, I start tomorrow.", para:"If you approve today, I start tomorrow.", ordem:"Troca when por if e soma hoje"},
     {de:"I think the price is fair.", para:"Do you think the price is fair?", ordem:"Pergunta para você"},
     {de:"I'm going to send the proposal today.", para:"I'm not going to send the proposal today.", ordem:"Negativa"}],
     lacuna:{antes:"I have to", depois:"the server first.", certa:"check", opcoes:["check","checks","checked"]},
     produz:"Simula uma reunião curta: pede, propõe e combina. Fala sem ler." },
   { nome:"Dia de entrega", frases:[
     {en:"I have to deploy the update tonight.", pt:"Tenho que publicar a atualização hoje à noite."},
     {en:"If it breaks, I fix it today.", pt:"Se quebrar, corrijo hoje."},
     {en:"Can you test this version now?", pt:"Você pode testar esta versão agora?"},
     {en:"I need to confirm the payment first.", pt:"Preciso confirmar o pagamento primeiro."}],
     transforma:[
     {de:"I have to deploy the update tonight.", para:"I had to deploy the update yesterday.", ordem:"Passado, ontem"},
     {de:"If it breaks, I fix it today.", para:"If it breaks, call me today.", ordem:"Troca eu corrijo por me liga"},
     {de:"Can you test this version now?", para:"Could you test this version now, please?", ordem:"Mais educado: could + please"},
     {de:"I need to confirm the payment first.", para:"Do you need to confirm the payment first?", ordem:"Pergunta para você"}],
     lacuna:{antes:"I'm going to", depois:"the client today.", certa:"call", opcoes:["call","calls","called"]},
     produz:"Conta como vai ser tua próxima entrega, do começo ao fim, em voz alta." }
  ]}
];
