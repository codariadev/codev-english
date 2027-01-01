"use strict";
const TEMPORADAS = [
  { id:"t1", nome:"Temporada 1", nivel:"A2 → B1", registro:"Formal de trabalho", descricao:"Base para falar sem travar com cliente." },
  { id:"t2", nome:"Temporada 2", nivel:"B1", registro:"Formal de trabalho", descricao:"Experiência, previsão, conselho e comparação com cliente." },
  { id:"t3", nome:"Temporada 3", nivel:"B2", registro:"Formal de trabalho", descricao:"Reunião, negociação, suporte e explicação técnica." },
  { id:"informal", nome:"Trilha informal", nivel:"B1 informal", registro:"Informal — não usar com cliente", descricao:"Gíria leve e conversa do dia a dia, separada do trabalho." }
];
UNIDADES.forEach(u => { u.temporada = "t1"; u.nivel = u.id === "revisao" ? "B1" : "A2 → B1"; });

function L(nome, frases, transforma, lacuna, produz){
  return { nome,
    frases: frases.map(f => ({ en:f[0], pt:f[1] })),
    transforma: transforma.map(t => ({ de:t[0], para:t[1], ordem:t[2] })),
    lacuna: { antes:lacuna[0], depois:lacuna[1], certa:lacuna[2], opcoes:lacuna[3] },
    produz };
}
function U(id, titulo, foco, temporada, nivel, licoes){ return { id, titulo, foco, temporada, nivel, licoes }; }

UNIDADES.push(
U("experiencia","I've already / Have you ever","Experiência e resultado","t2","B1",[
 L("Já fiz isso",[
  ["I've already tested the payment flow.","Já testei o fluxo de pagamento."],
  ["I've already sent the proposal.","Já enviei a proposta."],
  ["We have finished the first version.","Terminamos a primeira versão."],
  ["She has approved the new design.","Ela aprovou o desenho novo."]],[
  ["I've already tested the payment flow.","I haven't tested the payment flow yet.","Negativa: haven't ... yet"],
  ["I've already sent the proposal.","Have you already sent the proposal?","Pergunta para você"],
  ["We have finished the first version.","We finished the first version yesterday.","Passado com ontem: finished"],
  ["She has approved the new design.","Has she approved the new design?","Pergunta: ela aprovou?"]],
  ["I've already","the system today.","tested",["tested","test","tests"]],
  "Conta o que você já fez num projeto. Começa com I've already."),
 L("Você já fez?",[
  ["Have you ever used this system?","Você já usou este sistema?"],
  ["Have you tested the new version yet?","Você já testou a versão nova?"],
  ["Have you received the payment?","Você recebeu o pagamento?"],
  ["Have you talked to the client today?","Você falou com o cliente hoje?"]],[
  ["Have you ever used this system?","I've never used this system.","Resposta: nunca usei"],
  ["Have you tested the new version yet?","I haven't tested the new version yet.","Resposta: ainda não"],
  ["Have you received the payment?","We haven't received the payment yet.","Resposta: nós ainda não"],
  ["Have you talked to the client today?","I talked to the client yesterday.","Passado com ontem"]],
  ["Have you","the proposal yet?","received",["received","receive","receives"]],
  "Pergunta se um cliente já fez algo. Começa com Have you ever ou Have you ... yet."),
 L("Desde quando",[
  ["I've worked with small businesses since 2024.","Trabalho com pequenos negócios desde 2024."],
  ["We've used this system for two months.","Usamos este sistema há dois meses."],
  ["She has lived here for five years.","Ela mora aqui há cinco anos."],
  ["I haven't seen the client since Monday.","Não vejo o cliente desde segunda."]],[
  ["I've worked with small businesses since 2024.","I've worked with small businesses for two years.","Troca desde 2024 por há dois anos"],
  ["We've used this system for two months.","We've used this system since November.","Troca há dois meses por desde novembro"],
  ["She has lived here for five years.","Has she lived here for five years?","Pergunta"],
  ["I haven't seen the client since Monday.","I saw the client on Monday.","Passado: vi na segunda"]],
  ["We've worked together","2025.","since",["since","for","from"]],
  "Conta desde quando você faz teu trabalho. Usa since ou for.")
]),
U("previsao","Will / might / probably","Decisão e previsão","t2","B1",[
 L("Decisão na hora",[
  ["I'll send the file today.","Envio o arquivo hoje."],
  ["I'll call you after the meeting.","Te ligo depois da reunião."],
  ["We'll start as soon as you approve.","Começamos assim que você aprovar."],
  ["I'll check the server right now.","Verifico o servidor agora mesmo."]],[
  ["I'll send the file today.","I won't send the file today.","Negativa: won't"],
  ["I'll call you after the meeting.","Will you call me after the meeting?","Pergunta para você"],
  ["We'll start as soon as you approve.","We won't start before you approve.","Negativa: não começamos antes"],
  ["I'll check the server right now.","I'll check the server tomorrow.","Troca agora por amanhã"]],
  ["I","send the proposal today.","will",["will","would","was"]],
  "Promete um próximo passo para um cliente. Começa com I'll."),
 L("Talvez aconteça",[
  ["The update might take two days.","A atualização pode levar dois dias."],
  ["The client might need more time.","O cliente pode precisar de mais tempo."],
  ["It might rain this afternoon.","Pode chover hoje à tarde."],
  ["We might finish earlier than planned.","Podemos terminar antes do planejado."]],[
  ["The update might take two days.","The update will probably take two days.","Mais provável: will probably"],
  ["The client might need more time.","The client probably needs more time.","Mais provável: probably needs"],
  ["It might rain this afternoon.","It probably won't rain this afternoon.","Provavelmente não vai chover"],
  ["We might finish earlier than planned.","We probably won't finish earlier than planned.","Provavelmente não terminamos antes"]],
  ["The project","take another week.","might",["might","might to","mights"]],
  "Fala de um prazo sem prometer certeza. Usa might ou probably."),
 L("Previsão de projeto",[
  ["The system will probably be ready on Friday.","O sistema provavelmente fica pronto na sexta."],
  ["Sales will grow with a better website.","As vendas vão crescer com um site melhor."],
  ["The price will not change this month.","O preço não vai mudar este mês."],
  ["We will probably need another meeting.","Provavelmente vamos precisar de outra reunião."]],[
  ["The system will probably be ready on Friday.","The system might be ready on Friday.","Menos certeza: might"],
  ["Sales will grow with a better website.","Will sales grow with a better website?","Pergunta"],
  ["The price will not change this month.","The price might change next month.","Pode mudar no mês que vem"],
  ["We will probably need another meeting.","We probably won't need another meeting.","Provavelmente não precisamos"]],
  ["We will","finish this week.","probably",["probably","probable","probability"]],
  "Faz uma previsão honesta de prazo ou resultado. Usa will probably.")
]),
U("conselho","Should / shouldn't","Conselho e recomendação","t2","B1",[
 L("Recomendar caminho",[
  ["You should start with a simple system.","Você deveria começar com um sistema simples."],
  ["We should test the payment flow first.","Devemos testar o fluxo de pagamento primeiro."],
  ["You shouldn't pay for features you don't need.","Você não deveria pagar por funções que não precisa."],
  ["We should talk before changing the price.","Devemos conversar antes de mudar o preço."]],[
  ["You should start with a simple system.","Should we start with a simple system?","Pergunta: devemos?"],
  ["We should test the payment flow first.","We shouldn't test the payment flow first.","Negativa"],
  ["You shouldn't pay for features you don't need.","You should only pay for what you need.","Afirmativa: só pelo que precisa"],
  ["We should talk before changing the price.","Should we talk before changing the price?","Pergunta"]],
  ["You","back up the database every day.","should",["should","should to","shoulds"]],
  "Recomenda um caminho para um cliente. Começa com You should."),
 L("Conselho de suporte",[
  ["You should restart the system first.","Você deveria reiniciar o sistema primeiro."],
  ["You shouldn't share your password.","Você não deveria compartilhar tua senha."],
  ["We should check the backup today.","Devemos verificar o backup hoje."],
  ["You should call me if it happens again.","Você deveria me ligar se acontecer de novo."]],[
  ["You should restart the system first.","Should I restart the system first?","Pergunta: eu devo?"],
  ["You shouldn't share your password.","You should keep your password private.","Afirmativa: manter privada"],
  ["We should check the backup today.","We should have checked the backup yesterday.","Devíamos ter verificado ontem"],
  ["You should call me if it happens again.","You shouldn't wait if it happens again.","Negativa: não espera"]],
  ["You shouldn't","your password with anyone.","share",["share","shares","shared"]],
  "Dá um conselho de segurança ou suporte. Usa should ou shouldn't."),
 L("Decisão difícil",[
  ["I think you should wait one more week.","Acho que você deveria esperar mais uma semana."],
  ["We shouldn't launch without testing.","Não devemos lançar sem testar."],
  ["You should compare the total cost.","Você deveria comparar o custo total."],
  ["We should decide before Friday.","Devemos decidir antes de sexta."]],[
  ["I think you should wait one more week.","I don't think you should wait one more week.","Negativa: I don't think"],
  ["We shouldn't launch without testing.","Should we launch without testing?","Pergunta"],
  ["You should compare the total cost.","You should have compared the total cost.","Você deveria ter comparado"],
  ["We should decide before Friday.","We shouldn't decide before Friday.","Negativa"]],
  ["We","launch without testing.","shouldn't",["shouldn't","shouldnt","should not to"]],
  "Defende esperar ou avançar. Começa com I think you should.")
]),
U("comparacao","More / less than","Comparar opções","t2","B1",[
 L("Comparar sistema",[
  ["This system is simpler than the old one.","Este sistema é mais simples que o antigo."],
  ["The new version is faster than before.","A versão nova é mais rápida que antes."],
  ["This plan is cheaper than the other one.","Este plano é mais barato que o outro."],
  ["The new design is better for mobile.","O desenho novo é melhor para celular."]],[
  ["This system is simpler than the old one.","The old system is more complicated than this one.","Inverte: o antigo é mais complicado"],
  ["The new version is faster than before.","The old version was slower than the new one.","Inverte no passado"],
  ["This plan is cheaper than the other one.","The other plan is more expensive than this one.","Inverte: o outro é mais caro"],
  ["The new design is better for mobile.","The old design was worse for mobile.","Inverte: o antigo era pior"]],
  ["This version is","than the old one.","faster",["faster","more fast","fastest"]],
  "Compara teu sistema com uma opção antiga. Usa than."),
 L("Custo e tempo",[
  ["A simple website costs less than a full system.","Um site simples custa menos que um sistema completo."],
  ["This option takes more time than the other one.","Esta opção leva mais tempo que a outra."],
  ["Monthly support is cheaper than emergency repairs.","Suporte mensal é mais barato que reparo de emergência."],
  ["We need less time than we expected.","Precisamos de menos tempo do que esperávamos."]],[
  ["A simple website costs less than a full system.","A full system costs more than a simple website.","Inverte a comparação"],
  ["This option takes more time than the other one.","The other option takes less time than this one.","Inverte a comparação"],
  ["Monthly support is cheaper than emergency repairs.","Emergency repairs are more expensive than monthly support.","Inverte a comparação"],
  ["We need less time than we expected.","We need more time than we expected.","Troca menos por mais"]],
  ["This option costs","than the other one.","less",["less","least","fewer"]],
  "Compara custo ou prazo de duas opções. Usa more than ou less than."),
 L("O melhor caminho",[
  ["This is the best option for your business.","Esta é a melhor opção para teu negócio."],
  ["Mobile is the most important part today.","Celular é a parte mais importante hoje."],
  ["This is the simplest way to start.","Este é o jeito mais simples de começar."],
  ["The cheapest option is not always the best.","A opção mais barata nem sempre é a melhor."]],[
  ["This is the best option for your business.","This is the worst option for your business.","Troca melhor por pior"],
  ["Mobile is the most important part today.","Mobile is more important than desktop today.","Compara com desktop"],
  ["This is the simplest way to start.","This is simpler than the other way.","Compara com o outro jeito"],
  ["The cheapest option is not always the best.","The most expensive option is not always the best.","Troca mais barata por mais cara"]],
  ["This is the","option for you.","best",["best","better","goodest"]],
  "Recomenda a melhor opção e diz por quê. Começa com This is the best.")
]),
U("ligacao","Because / so / although","Explicar motivo","t2","B1",[
 L("Motivo claro",[
  ["I recommend this because it is simpler.","Recomendo isto porque é mais simples."],
  ["The system is offline, so it works without internet.","O sistema é offline, então funciona sem internet."],
  ["We need more time because the test failed.","Precisamos de mais tempo porque o teste falhou."],
  ["The price is higher because support is included.","O preço é maior porque o suporte está incluído."]],[
  ["I recommend this because it is simpler.","It is simpler, so I recommend this.","Inverte com so"],
  ["The system is offline, so it works without internet.","It works without internet because it is offline.","Inverte com because"],
  ["We need more time because the test failed.","The test failed, so we need more time.","Inverte com so"],
  ["The price is higher because support is included.","Support is included, so the price is higher.","Inverte com so"]],
  ["I recommend this","it is simpler.","because",["because","so","although"]],
  "Explica o motivo de uma recomendação. Usa because."),
 L("Contraste sem travar",[
  ["Although it costs more, it saves time.","Embora custe mais, economiza tempo."],
  ["The system is simple, but it is powerful.","O sistema é simples, mas é poderoso."],
  ["Although we are small, we answer fast.","Embora sejamos pequenos, respondemos rápido."],
  ["The test passed, but we need one more check.","O teste passou, mas precisamos de mais uma verificação."]],[
  ["Although it costs more, it saves time.","It costs more, but it saves time.","Troca although por but"],
  ["The system is simple, but it is powerful.","Although the system is simple, it is powerful.","Troca but por although"],
  ["Although we are small, we answer fast.","We are small, but we answer fast.","Troca although por but"],
  ["The test passed, but we need one more check.","Although the test passed, we need one more check.","Troca but por although"]],
  ["","it costs more, it saves time.","Although",["Although","Because","So"]],
  "Mostra um contraste de preço ou prazo. Começa com Although."),
 L("Explicar atraso",[
  ["We are late because the payment failed.","Estamos atrasados porque o pagamento falhou."],
  ["The server stopped, so we restarted it.","O servidor parou, então reiniciamos."],
  ["Although the bug is small, it blocks the sale.","Embora o bug seja pequeno, ele bloqueia a venda."],
  ["I need one more day because I found a problem.","Preciso de mais um dia porque achei um problema."]],[
  ["We are late because the payment failed.","The payment failed, so we are late.","Inverte com so"],
  ["The server stopped, so we restarted it.","We restarted it because the server stopped.","Inverte com because"],
  ["Although the bug is small, it blocks the sale.","The bug is small, but it blocks the sale.","Troca although por but"],
  ["I need one more day because I found a problem.","I found a problem, so I need one more day.","Inverte com so"]],
  ["The server stopped,","we restarted it.","so",["so","because","although"]],
  "Explica um atraso sem rodeio. Usa because ou so.")
]),
U("preferencia","Would like / would rather","Preferência educada","t2","B1",[
 L("Quero, com educação",[
  ["I would like to schedule a meeting.","Gostaria de agendar uma reunião."],
  ["I would like to understand your process.","Gostaria de entender teu processo."],
  ["Would you like to see the system?","Você gostaria de ver o sistema?"],
  ["I would like a simpler option.","Gostaria de uma opção mais simples."]],[
  ["I would like to schedule a meeting.","Would you like to schedule a meeting?","Pergunta para você"],
  ["I would like to understand your process.","I would like to understand your problem.","Troca processo por problema"],
  ["Would you like to see the system?","I would like to see the system.","Resposta: eu gostaria"],
  ["I would like a simpler option.","I wouldn't like a complicated option.","Negativa: não gostaria de complicada"]],
  ["I would","to schedule a meeting.","like",["like","likes","liked"]],
  "Pede uma reunião com educação. Começa com I would like to."),
 L("Prefiro este caminho",[
  ["I would rather start small.","Prefiro começar pequeno."],
  ["I would rather test before launching.","Prefiro testar antes de lançar."],
  ["Would you rather pay monthly or yearly?","Você prefere pagar mensal ou anual?"],
  ["I would rather talk than send messages.","Prefiro conversar a mandar mensagens."]],[
  ["I would rather start small.","I would rather not start big.","Negativa: prefiro não começar grande"],
  ["I would rather test before launching.","Would you rather test before launching?","Pergunta para você"],
  ["Would you rather pay monthly or yearly?","I would rather pay monthly.","Resposta: prefiro mensal"],
  ["I would rather talk than send messages.","I would rather send messages than talk.","Inverte a preferência"]],
  ["I would","start small.","rather",["rather","like","prefer to"]],
  "Diz tua preferência de trabalho. Começa com I would rather."),
 L("Revisão B1 falada",[
  ["I've already tested it, so we can launch.","Já testei, então podemos lançar."],
  ["You should start small because it is safer.","Você deveria começar pequeno porque é mais seguro."],
  ["This option is cheaper than the other one.","Esta opção é mais barata que a outra."],
  ["I would like to schedule a meeting tomorrow.","Gostaria de agendar uma reunião amanhã."]],[
  ["I've already tested it, so we can launch.","I haven't tested it yet, so we shouldn't launch.","Negativa completa"],
  ["You should start small because it is safer.","You shouldn't start big because it is riskier.","Negativa: não começar grande"],
  ["This option is cheaper than the other one.","The other option is more expensive than this one.","Inverte a comparação"],
  ["I would like to schedule a meeting tomorrow.","Would you like to schedule a meeting tomorrow?","Pergunta para você"]],
  ["I've","sent the proposal.","already",["already","yet","ever"]],
  "Conta um projeto usando already, should, than e would like, sem ler.")
]),

U("condicional","If I were / would","Hipótese e negociação","t3","B2",[
 L("Se fosse você",[
  ["If I were you, I would start small.","Se eu fosse você, começaria pequeno."],
  ["If we had more time, we would test everything.","Se tivéssemos mais tempo, testaríamos tudo."],
  ["If the price were lower, more people would buy.","Se o preço fosse menor, mais gente compraria."],
  ["I would accept if the deadline were longer.","Eu aceitaria se o prazo fosse maior."]],[
  ["If I were you, I would start small.","If I were you, I wouldn't start big.","Negativa: não começaria grande"],
  ["If we had more time, we would test everything.","If we had less time, we would test less.","Troca mais por menos"],
  ["If the price were lower, more people would buy.","If the price were higher, fewer people would buy.","Inverte preço e resultado"],
  ["I would accept if the deadline were longer.","I wouldn't accept if the deadline were shorter.","Negativa com prazo menor"]],
  ["If I","you, I would start small.","were",["were","was to","am"]],
  "Aconselha um cliente como se fosse ele. Começa com If I were you."),
 L("Negociar condição",[
  ["I could lower the price if we removed this feature.","Eu poderia baixar o preço se removêssemos esta função."],
  ["We would finish earlier if you approved today.","Terminaríamos antes se você aprovasse hoje."],
  ["If you paid monthly, the total would be higher.","Se você pagasse mensal, o total seria maior."],
  ["I would include support if the contract were longer.","Eu incluiria suporte se o contrato fosse mais longo."]],[
  ["I could lower the price if we removed this feature.","I couldn't lower the price if we kept this feature.","Negativa mantendo a função"],
  ["We would finish earlier if you approved today.","We would finish later if you approved tomorrow.","Inverte prazo"],
  ["If you paid monthly, the total would be higher.","If you paid yearly, the total would be lower.","Inverte mensal para anual"],
  ["I would include support if the contract were longer.","I wouldn't include support if the contract were shorter.","Negativa com contrato menor"]],
  ["We would finish earlier if you","today.","approved",["approved","approve","approves"]],
  "Negocia preço, prazo ou escopo com uma condição. Usa if e would."),
 L("O que teria acontecido",[
  ["If we had tested it, we would have found the bug.","Se tivéssemos testado, teríamos achado o bug."],
  ["I would have called you if I had known.","Eu teria te ligado se soubesse."],
  ["If the backup had worked, we wouldn't have lost data.","Se o backup tivesse funcionado, não teríamos perdido dados."],
  ["We would have launched earlier if the payment had arrived.","Teríamos lançado antes se o pagamento tivesse caído."]],[
  ["If we had tested it, we would have found the bug.","We didn't test it, so we didn't find the bug.","Fala o que realmente aconteceu"],
  ["I would have called you if I had known.","I didn't know, so I didn't call you.","Fala o que realmente aconteceu"],
  ["If the backup had worked, we wouldn't have lost data.","The backup didn't work, so we lost data.","Fala o que realmente aconteceu"],
  ["We would have launched earlier if the payment had arrived.","The payment didn't arrive, so we launched later.","Fala o que realmente aconteceu"]],
  ["If we had tested it, we would have","the bug.","found",["found","find","finds"]],
  "Explica um erro passado sem culpar ninguém. Começa com If we had.")
]),
U("condicoes","Unless / as long as","Condição firme","t3","B2",[
 L("A menos que",[
  ["We won't launch unless the test passes.","Não lançamos a menos que o teste passe."],
  ["Unless you approve today, we start next week.","A menos que você aprove hoje, começamos semana que vem."],
  ["I can't finish unless you send the files.","Não consigo terminar a menos que você envie os arquivos."],
  ["The price won't change unless the scope changes.","O preço não muda a menos que o escopo mude."]],[
  ["We won't launch unless the test passes.","We will launch if the test passes.","Troca unless por if afirmativo"],
  ["Unless you approve today, we start next week.","If you approve today, we start tomorrow.","Troca unless por if"],
  ["I can't finish unless you send the files.","I can finish if you send the files.","Troca unless por if afirmativo"],
  ["The price won't change unless the scope changes.","The price will change if the scope changes.","Troca unless por if"]],
  ["We won't launch","the test passes.","unless",["unless","if not to","without"]],
  "Coloca uma condição firme de lançamento. Usa unless."),
 L("Desde que",[
  ["You can pay monthly as long as the contract is active.","Você pode pagar mensal desde que o contrato esteja ativo."],
  ["We can start tomorrow provided that you approve today.","Podemos começar amanhã desde que você aprove hoje."],
  ["I can include support as long as we keep the scope.","Posso incluir suporte desde que mantenhamos o escopo."],
  ["The system works offline as long as the computer is on.","O sistema funciona offline desde que o computador esteja ligado."]],[
  ["You can pay monthly as long as the contract is active.","You can't pay monthly if the contract is not active.","Negativa com if"],
  ["We can start tomorrow provided that you approve today.","We can't start tomorrow unless you approve today.","Troca provided that por unless"],
  ["I can include support as long as we keep the scope.","I can't include support if we change the scope.","Negativa mudando o escopo"],
  ["The system works offline as long as the computer is on.","The system doesn't work if the computer is off.","Negativa com computador desligado"]],
  ["We can start tomorrow","you approve today.","provided that",["provided that","unless","despite"]],
  "Aceita uma condição com limite claro. Usa as long as ou provided that."),
 L("Acordo claro",[
  ["As long as we agree on the scope, the price stays the same.","Desde que concordemos no escopo, o preço fica igual."],
  ["Unless something breaks, we launch on Friday.","A menos que algo quebre, lançamos na sexta."],
  ["I can help today provided that we keep it simple.","Posso ajudar hoje desde que mantenhamos simples."],
  ["We won't charge extra unless you ask for new features.","Não cobramos extra a menos que você peça funções novas."]],[
  ["As long as we agree on the scope, the price stays the same.","If we change the scope, the price changes.","Negativa do acordo"],
  ["Unless something breaks, we launch on Friday.","If something breaks, we won't launch on Friday.","Troca unless por if"],
  ["I can help today provided that we keep it simple.","I can't help today unless we keep it simple.","Troca provided that por unless"],
  ["We won't charge extra unless you ask for new features.","We will charge extra if you ask for new features.","Troca unless por if"]],
  ["","something breaks, we launch on Friday.","Unless",["Unless","As long as","Because"]],
  "Fecha um acordo com condição e limite. Usa unless e as long as.")
]),
U("passiva","Is done / was built","Processo e entrega","t3","B2",[
 L("Como é feito",[
  ["The backup is made every night.","O backup é feito toda noite."],
  ["The system is updated automatically.","O sistema é atualizado automaticamente."],
  ["The payment is confirmed by the bank.","O pagamento é confirmado pelo banco."],
  ["Your data is protected by a password.","Teus dados são protegidos por senha."]],[
  ["The backup is made every night.","We make the backup every night.","Ativa: nós fazemos"],
  ["The system is updated automatically.","The system updates itself automatically.","Ativa: ele se atualiza"],
  ["The payment is confirmed by the bank.","The bank confirms the payment.","Ativa: o banco confirma"],
  ["Your data is protected by a password.","A password protects your data.","Ativa: a senha protege"]],
  ["The backup is","every night.","made",["made","make","makes"]],
  "Explica um processo do teu sistema. Começa com The backup is ou The system is."),
 L("O que foi entregue",[
  ["The website was built for mobile first.","O site foi construído primeiro para celular."],
  ["The update was tested before the launch.","A atualização foi testada antes do lançamento."],
  ["The contract was signed yesterday.","O contrato foi assinado ontem."],
  ["The problem was caused by an old version.","O problema foi causado por uma versão antiga."]],[
  ["The website was built for mobile first.","We built the website for mobile first.","Ativa: nós construímos"],
  ["The update was tested before the launch.","We tested the update before the launch.","Ativa: nós testamos"],
  ["The contract was signed yesterday.","You signed the contract yesterday.","Ativa: você assinou"],
  ["The problem was caused by an old version.","An old version caused the problem.","Ativa: a versão causou"]],
  ["The update was","before the launch.","tested",["tested","test","tests"]],
  "Conta o que foi entregue ou testado. Usa was e o particípio."),
 L("O que será feito",[
  ["The new version will be released on Friday.","A versão nova será lançada na sexta."],
  ["Support will be included in the monthly plan.","Suporte será incluído no plano mensal."],
  ["The data will be moved to the new system.","Os dados serão movidos para o sistema novo."],
  ["You will be notified when it is ready.","Você será avisado quando estiver pronto."]],[
  ["The new version will be released on Friday.","We will release the new version on Friday.","Ativa: nós lançaremos"],
  ["Support will be included in the monthly plan.","We will include support in the monthly plan.","Ativa: incluiremos"],
  ["The data will be moved to the new system.","We will move the data to the new system.","Ativa: moveremos"],
  ["You will be notified when it is ready.","I will notify you when it is ready.","Ativa: eu aviso"]],
  ["The new version will be","on Friday.","released",["released","release","releases"]],
  "Promete uma entrega futura com processo claro. Usa will be.")
]),
U("relato","He said / she asked","Relatar conversa","t3","B2",[
 L("Ele disse que",[
  ["The client said the system was too slow.","O cliente disse que o sistema estava lento demais."],
  ["She said she needed more time.","Ela disse que precisava de mais tempo."],
  ["He told me the price was fair.","Ele me disse que o preço era justo."],
  ["They said they would pay on Friday.","Eles disseram que pagariam na sexta."]],[
  ["The client said the system was too slow.","The client said, \"The system is too slow.\"","Fala direta do cliente"],
  ["She said she needed more time.","She said, \"I need more time.\"","Fala direta dela"],
  ["He told me the price was fair.","He told me, \"The price is fair.\"","Fala direta dele"],
  ["They said they would pay on Friday.","They said, \"We will pay on Friday.\"","Fala direta deles"]],
  ["She said she","more time.","needed",["needed","need","needs"]],
  "Relata o que um cliente te disse. Começa com The client said."),
 L("Ela perguntou se",[
  ["She asked if the system worked offline.","Ela perguntou se o sistema funcionava offline."],
  ["He asked when we could start.","Ele perguntou quando podíamos começar."],
  ["The client asked how much it cost.","O cliente perguntou quanto custava."],
  ["She asked me to send the proposal.","Ela me pediu para enviar a proposta."]],[
  ["She asked if the system worked offline.","She asked, \"Does the system work offline?\"","Pergunta direta dela"],
  ["He asked when we could start.","He asked, \"When can we start?\"","Pergunta direta dele"],
  ["The client asked how much it cost.","The client asked, \"How much does it cost?\"","Pergunta direta do cliente"],
  ["She asked me to send the proposal.","She said, \"Please send the proposal.\"","Pedido direto dela"]],
  ["She asked","the system worked offline.","if",["if","that","what"]],
  "Relata uma pergunta de cliente. Usa asked if, when ou how much."),
 L("Resumo de reunião",[
  ["We agreed that the deadline was possible.","Concordamos que o prazo era possível."],
  ["The client explained that the team was small.","O cliente explicou que a equipe era pequena."],
  ["I promised that I would send it today.","Prometi que enviaria hoje."],
  ["She confirmed that the payment had arrived.","Ela confirmou que o pagamento tinha caído."]],[
  ["We agreed that the deadline was possible.","We said, \"The deadline is possible.\"","Fala direta do acordo"],
  ["The client explained that the team was small.","The client said, \"The team is small.\"","Fala direta do cliente"],
  ["I promised that I would send it today.","I said, \"I will send it today.\"","Tua fala direta"],
  ["She confirmed that the payment had arrived.","She said, \"The payment has arrived.\"","Fala direta dela"]],
  ["I promised that I","send it today.","would",["would","will to","would to"]],
  "Resume uma reunião em voz alta. Usa agreed, explained e promised.")
]),
U("relativa","Which / that / who","Explicar sem repetir","t3","B2",[
 L("O sistema que",[
  ["This is the system that controls your sales.","Este é o sistema que controla tuas vendas."],
  ["I built a website that works on any phone.","Construí um site que funciona em qualquer celular."],
  ["We need a tool that saves time.","Precisamos de uma ferramenta que economize tempo."],
  ["This is the feature that clients asked for.","Esta é a função que os clientes pediram."]],[
  ["This is the system that controls your sales.","This system controls your sales.","Frase curta, sem that"],
  ["I built a website that works on any phone.","The website works on any phone.","Frase curta, sem that"],
  ["We need a tool that saves time.","We need a time-saving tool.","Junta numa expressão só"],
  ["This is the feature that clients asked for.","Clients asked for this feature.","Frase curta, sem that"]],
  ["This is the system","controls your sales.","that",["that","who","where"]],
  "Apresenta um sistema pelo que ele faz. Usa that."),
 L("A pessoa que",[
  ["I'm the developer who built this system.","Sou o desenvolvedor que construiu este sistema."],
  ["She is the client who called yesterday.","Ela é a cliente que ligou ontem."],
  ["We need someone who understands small businesses.","Precisamos de alguém que entenda de pequenos negócios."],
  ["He is the person who approves the budget.","Ele é a pessoa que aprova o orçamento."]],[
  ["I'm the developer who built this system.","I built this system.","Frase curta, sem who"],
  ["She is the client who called yesterday.","She called yesterday.","Frase curta, sem who"],
  ["We need someone who understands small businesses.","We need an experienced person.","Junta numa expressão só"],
  ["He is the person who approves the budget.","He approves the budget.","Frase curta, sem who"]],
  ["I'm the developer","built this system.","who",["who","which","that to"]],
  "Te apresenta pelo trabalho que você fez. Começa com I'm the developer who."),
 L("Explicação técnica",[
  ["The server, which stores your data, is backed up daily.","O servidor, que guarda teus dados, tem backup diário."],
  ["This update, which fixes the payment bug, is ready.","Esta atualização, que corrige o bug de pagamento, está pronta."],
  ["The app, which works offline, syncs later.","O app, que funciona offline, sincroniza depois."],
  ["The report, which shows every sale, is automatic.","O relatório, que mostra cada venda, é automático."]],[
  ["The server, which stores your data, is backed up daily.","The server stores your data and is backed up daily.","Junta com and"],
  ["This update, which fixes the payment bug, is ready.","This update fixes the payment bug and is ready.","Junta com and"],
  ["The app, which works offline, syncs later.","The app works offline and syncs later.","Junta com and"],
  ["The report, which shows every sale, is automatic.","The report shows every sale and is automatic.","Junta com and"]],
  ["The app,","works offline, syncs later.","which",["which","who","what"]],
  "Explica uma parte técnica sem frase quebrada. Usa which.")
]),
U("reuniao","The issue is / It depends","Reunião e suporte B2","t3","B2",[
 L("Abrir o ponto",[
  ["The issue is that the old system is too slow.","A questão é que o sistema antigo é lento demais."],
  ["What we need is a simpler process.","O que precisamos é de um processo mais simples."],
  ["The main problem is the lack of backup.","O problema principal é a falta de backup."],
  ["What matters most is saving your time.","O que mais importa é economizar teu tempo."]],[
  ["The issue is that the old system is too slow.","The old system is too slow.","Frase direta, sem The issue is"],
  ["What we need is a simpler process.","We need a simpler process.","Frase direta, sem What we need is"],
  ["The main problem is the lack of backup.","There is no backup.","Frase direta: não há backup"],
  ["What matters most is saving your time.","Saving your time matters most.","Frase direta"]],
  ["What we need","a simpler process.","is",["is","are","be"]],
  "Abre uma reunião direto no ponto. Começa com The issue is ou What we need is."),
 L("Depende, com motivo",[
  ["It depends on the size of your team.","Depende do tamanho da tua equipe."],
  ["It depends on whether you need support.","Depende se você precisa de suporte."],
  ["The deadline depends on your approval.","O prazo depende da tua aprovação."],
  ["It depends on how much data you have.","Depende de quantos dados você tem."]],[
  ["It depends on the size of your team.","How big is your team?","Pergunta direta do tamanho"],
  ["It depends on whether you need support.","Do you need support?","Pergunta direta"],
  ["The deadline depends on your approval.","When will you approve it?","Pergunta direta da aprovação"],
  ["It depends on how much data you have.","How much data do you have?","Pergunta direta dos dados"]],
  ["It depends","the size of your team.","on",["on","of","in"]],
  "Responde uma pergunta de preço ou prazo sem chutar. Começa com It depends on."),
 L("Fechar e seguir",[
  ["Let's follow up on this tomorrow.","Vamos retomar isto amanhã."],
  ["I'll look into the problem and call you back.","Vou investigar o problema e te ligar de volta."],
  ["We need to deal with the payment issue first.","Precisamos resolver a questão do pagamento primeiro."],
  ["Can we set up a meeting for Monday?","Podemos agendar uma reunião para segunda?"]],[
  ["Let's follow up on this tomorrow.","Let's follow up on this next week.","Troca amanhã por semana que vem"],
  ["I'll look into the problem and call you back.","I'll look into the problem today.","Troca te ligo de volta por hoje"],
  ["We need to deal with the payment issue first.","We need to deal with the server issue first.","Troca pagamento por servidor"],
  ["Can we set up a meeting for Monday?","Can we set up a meeting for tomorrow?","Troca segunda por amanhã"]],
  ["I'll","into the problem and call you back.","look",["look","see","watch"]],
  "Fecha uma reunião com próximo passo claro. Usa follow up, look into ou set up.")
]),

U("informal1","Gonna / wanna / gotta","Informal — não usar com cliente","informal","B1 informal",[
 L("Ouvir e entender",[
  ["I'm gonna call you later.","Vou te ligar depois. (informal)"],
  ["Do you wanna grab a coffee?","Quer tomar um café? (informal)"],
  ["I gotta go now.","Tenho que ir agora. (informal)"],
  ["We're gonna watch the game tonight.","Vamos assistir ao jogo hoje à noite. (informal)"]],[
  ["I'm gonna call you later.","I'm going to call you later.","Forma formal completa"],
  ["Do you wanna grab a coffee?","Do you want to get a coffee?","Forma formal completa"],
  ["I gotta go now.","I have to go now.","Forma formal completa"],
  ["We're gonna watch the game tonight.","We are going to watch the game tonight.","Forma formal completa"]],
  ["I'm","call you later.","gonna",["gonna","going","go to"]],
  "Fala um plano informal, só para amigo. Usa gonna. Não usa com cliente."),
 L("Conversa leve",[
  ["I wanna try that new place.","Quero experimentar aquele lugar novo. (informal)"],
  ["You gotta see this video.","Você tem que ver este vídeo. (informal)"],
  ["She's gonna love this song.","Ela vai amar esta música. (informal)"],
  ["We gotta leave in five minutes.","Temos que sair em cinco minutos. (informal)"]],[
  ["I wanna try that new place.","I want to try that new place.","Forma formal completa"],
  ["You gotta see this video.","You have to see this video.","Forma formal completa"],
  ["She's gonna love this song.","She is going to love this song.","Forma formal completa"],
  ["We gotta leave in five minutes.","We have to leave in five minutes.","Forma formal completa"]],
  ["Do you","grab a coffee?","wanna",["wanna","want","wants"]],
  "Convida um amigo para algo. Usa wanna. Não usa com cliente."),
 L("Não confundir registro",[
  ["I gotta finish this today.","Tenho que terminar isto hoje. (informal)"],
  ["I'm gonna send it tonight.","Vou enviar hoje à noite. (informal)"],
  ["Do you wanna come with us?","Quer vir com a gente? (informal)"],
  ["He's gonna be late again.","Ele vai se atrasar de novo. (informal)"]],[
  ["I gotta finish this today.","I have to finish this today.","Forma formal para cliente"],
  ["I'm gonna send it tonight.","I'm going to send it tonight.","Forma formal para cliente"],
  ["Do you wanna come with us?","Would you like to come with us?","Forma educada"],
  ["He's gonna be late again.","He is going to be late again.","Forma formal completa"]],
  ["I","go now.","gotta",["gotta","got to go to","gets"]],
  "Fala a mesma ideia informal e depois formal. Começa informal.")
]),
U("informal2","What's up / sounds good","Informal — não usar com cliente","informal","B1 informal",[
 L("Cumprimentar amigo",[
  ["Hey, what's up?","E aí, tudo bem? (informal)"],
  ["Not much, just working.","Nada demais, só trabalhando. (informal)"],
  ["Sounds good to me.","Para mim, fechado. (informal)"],
  ["No worries, take your time.","Sem problema, sem pressa. (informal)"]],[
  ["Hey, what's up?","Hello, how are you?","Forma formal"],
  ["Not much, just working.","I'm working at the moment.","Forma formal"],
  ["Sounds good to me.","That works for me.","Forma formal"],
  ["No worries, take your time.","No problem, please take your time.","Forma educada"]],
  ["Hey, what's","?","up",["up","down","on"]],
  "Cumprimenta um amigo. Usa what's up. Não usa com cliente."),
 L("Combinar rolê",[
  ["Let's hang out this weekend.","Vamos sair neste fim de semana. (informal)"],
  ["That sounds awesome.","Isso parece ótimo. (informal)"],
  ["I'm kinda tired today.","Estou meio cansado hoje. (informal)"],
  ["Cool, see you there.","Beleza, te vejo lá. (informal)"]],[
  ["Let's hang out this weekend.","Let's meet this weekend.","Forma neutra"],
  ["That sounds awesome.","That sounds great.","Forma neutra"],
  ["I'm kinda tired today.","I'm a little tired today.","Forma formal completa"],
  ["Cool, see you there.","Great, see you there.","Forma neutra"]],
  ["Let's","out this weekend.","hang",["hang","hung","hangs"]],
  "Combina algo com amigo. Usa hang out ou sounds good."),
 L("Reagir natural",[
  ["That's kinda expensive.","Isso é meio caro. (informal)"],
  ["No way, really?","Sério mesmo? (informal)"],
  ["That stuff is really good.","Aquilo é muito bom. (informal)"],
  ["Thanks, you're the best.","Valeu, você é o melhor. (informal)"]],[
  ["That's kinda expensive.","That is a little expensive.","Forma formal completa"],
  ["No way, really?","Really? That's surprising.","Forma neutra"],
  ["That stuff is really good.","That is really good.","Forma neutra, sem stuff"],
  ["Thanks, you're the best.","Thank you very much.","Forma formal"]],
  ["I'm","tired today.","kinda",["kinda","kind","kind of to"]],
  "Reage a uma notícia de amigo. Usa kinda, no way ou sounds good.")
]),
U("informal3","Slang leve do dia a dia","Informal — não usar com cliente","informal","B1 informal",[
 L("Entender sem repetir no trabalho",[
  ["That game was sick.","Aquele jogo foi incrível. (gíria)"],
  ["I'm broke this month.","Estou sem grana este mês. (informal)"],
  ["Let's chill at home tonight.","Vamos relaxar em casa hoje à noite. (informal)"],
  ["He's a chill guy.","Ele é um cara tranquilo. (informal)"]],[
  ["That game was sick.","That game was amazing.","Forma neutra"],
  ["I'm broke this month.","I don't have much money this month.","Forma neutra"],
  ["Let's chill at home tonight.","Let's relax at home tonight.","Forma neutra"],
  ["He's a chill guy.","He is a calm person.","Forma neutra"]],
  ["Let's","at home tonight.","chill",["chill","chills","chilled"]],
  "Fala de um plano relaxado com amigo. Usa chill. Não usa com cliente."),
 L("Conversar de boa",[
  ["That movie was a blast.","Aquele filme foi muito divertido. (informal)"],
  ["I'm starving, let's eat.","Estou morrendo de fome, vamos comer. (informal)"],
  ["No big deal, forget it.","Sem problema, esquece. (informal)"],
  ["Hang on a second.","Espera um segundo. (informal)"]],[
  ["That movie was a blast.","That movie was a lot of fun.","Forma neutra"],
  ["I'm starving, let's eat.","I'm very hungry, let's eat.","Forma neutra"],
  ["No big deal, forget it.","It's not a problem, don't worry.","Forma neutra"],
  ["Hang on a second.","Please wait a moment.","Forma educada"]],
  ["No big",", forget it.","deal",["deal","deals","dealt"]],
  "Reage leve a um imprevisto com amigo. Usa no big deal."),
 L("Fechar informal",[
  ["Catch you later.","Te vejo depois. (informal)"],
  ["Text me when you get home.","Me manda mensagem quando chegar em casa. (informal)"],
  ["That was fun, let's do it again.","Foi divertido, vamos repetir. (informal)"],
  ["Take care, see you soon.","Se cuida, até logo. (informal leve)"]],[
  ["Catch you later.","See you later.","Forma neutra"],
  ["Text me when you get home.","Please message me when you get home.","Forma educada"],
  ["That was fun, let's do it again.","That was enjoyable, let's repeat it.","Forma neutra"],
  ["Take care, see you soon.","Goodbye, see you soon.","Forma neutra"]],
  ["","you later.","Catch",["Catch","Catches","Caught"]],
  "Se despede de um amigo. Usa catch you later. Não usa com cliente.")
])
);
