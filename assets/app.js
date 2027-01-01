"use strict";
const CHAVE = "codev-english-v1";
const VERSAO_APP = "1.1.1";
const REPO_ATUALIZACAO = "codariadev/codev-english";
let estadoAtualizacao = null;
const INTERVALOS = [1, 3, 7, 16, 35];
const hojeStr = (d) => { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); };
const somaDias = (base, n) => { const d = new Date(base + "T12:00:00"); d.setDate(d.getDate() + n); return hojeStr(d); };

function estadoNovo(){ return { xp:0, dias:[], feitas:{}, revisao:{}, melhorRitmo:0, frasesFaladas:0, ultimaLicao:null }; }
function carregar(){
  try { const bruto = localStorage.getItem(CHAVE); if (bruto) return Object.assign(estadoNovo(), JSON.parse(bruto)); } catch(e){}
  return estadoNovo();
}
let S = carregar();
function salvar(){ try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch(e){} }
function mesclarProgresso(a, b){
  a = Object.assign(estadoNovo(), a || {}); b = Object.assign(estadoNovo(), b || {});
  const feitas = {};
  [a.feitas, b.feitas].forEach(f => Object.entries(f || {}).forEach(([k,v]) => {
    if (!feitas[k] || (v.nota||0) > (feitas[k].nota||0)) feitas[k] = v;
  }));
  const revisao = {};
  [a.revisao, b.revisao].forEach(r => Object.entries(r || {}).forEach(([k,v]) => {
    if (!revisao[k] || v.vence > revisao[k].vence || (v.vence === revisao[k].vence && v.nivel > revisao[k].nivel)) revisao[k] = v;
  }));
  const ultima = !a.ultimaLicao ? b.ultimaLicao : !b.ultimaLicao ? a.ultimaLicao : (b.ultimaLicao.em > a.ultimaLicao.em ? b.ultimaLicao : a.ultimaLicao);
  return { xp: Math.max(a.xp||0, b.xp||0), dias: [...new Set([...(a.dias||[]), ...(b.dias||[])])].sort(),
    feitas, revisao, melhorRitmo: Math.max(a.melhorRitmo||0, b.melhorRitmo||0),
    frasesFaladas: Math.max(a.frasesFaladas||0, b.frasesFaladas||0), ultimaLicao: ultima };
}
function exportarBackup(){
  return JSON.stringify({ app:"codev-english", versao:1, exportadoEm:new Date().toISOString(), progresso:S }, null, 2);
}
function importarBackup(texto){
  const dados = JSON.parse(texto);
  const progresso = dados && dados.app === "codev-english" ? dados.progresso : dados;
  if (!progresso || typeof progresso !== "object" || !("xp" in progresso) || !("feitas" in progresso)) throw new Error("Arquivo de backup inválido");
  S = mesclarProgresso(S, progresso); salvar(); return S;
}
const CONTRA = {"i'm":"i am","you're":"you are","he's":"he is","she's":"she is","it's":"it is","we're":"we are","they're":"they are","don't":"do not","doesn't":"does not","can't":"cannot","won't":"will not","i'll":"i will","i've":"i have","that's":"that is","there's":"there is"};
function palavrasNorm(texto){
  return String(texto||"").toLowerCase().replace(/[’]/g,"'").split(/[^a-z']+/).filter(Boolean)
    .flatMap(w => (CONTRA[w] || w).split(" "));
}
const TROCAS_COMUNS = [["to","too","two"],["for","four"],["there","their"],["your","youre"],["need","knead"],["think","sink"],["send","sent"],["finish","finished"],["talk","talked"],["client","clients"],["project","projects"],["proposal","proposals"],["first","fist"],["going","gonna"],["want","wanna"],["have","half"],["with","wit"],["this","dis"],["that","dat"],["three","tree"],["work","worked"],["call","called"],["check","checked"]];
function distanciaEdicao(a, b){
  const d = Array.from({length:a.length+1}, (_,i) => [i, ...new Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  return d[a.length][b.length];
}
function chaveFonetica(w){
  return w.replace(/ph/g,"f").replace(/th/g,"t").replace(/ck/g,"k").replace(/c/g,"k").replace(/h/g,"")
    .replace(/(.)\1+/g,"$1").replace(/([bcdfgjklmnpqrstvwxz])[aeiou]+/g,"$1").replace(/y$/,"i");
}
function pontosPalavra(alvo, ouvido){
  if (alvo === ouvido) return 1;
  if (TROCAS_COMUNS.some(g => g.includes(alvo) && g.includes(ouvido))) return 0.92;
  const dist = distanciaEdicao(alvo, ouvido);
  const limite = alvo.length >= 6 ? 2 : alvo.length >= 3 ? 1 : 0;
  if (dist <= limite) return 0.9;
  if (chaveFonetica(alvo) === chaveFonetica(ouvido) && dist <= 3) return 0.85;
  return 0;
}
function compararFrase(alvo, falado){
  const A = palavrasNorm(alvo), B = palavrasNorm(falado);
  const dp = Array.from({length:A.length+1}, () => new Array(B.length+1).fill(0));
  for (let i = A.length-1; i >= 0; i--) for (let j = B.length-1; j >= 0; j--)
    dp[i][j] = Math.max(dp[i+1][j], dp[i][j+1], pontosPalavra(A[i], B[j]) + dp[i+1][j+1]);
  const detalhes = [], certas = [], quase = [], faltantes = [], diferentes = [];
  let i = 0, j = 0, pontos = 0;
  while (i < A.length || j < B.length) {
    if (i < A.length && j < B.length && pontosPalavra(A[i], B[j]) > 0 &&
        Math.abs(pontosPalavra(A[i], B[j]) + dp[i+1][j+1] - dp[i][j]) < 0.001) {
      const p = pontosPalavra(A[i], B[j]); pontos += p;
      const tipo = p === 1 ? "certa" : "quase";
      detalhes.push({ palavra:A[i], ouvido:B[j], tipo });
      (tipo === "certa" ? certas : quase).push(A[i]); i++; j++;
    } else if (j < B.length && (i >= A.length || dp[i][j+1] >= dp[i+1][j])) {
      diferentes.push(B[j]); j++;
    } else {
      detalhes.push({ palavra:A[i], ouvido:null, tipo:"faltou" }); faltantes.push(A[i]); i++;
    }
  }
  const nota = A.length ? Math.max(0, Math.min(1, pontos / A.length - diferentes.length * 0.02)) : 0;
  return { nota, aprovado: nota >= 0.75, certas, quase, faltantes, diferentes, detalhes, alvo:A, falado:B, texto:String(falado||"") };
}
function compararAlternativas(alvo, textos){
  const lista = (Array.isArray(textos) ? textos : [textos]).map(t => String(t||"").trim()).filter(Boolean);
  if (!lista.length) return compararFrase(alvo, "");
  let melhor = null;
  lista.forEach((texto, indice) => {
    const c = compararFrase(alvo, texto);
    c.alternativa = indice;
    if (!melhor || c.nota > melhor.nota) melhor = c;
  });
  melhor.totalAlternativas = lista.length;
  return melhor;
}

function totalLicoes(){ return UNIDADES.reduce((a,u)=>a+u.licoes.length,0); }
function licaoFeita(u,l){ return !!S.feitas[u+":"+l]; }
function licaoAberta(u,l){
  if (u===0 && l===0) return true;
  if (l>0) return licaoFeita(u,l-1);
  return licaoFeita(u-1, UNIDADES[u-1].licoes.length-1);
}
function unidadeDominada(u){ return UNIDADES[u].licoes.every((_,l)=>licaoFeita(u,l)); }
function unidadesDaTemporada(id){ return UNIDADES.map((u,ui)=>({u,ui})).filter(x=>x.u.temporada===id); }
function progressoTemporada(id){
  const lista = unidadesDaTemporada(id);
  const total = lista.reduce((a,x)=>a+x.u.licoes.length,0);
  const feitas = lista.reduce((a,x)=>a+x.u.licoes.filter((_,li)=>licaoFeita(x.ui,li)).length,0);
  return { feitas, total, fracao: total ? feitas/total : 0 };
}
function nivelAtual(){
  const t1 = progressoTemporada("t1"), t2 = progressoTemporada("t2"), t3 = progressoTemporada("t3");
  if (t3.fracao >= 1) return { nivel:"B2", texto:"Temporada 3 formal concluída na trilha." };
  if (t3.fracao >= 0.5) return { nivel:"B1 → B2", texto:"Temporada 3 B2 em andamento, mais da metade feita." };
  if (t2.fracao >= 1) return { nivel:"B1 → B2", texto:"Temporada 2 B1 concluída; B2 é o próximo passo." };
  if (t2.fracao >= 0.5) return { nivel:"B1", texto:"Temporada 2 B1 em andamento, mais da metade feita." };
  if (t1.fracao >= 1) return { nivel:"B1", texto:"Temporada 1 concluída; Temporada 2 B1 aberta." };
  if (t1.fracao >= 0.25) return { nivel:"A2 → B1", texto:"Produção saindo do A2 em direção ao B1." };
  return { nivel:"A2", texto:"Base de produção oral em construção." };
}
function cartaoNivel(){
  const n = nivelAtual();
  return `<div class="nivel-card"><div class="nivel-badge">${esc(n.nivel)}</div><div><b>Nível atual na trilha: ${esc(n.nivel)}</b><p>${esc(n.texto)} É nível do progresso neste app, não certificado oficial.</p></div></div>`;
}
function sequencia(){
  const dias = new Set(S.dias); let n = 0; let cursor = hojeStr();
  if (!dias.has(cursor)) cursor = somaDias(cursor,-1);
  while (dias.has(cursor)) { n++; cursor = somaDias(cursor,-1); }
  return n;
}
function revisoesVencendo(){
  const hoje = hojeStr();
  return UNIDADES.filter(u => S.revisao[u.id] && S.revisao[u.id].vence <= hoje);
}
function registrarDia(){ const h = hojeStr(); if (!S.dias.includes(h)) S.dias.push(h); }
function agendarRevisao(unidadeId, nota){
  const atual = S.revisao[unidadeId] || { nivel:0, vence:hojeStr() };
  let nivel = atual.nivel;
  if (nota >= 0.85) nivel = Math.min(nivel+1, INTERVALOS.length-1);
  else if (nota < 0.55) nivel = 0;
  S.revisao[unidadeId] = { nivel, vence: somaDias(hojeStr(), INTERVALOS[nivel]) };
}
function concluirLicao(u,l,xp,nota){
  const primeira = !licaoFeita(u,l);
  S.feitas[u+":"+l] = { em: hojeStr(), nota: Math.max(nota, (S.feitas[u+":"+l]||{}).nota||0) };
  S.xp += primeira ? xp : Math.round(xp/3);
  S.ultimaLicao = { u, l, em: hojeStr() };
  registrarDia();
  agendarRevisao(UNIDADES[u].id, nota);
  salvar();
  return primeira;
}

let ttsPronto = false;
window.__ttsReady = function(ok){ ttsPronto = !!ok; const el = document.getElementById("tts-aviso"); if (el) el.classList.toggle("oculto", ttsPronto); };
function falar(texto, velocidade){
  velocidade = velocidade || 1;
  if (window.CodevNative && window.CodevNative.speak) { window.CodevNative.speak(texto, velocidade); return true; }
  if (window.speechSynthesis) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = "en-US"; u.rate = velocidade;
    speechSynthesis.speak(u);
    return true;
  }
  return false;
}

const ERROS_VOZ = {
  0:"Reconhecimento de voz não disponível neste aparelho. Fala em voz alta e marca como saiu.",
  1:"A rede demorou demais para o reconhecimento. Confere a internet e tenta de novo (erro 1).",
  2:"Sem internet para o reconhecimento de voz do aparelho. Confere a conexão e tenta de novo (erro 2).",
  3:"O microfone falhou ao gravar. Fecha outros apps que usam o microfone e tenta de novo (erro 3).",
  4:"O serviço de voz do aparelho falhou. Espera um pouco e tenta de novo (erro 4).",
  5:"O serviço de voz travou ao iniciar. Tenta de novo; se repetir, fecha e abre o app (erro 5).",
  6:"Não ouvi fala a tempo. Toca de novo e fala logo que aparecer Ouvindo agora (erro 6).",
  7:"Ouvi, mas não entendi a frase. Tenta de novo, perto do microfone e sem pressa (erro 7).",
  8:"O reconhecimento embutido estava ocupado (erro 8). A 1.0.4 abre a tela de fala do Android em vez dele.",
  9:"Permissão do microfone negada. Libera o microfone nas permissões do app (erro 9).",
  10:"Muitas tentativas seguidas no serviço de voz. Espera um pouco e tenta de novo (erro 10).",
  11:"O serviço de voz desconectou. Confere a internet e tenta de novo (erro 11).",
  12:"Inglês americano não está disponível no reconhecimento deste aparelho (erro 12).",
  13:"O pacote de voz em inglês não está baixado neste aparelho (erro 13)."
};
function mensagemErroVoz(codigo, reserva){
  return ERROS_VOZ[codigo] || reserva || "Não consegui ouvir agora. Tenta de novo.";
}
function reduzirVoz(estado, evento){
  if (evento === "iniciar") return ["preparando","ouvindo","processando","permissao"].includes(estado) ? estado : "preparando";
  if (evento === "permissao") return estado === "preparando" ? "permissao" : estado;
  if (evento === "pronto") return ["preparando","permissao"].includes(estado) ? "ouvindo" : estado;
  if (evento === "fim-fala") return estado === "ouvindo" ? "processando" : estado;
  if (evento === "resultado") return ["preparando","ouvindo","processando"].includes(estado) ? "concluido" : estado;
  if (evento === "erro") return ["preparando","ouvindo","processando","permissao"].includes(estado) ? "erro" : estado;
  if (evento === "cancelar") return ["preparando","ouvindo","processando","permissao"].includes(estado) ? "cancelado" : estado;
  return estado;
}
function decidirRetornoSistema(cancelado, textos){
  if (cancelado) return { tipo: "cancelado" };
  const limpos = (textos || []).map(t => String(t || "").trim()).filter(Boolean);
  if (!limpos.length) return { tipo: "vazio" };
  return { tipo: "resultado", texto: limpos[0], textos: limpos };
}
let vozControle = null;
window.__voiceState = function(estado, mensagem){ if (vozControle) vozControle.estado(estado, mensagem); };
window.__voicePartial = function(texto){ if (vozControle) vozControle.parcial(texto); };
window.__voiceLevel = function(nivel){ if (vozControle) vozControle.nivel(nivel); };
window.__voiceResult = function(texto){ if (vozControle) vozControle.resultado(texto); };
window.__voiceError = function(msg, codigo){ if (vozControle) vozControle.erro(msg, codigo); };
function blocoVoz(container, fraseAlvo, aoEscolher){
  const div = document.createElement("div");
  div.className = "voz-acao";
  div.innerHTML = `<button class="btn sec" id="btn-voz">🎙 Falar a frase</button>
    <div id="voz-status" class="voz-status oculto" role="status" aria-live="polite">
      <div class="voz-status-linha"><span class="voz-ponto" id="voz-ponto"></span><b id="voz-status-texto">Preparando…</b></div>
      <div class="voz-nivel"><i id="voz-nivel-barra"></i></div>
      <p class="voz-parcial oculto" id="voz-parcial"></p>
      <button class="btn sec oculto" id="btn-voz-cancelar" style="margin-top:10px">Cancelar</button>
    </div>
    <div id="voz-resultado"></div><div id="auto-voz"></div>`;
  container.appendChild(div);
  const botao = div.querySelector("#btn-voz");
  const cancelar = div.querySelector("#btn-voz-cancelar");
  const status = div.querySelector("#voz-status");
  const statusTexto = div.querySelector("#voz-status-texto");
  const parcialEl = div.querySelector("#voz-parcial");
  const nivelBarra = div.querySelector("#voz-nivel-barra");
  const resultado = div.querySelector("#voz-resultado");
  const auto = div.querySelector("#auto-voz");
  let estadoAtual = "parado";
  let watchdog = null;
  let reconhecimentoWeb = null;
  function limparWatchdog(){ if (watchdog) { clearTimeout(watchdog); watchdog = null; } }
  function mostrar(estado, mensagem){
    estadoAtual = estado;
    const ativo = ["preparando","ouvindo","processando","permissao"].includes(estado);
    status.classList.toggle("oculto", ["parado","concluido","erro","cancelado"].includes(estado));
    status.dataset.estado = estado;
    statusTexto.textContent = mensagem || estado;
    botao.disabled = ativo;
    botao.textContent = estado === "preparando" || estado === "permissao" ? "⏳ Abrindo microfone…"
      : estado === "ouvindo" ? "🔴 Ouvindo…"
      : estado === "processando" ? "⏳ Comparando…"
      : estado === "erro" || estado === "cancelado" ? "🎙 Tentar de novo"
      : estado === "concluido" ? "🎙 Falar de novo"
      : "🎙 Falar a frase";
    cancelar.classList.toggle("oculto", !ativo);
    if (estado !== "ouvindo") nivelBarra.style.width = "0%";
  }
  function encerrarComErro(mensagem, codigo){
    const proximo = reduzirVoz(estadoAtual, "erro");
    if (proximo === estadoAtual && estadoAtual !== "parado") return;
    limparWatchdog();
    mostrar("erro", "Não consegui ouvir desta vez.");
    resultado.innerHTML = `<div class="aviso" style="margin:0">${esc(mensagemErroVoz(codigo, mensagem))}</div>`;
    autoAvaliacao(auto, aoEscolher);
  }
  const controle = {
    estado(estado, mensagem){
      if (estado === "cancelado") {
        if (reduzirVoz(estadoAtual, "cancelar") === estadoAtual) return;
        limparWatchdog();
        mostrar("cancelado", mensagem || "Escuta cancelada.");
        autoAvaliacao(auto, aoEscolher);
        return;
      }
      if (estado === "ouvindo") {
        if (reduzirVoz(estadoAtual, "pronto") === estadoAtual && estadoAtual !== "ouvindo") return;
        mostrar("ouvindo", mensagem || "Ouvindo agora — fala a frase.");
        return;
      }
      if (estado === "processando") { mostrar("processando", mensagem || "Comparando o que foi ouvido…"); return; }
      if (estado === "permissao") { mostrar("permissao", mensagem || "Pedindo permissão do microfone…"); return; }
      if (estado === "preparando") { mostrar("preparando", mensagem || "Preparando o microfone… ainda não fala."); }
    },
    parcial(texto){
      if (estadoAtual !== "ouvindo" && estadoAtual !== "processando") return;
      parcialEl.textContent = "Ouvindo: “" + texto + "”";
      parcialEl.classList.remove("oculto");
    },
    nivel(nivel){
      if (estadoAtual !== "ouvindo") return;
      nivelBarra.style.width = Math.round(Math.max(0, Math.min(1, nivel || 0)) * 100) + "%";
    },
    resultado(texto){
      if (reduzirVoz(estadoAtual, "resultado") === estadoAtual) return;
      limparWatchdog();
      mostrar("concluido", "Ouvi perto disso. Confere abaixo.");
      parcialEl.classList.add("oculto");
      const c = compararAlternativas(fraseAlvo, texto);
      S.frasesFaladas++; salvar();
      const pct = Math.round(c.nota * 100);
      const chips = c.detalhes.map(d => `<span class="chip-palavra ${d.tipo}" title="${d.ouvido ? "ouvi: " + esc(d.ouvido) : "não ouvi"}">${esc(d.palavra)}${d.tipo === "quase" && d.ouvido ? " ≈ " + esc(d.ouvido) : ""}</span>`).join(" ");
      const veredito = c.aprovado ? (c.nota >= 0.9 ? ["saiu", "✓ Saiu"] : ["quase", "✓ Quase — passou"]) : ["travou", "Ainda não bateu"];
      document.querySelectorAll("#ex .ex-antes").forEach(el => el.classList.add("oculto"));
      resultado.innerHTML = `<div class="voz-resultado-compacto">
        <div class="voz-veredito ${veredito[0]}">${veredito[1]} · ${pct}%</div>
        <p class="voz-ouvido">Ouvi perto disso: “${esc(c.texto)}”</p>
        <div><p class="dica">Frase certa</p><p class="voz-certa">${esc(fraseAlvo)}</p></div>
        <p style="margin:0">${chips}</p>
        <button class="btn ouvir" id="voz-ouvir-certa">▶ Ouvir a certa</button>
        ${c.aprovado ? "" : `<button class="btn sec" id="voz-manual">Falei certo — marcar Saiu</button>
        <p class="dica">Sem culpa: o reconhecedor troca som. Tenta de novo no botão acima ou marca Saiu.</p>`}
        </div>`;
      resultado.querySelector("#voz-ouvir-certa").addEventListener("click", () => falar(fraseAlvo, 1));
      if (c.aprovado) {
        aoEscolher(c.nota >= 0.9 ? 12 : 10, true);
      } else {
        resultado.querySelector("#voz-manual").addEventListener("click", () => aoEscolher(10, true));
      }
    },
    erro(mensagem, codigo){ encerrarComErro(mensagem, codigo); },
    simular(estado){
      if (estado === "sistema") { mostrar("preparando", "Abrindo a tela de fala do Android… fala a frase lá e volta para comparar."); return; }
      if (estado === "resultado" || estado === "resultado-quase") {
        mostrar("preparando", "Abrindo a tela de fala do Android…");
        controle.resultado(["I need two finish the project todey", fraseAlvo.replace(/\bto\b/g, "two").replace(/finish/i, "finished").replace(/today/i, "todey")]);
        return;
      }
      if (estado === "resultado-diferenca") {
        mostrar("preparando", "Abrindo a tela de fala do Android…");
        controle.resultado(["I want pizza tomorrow night please"]);
        return;
      }
      if (estado === "erro") { mostrar("preparando", "Abrindo a tela de fala do Android…"); encerrarComErro(mensagemErroVoz(8), 8); return; }
      if (estado === "ouvindo") {
        mostrar("ouvindo", "Ouvindo agora — fala a frase.");
        controle.parcial("I need to finish");
        controle.nivel(0.72);
        return;
      }
      mostrar("preparando", "Preparando o microfone… ainda não fala. Espera aparecer Ouvindo agora.");
    }
  };
  vozControle = controle;
  botao.addEventListener("click", () => {
    if (reduzirVoz(estadoAtual, "iniciar") === estadoAtual && estadoAtual !== "parado") return;
    resultado.innerHTML = "";
    auto.innerHTML = "";
    document.querySelectorAll("#ex .ex-antes").forEach(el => el.classList.remove("oculto"));
    parcialEl.textContent = "";
    parcialEl.classList.add("oculto");
    mostrar("preparando", "Abrindo a tela de fala do Android… fala a frase lá e volta para comparar.");
    limparWatchdog();
    if (window.CodevNative && window.CodevNative.listen) { window.CodevNative.listen(fraseAlvo); return; }
    watchdog = setTimeout(() => {
      if (reconhecimentoWeb) { try { reconhecimentoWeb.abort(); } catch(e){} }
      encerrarComErro("O reconhecimento demorou demais e foi cancelado. Tenta de novo; se repetir, me manda esta mensagem.", 6);
    }, 25000);
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { encerrarComErro(mensagemErroVoz(0), 0); return; }
    reconhecimentoWeb = new SR();
    reconhecimentoWeb.lang = "en-US";
    reconhecimentoWeb.interimResults = true;
    reconhecimentoWeb.maxAlternatives = 5;
    reconhecimentoWeb.onstart = () => controle.estado("ouvindo", "Ouvindo agora — fala a frase.");
    reconhecimentoWeb.onresult = e => {
      let parcial = ""; const finais = [];
      for (const item of e.results) {
        if (item.isFinal) { for (let k = 0; k < item.length; k++) finais.push(item[k].transcript); }
        else parcial += item[0].transcript;
      }
      if (parcial) controle.parcial(parcial);
      if (finais.length) controle.resultado(finais);
    };
    reconhecimentoWeb.onerror = e => {
      const codigo = e.error === "not-allowed" ? 9 : e.error === "network" ? 2 : e.error === "no-speech" ? 6 : e.error === "aborted" ? -1 : 7;
      if (codigo === -1) { limparWatchdog(); mostrar("cancelado", "Escuta cancelada."); return; }
      encerrarComErro(mensagemErroVoz(codigo), codigo);
    };
    try { reconhecimentoWeb.start(); } catch(e){ encerrarComErro(mensagemErroVoz(5), 5); }
  });
  cancelar.addEventListener("click", () => {
    limparWatchdog();
    if (window.CodevNative && window.CodevNative.cancelListen) window.CodevNative.cancelListen();
    if (reconhecimentoWeb) { try { reconhecimentoWeb.abort(); } catch(e){} }
    mostrar("cancelado", "Escuta cancelada. Toca em Tentar de novo quando quiser.");
  });
}
const CORES = [
  ["#58cc02","#46a302"],["#1cb0f6","#1899d6"],["#ce82ff","#a560cc"],
  ["#ff9600","#e08600"],["#ff4b4b","#d33131"],["#00c2a8","#009e87"],
  ["#ffc800","#e0a800"]
];
function mascote(tamanho){
  return `<svg class="mascote" viewBox="0 0 120 120" role="img" aria-label="Codev">
    <line x1="60" y1="8" x2="60" y2="24" stroke="#3c3c3c" stroke-width="6" stroke-linecap="round"/>
    <circle cx="60" cy="8" r="7" fill="#ffc800"/>
    <rect x="14" y="24" width="92" height="80" rx="26" fill="#58cc02"/>
    <rect x="14" y="86" width="92" height="18" rx="9" fill="#46a302"/>
    <rect x="26" y="38" width="68" height="44" rx="18" fill="#ffffff"/>
    <circle cx="47" cy="58" r="6" fill="#3c3c3c"/><circle cx="73" cy="58" r="6" fill="#3c3c3c"/>
    <path d="M48 72 Q60 80 72 72" stroke="#3c3c3c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <text x="60" y="99" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff" font-family="monospace">&lt;C/-</text>
  </svg>`;
}
const esc = (t) => String(t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const app = document.getElementById("app");
let tela = "trilha";
let sessao = null;

function cabecalho(){
  const vencendo = revisoesVencendo().length;
  return `<div class="topo">${mascote()}<div><h1>Codev English</h1>
    <p class="sub">Falar sem travar, em voz alta.</p></div></div>
    <div class="placar-mini">
      <div class="stat"><span class="icone">🔥</span><b class="fogo">${sequencia()}</b><span>dias</span></div>
      <div class="stat"><span class="icone">⚡</span><b class="xp">${S.xp}</b><span>XP</span></div>
      <div class="stat"><span class="icone">🔁</span><b class="rev">${vencendo}</b><span>revisão</span></div>
    </div>
    ${cartaoNivel()}
    <div id="tts-aviso" class="aviso ${ttsPronto || window.speechSynthesis ? "oculto" : ""}">Voz do aparelho não encontrada. A lição continua: lê em voz alta e usa os botões Travou / Quase / Saiu.</div>`;
}
function marcarNav(){
  document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("ativo", b.dataset.tela === tela));
}
document.querySelectorAll("#nav button").forEach(b => b.addEventListener("click", () => { tela = b.dataset.tela; sessao = null; render(); window.scrollTo(0,0); }));

function telaTrilha(){
  let html = cabecalho();
  const desvios = [0,-50,-72,-50,0,50,72,50];
  let passoGlobal = 0;
  let temporadaAtual = null;
  UNIDADES.forEach((u, ui) => {
    if (u.temporada !== temporadaAtual) {
      if (temporadaAtual) html += `</div>`;
      temporadaAtual = u.temporada;
      const temp = TEMPORADAS.find(t=>t.id===temporadaAtual);
      const prog = progressoTemporada(temporadaAtual);
      html += `<section id="temporada-${temporadaAtual}" class="temporada ${temporadaAtual === "informal" ? "informal" : ""}">
        <div class="temporada-topo"><div><div class="registro">${esc(temp.registro)}</div>
        <h2>${esc(temp.nome)}</h2><p>${esc(temp.descricao)}</p>
        <p>${prog.feitas} de ${prog.total} lições feitas</p></div>
        <div class="selo-nivel">Nível ${esc(temp.nivel)}</div></div>`;
    }
    const cor = CORES[ui % CORES.length];
    const feitasUnidade = u.licoes.filter((_,li)=>licaoFeita(ui,li)).length;
    html += `<section class="unidade" style="--u:${cor[0]};--u-sombra:${cor[1]}">
      <div class="unidade-banner"><div>
        <div class="rotulo-unidade">Unidade ${ui+1}${unidadeDominada(ui) ? " · dominada ⭐" : ""}</div>
        <h2>${esc(u.titulo)}</h2><p>${esc(u.foco)}</p><span class="nivel-unidade">Nível ${esc(u.nivel)}</span></div>
        <div class="contagem">${feitasUnidade}/${u.licoes.length}<br><small>lições</small></div>
      </div><div class="trilha">`;
    u.licoes.forEach((lic, li) => {
      const feita = licaoFeita(ui,li), aberta = licaoAberta(ui,li);
      const atual = aberta && !feita;
      const classe = feita ? "feito" : aberta ? "aberto" : "travado";
      const simbolo = feita ? "✓" : aberta ? "★" : "🔒";
      const x = desvios[passoGlobal % desvios.length]; passoGlobal++;
      html += `<div class="passo" style="--x:${x}px">
        ${atual ? '<div class="balao">COMEÇAR</div>' : ""}
        <button class="no ${classe} ${atual ? "atual" : ""}" data-u="${ui}" data-l="${li}" ${aberta ? "" : "disabled"} aria-label="${esc(lic.nome)}">${simbolo}</button>
        <div class="rotulo">${esc(lic.nome)}</div></div>`;
    });
    html += `</div></section>`;
  });
  if (temporadaAtual) html += `</div>`;
  app.innerHTML = html;
  app.querySelectorAll(".no.aberto,.no.feito").forEach(b => b.addEventListener("click", () => iniciarLicao(+b.dataset.u, +b.dataset.l)));
}

function montarExercicios(u, l){
  const lic = UNIDADES[u].licoes[l];
  const ex = [];
  lic.frases.forEach(f => ex.push({ tipo:"ouvir", frase:f.en, dica:f.pt }));
  lic.transforma.forEach(t => ex.push({ tipo:"transforma", de:t.de, para:t.para, ordem:t.ordem }));
  ex.push({ tipo:"blocos", frase: lic.frases[0].en, dica: lic.frases[0].pt });
  ex.push({ tipo:"lacuna", lacuna: lic.lacuna });
  ex.push({ tipo:"produz", ordem: lic.produz, estrutura: UNIDADES[u].titulo });
  ex.push({ tipo:"ritmo", frases: lic.frases.map(f=>f.en).concat(lic.transforma.map(t=>t.para)) });
  return ex;
}
function iniciarLicao(u, l, revisao){
  sessao = { u, l, revisao: !!revisao, ex: montarExercicios(u,l), i:0, xp:0, acertos:0, total:0, inicio:Date.now() };
  tela = "licao"; render(); window.scrollTo(0,0);
}
function iniciarRevisao(){
  const vencendo = revisoesVencendo();
  const base = vencendo.length ? vencendo : UNIDADES.filter((_,ui)=>licaoFeita(ui,0));
  if (!base.length) { tela = "revisao"; render(); return; }
  const ex = [];
  base.forEach(un => {
    const ui = UNIDADES.indexOf(un);
    const lic = un.licoes[Math.floor(Math.random()*un.licoes.length)];
    ex.push({ tipo:"ouvir", frase: lic.frases[0].en, dica: lic.frases[0].pt, unidade: ui });
    ex.push({ tipo:"transforma", de: lic.transforma[0].de, para: lic.transforma[0].para, ordem: lic.transforma[0].ordem, unidade: ui });
  });
  sessao = { u: UNIDADES.indexOf(base[0]), l:0, revisao:true, ex, i:0, xp:0, acertos:0, total:0, inicio:Date.now(), unidades: base.map(un=>un.id) };
  tela = "licao"; render(); window.scrollTo(0,0);
}
function telaRevisao(){
  const vencendo = revisoesVencendo();
  const feitas = Object.keys(S.feitas).length;
  app.innerHTML = cabecalho() + `<div class="cartao"><p class="kicker">Revisão espaçada</p>
    <p class="frase">${vencendo.length ? vencendo.length + " estrutura(s) vencendo hoje" : "Nada vencendo hoje"}</p>
    <p class="dica">${vencendo.length ? vencendo.map(u=>esc(u.titulo)).join(" · ") : (feitas ? "Você pode revisar o que já abriu, misturado, para manter o reflexo." : "Faz a primeira lição da trilha e a revisão nasce sozinha.")}</p>
    <button class="btn" id="btn-revisar" ${feitas ? "" : "disabled"}>Revisar agora</button></div>`;
  const b = document.getElementById("btn-revisar");
  if (b) b.addEventListener("click", iniciarRevisao);
}
async function sincronizarGithub(repo, token){
  const caminho = "codev-english-progresso.json";
  const url = "https://api.github.com/repos/" + repo + "/contents/" + caminho;
  const cab = { "Authorization": "Bearer " + token, "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
  let sha = null;
  const ler = await fetch(url, { headers: cab });
  if (ler.ok) {
    const dados = await ler.json(); sha = dados.sha;
    const remoto = JSON.parse(decodeURIComponent(escape(atob(dados.content.replace(/\n/g, "")))));
    importarBackup(JSON.stringify(remoto));
  } else if (ler.status !== 404) {
    throw new Error("GitHub respondeu " + ler.status + " ao ler");
  }
  const corpo = { message: "Codev English: progresso", content: btoa(unescape(encodeURIComponent(exportarBackup()))) };
  if (sha) corpo.sha = sha;
  const gravar = await fetch(url, { method: "PUT", headers: Object.assign({ "Content-Type": "application/json" }, cab), body: JSON.stringify(corpo) });
  if (!gravar.ok) throw new Error("GitHub respondeu " + gravar.status + " ao gravar");
  return true;
}

function compararVersoes(a, b){
  const pa = String(a||"").replace(/^v/i,"").split(".").map(n => parseInt(n,10) || 0);
  const pb = String(b||"").replace(/^v/i,"").split(".").map(n => parseInt(n,10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i]||0) !== (pb[i]||0)) return (pa[i]||0) > (pb[i]||0) ? 1 : -1;
  }
  return 0;
}
function interpretarRelease(dados, versaoAtual){
  if (!dados || !dados.tag_name) return { tipo:"erro", mensagem:"A resposta do GitHub veio sem versão. Tenta de novo mais tarde." };
  const versao = String(dados.tag_name).replace(/^v/i, "");
  if (compararVersoes(versao, versaoAtual || VERSAO_APP) <= 0)
    return { tipo:"sem", versao, mensagem:"Você já está na versão mais nova (" + (versaoAtual || VERSAO_APP) + ")." };
  const asset = (dados.assets || []).find(a => /\.apk$/i.test(a.name || "") && a.browser_download_url);
  if (!asset) return { tipo:"erro", versao, mensagem:"A versão " + versao + " saiu, mas sem APK para baixar. Avisa o Codev." };
  const notas = String(dados.body || "").replace(/\r/g,"").split("\n").map(l => l.replace(/^#+\s*/,"").trim()).filter(Boolean).slice(0,4).join(" ");
  return { tipo:"nova", versao, notas: notas || "Versão nova do Codev English.", urlApk: asset.browser_download_url, nomeApk: asset.name, pagina: dados.html_url || "" };
}
async function procurarAtualizacao(fetchFn){
  const buscar = fetchFn || fetch;
  let resposta;
  try {
    resposta = await buscar("https://api.github.com/repos/" + REPO_ATUALIZACAO + "/releases/latest",
      { headers: { "Accept": "application/vnd.github+json" } });
  } catch(e) {
    return { tipo:"erro", mensagem:"Sem internet ou GitHub fora do ar. Confere a conexão e tenta de novo." };
  }
  if (resposta.status === 404) return { tipo:"sem", mensagem:"Nenhuma atualização publicada ainda. Você está na " + VERSAO_APP + "." };
  if (!resposta.ok) return { tipo:"erro", mensagem:"GitHub respondeu " + resposta.status + ". Tenta de novo mais tarde." };
  try { return interpretarRelease(await resposta.json(), VERSAO_APP); }
  catch(e){ return { tipo:"erro", mensagem:"Não consegui ler a resposta do GitHub. Tenta de novo." }; }
}
window.__updateState = function(estado, mensagem, pct){
  const fb = document.getElementById("up-fb");
  if (!fb) return;
  fb.className = "feedback" + (estado === "erro" ? " mal" : estado === "pronto" ? " ok" : "");
  fb.textContent = mensagem + (typeof pct === "number" && pct >= 0 && pct < 100 ? " " + pct + "%" : "");
  const btn = document.getElementById("up-instalar");
  if (btn) btn.disabled = estado === "baixando";
};

function telaPlacar(){
  const feitas = Object.keys(S.feitas).length;
  const dominadas = UNIDADES.filter((_,ui)=>unidadeDominada(ui)).length;
  app.innerHTML = cabecalho() + `    <div class="cartao"><p class="kicker">⬆️ Atualização do app</p>
    <p class="dica">Versão instalada: <b>${VERSAO_APP}</b>. Atualização vem das Releases públicas do GitHub (${REPO_ATUALIZACAO}), instala por cima e mantém teu progresso. O Android sempre pede tua confirmação.</p>
    <button class="btn" id="up-procurar">Procurar atualização</button>
    <div id="up-resultado"></div>
    <p class="feedback" id="up-fb"></p></div>
    <div class="cartao"><p class="kicker">Placar que importa</p>
    <div class="lista-stat"><span>XP total</span><b>${S.xp}</b></div>
    <div class="lista-stat"><span>Sequência de dias</span><b>${sequencia()}</b></div>
    <div class="lista-stat"><span>Lições concluídas</span><b>${feitas} de ${totalLicoes()}</b></div>
    <div class="lista-stat"><span>Nível atual na trilha</span><b>${esc(nivelAtual().nivel)}</b></div>
    <div class="lista-stat"><span>Estruturas dominadas</span><b>${dominadas} de ${UNIDADES.length}</b></div>
    ${TEMPORADAS.map(t=>{ const pr=progressoTemporada(t.id); return `<div class="lista-stat"><span>${esc(t.nome)} · nível ${esc(t.nivel)}</span><b>${pr.feitas}/${pr.total}</b></div>`; }).join("")}
    <p class="dica">Nível CEFR aqui é o nível da trilha e do teu progresso neste app, não certificado oficial. A trilha informal não entra no nível formal.</p>
    <div class="lista-stat"><span>Frases faladas</span><b>${S.frasesFaladas}</b></div>
    <div class="lista-stat"><span>Melhor ritmo sem travar</span><b>${S.melhorRitmo ? S.melhorRitmo + " frases/min" : "—"}</b></div>
    <div class="lista-stat"><span>Revisão vencendo hoje</span><b>${revisoesVencendo().length}</b></div>
    <p class="dica">Progresso salvo neste aparelho. Atualizar por cima mantém tudo. Para nuvem fora do CRM, usa o backup abaixo.</p></div>
    <div class="cartao"><p class="kicker">☁️ Backup e nuvem</p>
    <p class="dica"><b>Manual, funciona já:</b> exporta e guarda o arquivo onde você já guarda suas coisas (Drive, Proton Drive, Arquivos). Para restaurar ou trocar de aparelho, importa aqui. Importar mescla e nunca apaga o progresso maior.</p>
    <div class="linha-botoes"><button class="btn" id="bk-exportar">Exportar backup</button><button class="btn sec" id="bk-copiar">Copiar código</button></div>
    <textarea id="bk-texto" placeholder="Cola aqui o backup para importar" style="min-height:80px;margin-top:12px"></textarea>
    <button class="btn sec" id="bk-importar">Importar e mesclar</button>
    <p class="feedback" id="bk-fb"></p>
    <p class="dica"><b>Automático opcional:</b> sincroniza com um repositório privado teu no GitHub. O token fica só neste aparelho, nunca no APK nem no chat. Cria um token fino só com permissão de conteúdo nesse repositório e cola aqui uma vez.</p>
    <input class="campo" id="gh-repo" placeholder="usuario/repositorio-privado" autocomplete="off">
    <input class="campo" id="gh-token" type="password" placeholder="Token do GitHub (fica só no aparelho)" autocomplete="off">
    <div class="linha-botoes"><button class="btn sec" id="gh-salvar">Salvar acesso</button><button class="btn" id="gh-sync">Sincronizar agora</button></div>
    <p class="feedback" id="gh-fb"></p></div>`;
  const upFb = document.getElementById("up-fb");
  const mostrarAtualizacao = (r) => {
    const area = document.getElementById("up-resultado");
    if (!area) return;
    if (r && r.tipo === "nova") {
      area.innerHTML = `<div class="aviso"><b>Versão ${esc(r.versao)} disponível.</b><br>${esc(r.notas)}</div>
        <button class="btn" id="up-instalar">Baixar e instalar ${esc(r.versao)}</button>`;
      document.getElementById("up-instalar").addEventListener("click", () => {
        if (window.CodevNative && window.CodevNative.downloadUpdate) {
          upFb.className = "feedback"; upFb.textContent = "Baixando atualização…";
          window.CodevNative.downloadUpdate(r.urlApk, r.nomeApk || "codev-english.apk");
        } else {
          window.open(r.urlApk, "_blank");
          upFb.className = "feedback ok"; upFb.textContent = "Download aberto. Abre o APK baixado e confirma a instalação por cima.";
        }
      });
    } else area.innerHTML = "";
  };
  if (estadoAtualizacao) { mostrarAtualizacao(estadoAtualizacao); upFb.className = "feedback" + (estadoAtualizacao.tipo === "erro" ? " mal" : " ok"); upFb.textContent = estadoAtualizacao.mensagem || ""; }
  document.getElementById("up-procurar").addEventListener("click", async () => {
    const btn = document.getElementById("up-procurar");
    btn.disabled = true; upFb.className = "feedback"; upFb.textContent = "Procurando no GitHub…";
    const r = await procurarAtualizacao();
    estadoAtualizacao = r;
    btn.disabled = false;
    mostrarAtualizacao(r);
    upFb.className = "feedback" + (r.tipo === "erro" ? " mal" : " ok");
    upFb.textContent = r.tipo === "nova" ? "Tem atualização. Toca em Baixar e instalar." : r.mensagem;
  });
  const fb = document.getElementById("bk-fb");
  document.getElementById("bk-exportar").addEventListener("click", () => {
    const texto = exportarBackup();
    document.getElementById("bk-texto").value = texto;
    if (window.CodevNative && window.CodevNative.shareBackup) window.CodevNative.shareBackup(texto);
    fb.className = "feedback ok"; fb.textContent = "Backup gerado. Guarda o arquivo na tua nuvem.";
  });
  document.getElementById("bk-copiar").addEventListener("click", async () => {
    const texto = exportarBackup();
    document.getElementById("bk-texto").value = texto;
    try { await navigator.clipboard.writeText(texto); fb.className = "feedback ok"; fb.textContent = "Código de backup copiado."; }
    catch(e){ fb.className = "feedback ok"; fb.textContent = "Backup no campo abaixo: copia e guarda onde quiser."; }
  });
  document.getElementById("bk-importar").addEventListener("click", () => {
    try { importarBackup(document.getElementById("bk-texto").value); fb.className = "feedback ok"; fb.textContent = "Progresso importado e mesclado, sem apagar o maior."; setTimeout(render, 900); }
    catch(e){ fb.className = "feedback mal"; fb.textContent = "Não consegui importar: confere se colou o backup inteiro."; }
  });
  const ghFb = document.getElementById("gh-fb");
  const ghSalvo = JSON.parse(localStorage.getItem("codev-english-github") || "{}");
  document.getElementById("gh-repo").value = ghSalvo.repo || "";
  document.getElementById("gh-token").value = ghSalvo.token || "";
  document.getElementById("gh-salvar").addEventListener("click", () => {
    localStorage.setItem("codev-english-github", JSON.stringify({ repo: document.getElementById("gh-repo").value.trim(), token: document.getElementById("gh-token").value.trim() }));
    ghFb.className = "feedback ok"; ghFb.textContent = "Acesso salvo só neste aparelho.";
  });
  document.getElementById("gh-sync").addEventListener("click", async () => {
    const repo = document.getElementById("gh-repo").value.trim(), token = document.getElementById("gh-token").value.trim();
    if (!/^[^/\s]+\/[^/\s]+$/.test(repo) || !token) { ghFb.className = "feedback mal"; ghFb.textContent = "Preenche usuario/repositorio e o token."; return; }
    localStorage.setItem("codev-english-github", JSON.stringify({ repo, token }));
    ghFb.className = "feedback"; ghFb.textContent = "Sincronizando…";
    try { await sincronizarGithub(repo, token); ghFb.className = "feedback ok"; ghFb.textContent = "Sincronizado com teu repositório privado, sem apagar progresso."; setTimeout(render, 900); }
    catch(e){ ghFb.className = "feedback mal"; ghFb.textContent = "Falhou: " + e.message + ". Teu progresso local continua intacto."; }
  });
}

function responder(pontos, acerto){
  if (!sessao || sessao.pendente) return false;
  sessao.pendente = { pontos, acerto: !!acerto };
  const btn = document.getElementById("btn-continuar");
  if (btn) btn.disabled = false;
  return true;
}
function avancar(){
  if (!sessao || !sessao.pendente) return;
  const pendente = sessao.pendente;
  sessao.pendente = null;
  sessao.xp += pendente.pontos; sessao.total++; if (pendente.acerto) sessao.acertos++;
  sessao.i++;
  if (sessao.i >= sessao.ex.length) finalizarSessao(); else render();
}
function finalizarSessao(){
  const nota = sessao.total ? sessao.acertos / sessao.total : 0;
  let primeira = false;
  if (sessao.revisao) {
    (sessao.unidades || [UNIDADES[sessao.u].id]).forEach(id => agendarRevisao(id, nota));
    S.xp += sessao.xp; registrarDia(); salvar();
  } else {
    primeira = concluirLicao(sessao.u, sessao.l, sessao.xp, nota);
  }
  const minutos = Math.max(1, Math.round((Date.now()-sessao.inicio)/60000));
  app.innerHTML = `<div class="resultado-final"><div class="cartao resultado">${mascote()}<p class="kicker">${sessao.revisao ? "Revisão feita" : "Lição feita"}</p>
    <div class="grande">+${primeira || sessao.revisao ? sessao.xp : Math.round(sessao.xp/3)} XP</div>
    <p class="dica">${sessao.acertos} de ${sessao.total} saíram bem · ${minutos} min · sequência de ${sequencia()} dia(s)</p>
    <p class="dica">${nota >= 0.85 ? "Estrutura quase automática. Revisão espaçada daqui para frente." : nota >= 0.55 ? "Bom. A revisão volta em poucos dias para firmar." : "Travou mais do que saiu. Revisão volta amanhã, curta e direta."}</p>
    <button class="btn" id="btn-voltar">Voltar para a trilha</button></div></div>`;
  document.getElementById("btn-voltar").addEventListener("click", () => { sessao = null; tela = "trilha"; render(); window.scrollTo(0,0); });
  marcarNav();
}
function autoAvaliacao(container, aoEscolher){
  container.innerHTML = `<p class="dica" style="margin:0 0 8px">Fala em voz alta. Como saiu?</p><div class="auto">
    <button class="travou" data-v="0">Travou</button><button class="quase" data-v="0.5">Quase</button><button class="saiu" data-v="1">Saiu</button></div>`;
  container.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    S.frasesFaladas++; salvar();
    const v = parseFloat(b.dataset.v);
    aoEscolher(v === 1 ? 10 : v === 0.5 ? 6 : 2, v >= 0.5);
  }));
}
function telaLicao(){
  const ex = sessao.ex[sessao.i];
  sessao.pendente = null;
  const pct = Math.round(sessao.i / sessao.ex.length * 100);
  const nivel = UNIDADES[sessao.u].nivel;
  app.innerHTML = `<div class="licao-topo">
    <button class="btn-sair" id="btn-sair" aria-label="Sair da lição">✕</button>
    <div class="barra"><i style="width:${pct}%"></i></div>
    <b style="color:#e0a800">⚡${S.xp + sessao.xp}</b></div>
    <p class="licao-meta">${esc(nivel)} · ${sessao.i+1} de ${sessao.ex.length}</p>
    <div class="licao-corpo"><div class="cartao" id="ex"></div></div>
    <div class="licao-rodape"><button class="btn" id="btn-continuar" disabled>Continuar</button></div>`;
  document.getElementById("btn-sair").addEventListener("click", () => { sessao = null; tela = "trilha"; render(); });
  document.getElementById("btn-continuar").addEventListener("click", avancar);
  const c = document.getElementById("ex");
  if (ex.tipo === "ouvir") {
    c.innerHTML = `<div class="ex-conteudo">
      <p class="kicker ex-antes">Ouça e repita</p><p class="frase ex-antes">${esc(ex.frase)}</p><p class="dica ex-antes">${esc(ex.dica)}</p>
      <div class="linha-botoes ex-antes"><button class="btn ouvir" id="ouvir">▶ Ouvir</button><button class="btn sec" id="lento">0,75x</button></div><div id="auto"></div></div>`;
    document.getElementById("ouvir").addEventListener("click", () => falar(ex.frase, 1));
    document.getElementById("lento").addEventListener("click", () => falar(ex.frase, 0.75));
    blocoVoz(document.getElementById("auto"), ex.frase, responder);
  } else if (ex.tipo === "transforma") {
    c.innerHTML = `<div class="ex-conteudo">
      <p class="kicker ex-antes">Transforma falando</p><p class="frase ex-antes">${esc(ex.de)}</p>
      <p class="dica ex-antes"><b>${esc(ex.ordem)}</b>. Fala a frase inteira.</p>
      <button class="btn ouvir ex-antes" id="ouvir">▶ Ouvir a base</button><div id="auto"></div></div>`;
    document.getElementById("ouvir").addEventListener("click", () => falar(ex.de, 1));
    blocoVoz(document.getElementById("auto"), ex.para, responder);
  } else if (ex.tipo === "blocos") {
    const palavras = ex.frase.replace(/[.?]$/,"").split(" ");
    const embaralhadas = palavras.map((p,i)=>({p,i})).sort((a,b)=>((a.i*7)%5)-((b.i*7)%5) || a.i-b.i);
    let montadas = [];
    let conferido = false;
    c.innerHTML = `<div class="ex-conteudo">
      <p class="kicker">Monta a frase</p><p class="dica">${esc(ex.dica)}</p>
      <div class="montada" id="montada"></div><div class="blocos" id="blocos"></div>
      <p class="feedback" id="fb"></p>
      <div class="linha-botoes"><button class="btn sec" id="apagar-ultima">⌫ Apagar palavra</button><button class="btn sec" id="limpar-tudo">Limpar</button></div>
      <button class="btn" id="conferir">Conferir</button></div>`;
    const areaB = document.getElementById("blocos"), areaM = document.getElementById("montada");
    function desenhar(){
      areaM.innerHTML = "";
      montadas.forEach((m, idx) => {
        const chip = document.createElement("button");
        chip.className = "bloco montado-chip"; chip.textContent = m.p; chip.disabled = conferido;
        chip.setAttribute("aria-label", "Tirar a palavra " + m.p);
        chip.addEventListener("click", () => { montadas.splice(idx, 1); desenhar(); });
        areaM.appendChild(chip);
      });
      document.getElementById("apagar-ultima").disabled = conferido || montadas.length === 0;
      document.getElementById("limpar-tudo").disabled = conferido || montadas.length === 0;
      areaB.innerHTML = "";
      embaralhadas.forEach(item => {
        const b = document.createElement("button");
        b.className = "bloco" + (montadas.includes(item) ? " usado" : "");
        b.textContent = item.p; b.disabled = conferido || montadas.includes(item);
        b.addEventListener("click", () => { montadas.push(item); desenhar(); });
        areaB.appendChild(b);
      });
    }
    desenhar();
    document.getElementById("apagar-ultima").addEventListener("click", () => { montadas.pop(); desenhar(); });
    document.getElementById("limpar-tudo").addEventListener("click", () => { montadas = []; desenhar(); });
    document.getElementById("conferir").addEventListener("click", (ev) => {
      if (conferido) return;
      conferido = true;
      const certa = montadas.map(m=>m.p).join(" ") === palavras.join(" ");
      const fb = document.getElementById("fb");
      fb.className = "feedback " + (certa ? "ok" : "mal");
      fb.textContent = certa ? "✓ Isso. Fala a frase inteira em voz alta." : "Frase certa: " + ex.frase;
      ev.target.disabled = true;
      desenhar();
      falar(ex.frase, 1);
      responder(certa ? 10 : 3, certa);
    });
  } else if (ex.tipo === "lacuna") {
    const L = ex.lacuna;
    c.innerHTML = `<div class="ex-conteudo">
      <p class="kicker">Completa falando</p><p class="frase">${esc(L.antes)} ___ ${esc(L.depois)}</p>
      <div id="ops" style="display:flex;flex-direction:column;gap:10px"></div><p class="feedback" id="fb"></p></div>`;
    const ops = document.getElementById("ops");
    L.opcoes.forEach(op => {
      const b = document.createElement("button");
      b.className = "opcao"; b.textContent = op;
      b.addEventListener("click", () => {
        const certa = op === L.certa;
        b.classList.add(certa ? "certa" : "errada");
        ops.querySelectorAll("button").forEach(x => { x.disabled = true; if (x.textContent === L.certa) x.classList.add("certa"); });
        const frase = (L.antes + " " + L.certa + " " + L.depois).replace(" .",".");
        const fb = document.getElementById("fb");
        fb.className = "feedback " + (certa ? "ok" : "mal");
        fb.textContent = (certa ? "✓ " : "Frase certa: ") + frase;
        falar(frase, 1);
        responder(certa ? 10 : 3, certa);
      });
      ops.appendChild(b);
    });
  } else if (ex.tipo === "produz") {
    c.innerHTML = `<div class="ex-conteudo">
      <p class="kicker">Tua frase, teu trabalho</p><p class="frase" style="font-size:21px">${esc(ex.ordem)}</p>
      <p class="dica">Fala primeiro. Depois escreve do jeito que saiu.</p>
      <textarea id="texto" placeholder="I need to..." autocomplete="off"></textarea>
      <p class="feedback" id="fb"></p><button class="btn" id="conferir">Conferir</button></div>`;
    document.getElementById("conferir").addEventListener("click", (ev) => {
      const texto = document.getElementById("texto").value.trim();
      const palavras = texto.split(/\s+/).filter(Boolean).length;
      const fb = document.getElementById("fb");
      if (palavras < 4) { fb.className = "feedback mal"; fb.textContent = "Frase curta demais. Fala a frase inteira."; return; }
      S.frasesFaladas++; salvar();
      falar(texto, 1);
      fb.className = "feedback ok"; fb.textContent = "✓ Boa. Repete uma vez, mais rápido.";
      ev.target.disabled = true;
      document.getElementById("texto").disabled = true;
      responder(12, true);
    });
  } else if (ex.tipo === "ritmo") {
    let idx = 0, saiu = 0, comeco = null, timer = null;
    c.innerHTML = `<div class="ex-conteudo">
      <p class="kicker">Ritmo: fala sem travar</p>
      <p class="dica">Cada frase em voz alta, inteira. Marca e segue.</p>
      <div class="cronometro" id="tempo">0,0s</div><p class="frase" id="frase-ritmo"></p>
      <button class="btn" id="comecar">Começar</button><div id="auto"></div></div>`;
    const fraseEl = document.getElementById("frase-ritmo"), tempoEl = document.getElementById("tempo");
    function mostrar(){ fraseEl.textContent = idx < ex.frases.length ? ex.frases[idx] : ""; }
    document.getElementById("comecar").addEventListener("click", (ev) => {
      ev.target.classList.add("oculto");
      comeco = Date.now(); mostrar();
      timer = setInterval(() => { tempoEl.textContent = ((Date.now()-comeco)/1000).toFixed(1).replace(".",",") + "s"; }, 100);
      const auto = document.getElementById("auto");
      auto.innerHTML = `<div class="auto"><button class="travou" id="r-travou">Travou</button><button class="saiu" id="r-saiu">Saiu</button></div>`;
      const marcar = (ok) => {
        if (ok) saiu++;
        S.frasesFaladas++; idx++;
        if (idx >= ex.frases.length) {
          clearInterval(timer);
          const segundos = (Date.now()-comeco)/1000;
          const ritmo = Math.round(saiu / segundos * 60);
          if (ritmo > S.melhorRitmo) S.melhorRitmo = ritmo;
          salvar();
          fraseEl.textContent = saiu + " de " + ex.frases.length + " sem travar · " + ritmo + " frases/min";
          auto.innerHTML = "";
          responder(saiu * 3, saiu >= ex.frases.length/2);
        } else mostrar();
      };
      document.getElementById("r-travou").addEventListener("click", () => marcar(false));
      document.getElementById("r-saiu").addEventListener("click", () => marcar(true));
    });
  }
}
function render(){
  document.body.classList.toggle("em-licao", tela === "licao" && !!sessao);
  marcarNav();
  if (tela === "licao" && sessao) telaLicao();
  else if (tela === "revisao") telaRevisao();
  else if (tela === "placar") telaPlacar();
  else telaTrilha();
}
const params = new URLSearchParams(location.search);
if (params.get("teste") === "1") {
  const resultados = [];
  const ok = (nome, cond) => resultados.push((cond ? "PASS " : "FAIL ") + nome);
  ok("unidades-22", UNIDADES.length === 22);
  ok("licoes-66", totalLicoes() === 66);
  ok("primeira-aberta", licaoAberta(0,0) === true);
  ok("temporadas-completas", TEMPORADAS.length === 4 && progressoTemporada("t2").total === 18 && progressoTemporada("t3").total === 18 && progressoTemporada("informal").total === 9);
  ok("conteudo-todas-licoes", UNIDADES.every(u=>u.temporada && u.nivel && u.licoes.length===3 && u.licoes.every(l=>l.frases.length===4 && l.transforma.length===4 && l.lacuna.opcoes.includes(l.lacuna.certa) && l.produz.length>10)));
  ok("nivel-inicial-a2", nivelAtual().nivel === "A2");
  const feitasAntesNivel = JSON.parse(JSON.stringify(S.feitas));
  for (let ui=0; ui<7; ui++) for (let li=0; li<3; li++) S.feitas[ui+":"+li] = { em:hojeStr(), nota:1 };
  ok("nivel-apos-t1-b1", nivelAtual().nivel === "B1" && licaoAberta(7,0) === true && licaoAberta(13,0) === false);
  for (let ui=7; ui<13; ui++) for (let li=0; li<3; li++) S.feitas[ui+":"+li] = { em:hojeStr(), nota:1 };
  ok("nivel-apos-t2-b1-b2", nivelAtual().nivel === "B1 → B2" && licaoAberta(13,0) === true);
  for (let ui=13; ui<19; ui++) for (let li=0; li<3; li++) S.feitas[ui+":"+li] = { em:hojeStr(), nota:1 };
  ok("nivel-apos-t3-b2", nivelAtual().nivel === "B2" && licaoAberta(19,0) === true);
  S.feitas = feitasAntesNivel; salvar();
  const backupAntigo = JSON.stringify({app:"codev-english",versao:1,progresso:{xp:321,dias:["2026-12-30"],feitas:{"0:0":{em:"2026-12-30",nota:1},"6:2":{em:"2026-12-30",nota:0.9}},revisao:{need:{nivel:1,vence:"2027-01-05"}},melhorRitmo:7,frasesFaladas:20,ultimaLicao:{u:6,l:2,em:"2026-12-30"}}});
  importarBackup(backupAntigo);
  ok("backup-antigo-t1-importa", S.xp >= 321 && !!S.feitas["6:2"] && licaoAberta(7,0) === true);
  ok("exercicios-b2", montarExercicios(13,0).length >= 10 && montarExercicios(21,2).length >= 10);
  const antes = S.xp;
  concluirLicao(0,0,50,1);
  ok("xp-soma", S.xp > antes);
  ok("desbloqueio", licaoAberta(0,1) === true);
  ok("revisao-agendada", !!S.revisao["need"]);
  ok("sequencia", sequencia() >= 1);
  ok("exercicios", montarExercicios(0,0).length >= 10);
  const salvo = JSON.parse(localStorage.getItem(CHAVE));
  ok("persistencia", salvo.xp === S.xp && !!salvo.feitas["0:0"]);
  const montadasTeste = ["I","need","to","finish"];
  montadasTeste.pop();
  ok("apagar-uma-palavra", montadasTeste.join(" ") === "I need to");
  montadasTeste.pop(); montadasTeste.push("to");
  ok("apagar-outra-e-recolocar", montadasTeste.join(" ") === "I need to");
  const comp = compararFrase("I need to finish the project today", "I need finish the project today");
  ok("voz-comparacao-faltante", comp.faltantes.join(",") === "to" && comp.nota > 0.7 && comp.nota < 1);
  const comp2 = compararFrase("I'm going to send the proposal", "I am going to send the proposal");
  ok("voz-contracao", comp2.nota === 1);
  const bk = exportarBackup();
  const xpAntes = S.xp;
  S.xp = 0; importarBackup(bk);
  ok("backup-importar-sem-perda", S.xp === xpAntes);
  const mesclado = mesclarProgresso({xp:100,dias:["2026-12-30"],feitas:{"0:0":{nota:1}},revisao:{},melhorRitmo:5,frasesFaladas:9},
    {xp:40,dias:["2026-12-29"],feitas:{"0:1":{nota:0.5}},revisao:{},melhorRitmo:8,frasesFaladas:3});
  ok("mescla-sem-apagar-maior", mesclado.xp === 100 && mesclado.dias.length === 2 && !!mesclado.feitas["0:1"] && mesclado.melhorRitmo === 8);
  ok("voz-nao-ouve-antes-pronto", reduzirVoz("parado","iniciar") === "preparando" && reduzirVoz("preparando","pronto") === "ouvindo");
  ok("voz-clique-duplo-ignorado", reduzirVoz("preparando","iniciar") === "preparando" && reduzirVoz("ouvindo","iniciar") === "ouvindo");
  ok("voz-cancelar", reduzirVoz("ouvindo","cancelar") === "cancelado" && reduzirVoz("parado","cancelar") === "parado");
  ok("voz-erro-preparando", reduzirVoz("preparando","erro") === "erro");
  ok("voz-resultado-retorno-sistema", reduzirVoz("preparando","resultado") === "concluido" && reduzirVoz("processando","resultado") === "concluido" && reduzirVoz("parado","resultado") === "parado");
  ok("voz-erro-ocupado-texto", mensagemErroVoz(8).includes("ocupado") && mensagemErroVoz(8).includes("erro 8"));
  ok("voz-erro-permissao-texto", mensagemErroVoz(9).includes("Permissão") && mensagemErroVoz(6).includes("Ouvindo agora"));
  ok("voz-sistema-resultado", decidirRetornoSistema(false, ["I need to talk", "outra"]).texto === "I need to talk" && decidirRetornoSistema(false, ["a","b"]).textos.length === 2);
  const alt = compararAlternativas("I need to talk to the client first", ["I need two talk too the client fist", "I need to talk to the client first"]);
  ok("voz-melhor-alternativa", alt.alternativa === 1 && alt.nota === 1 && alt.aprovado);
  const quase = compararFrase("I need to talk to the client first", "I need two talk too the client fist");
  ok("voz-som-trocado-aprova", quase.aprovado && quase.quase.length >= 2);
  const umaDif = compararFrase("I need to finish the project today", "I need to finish the project tomorrow");
  ok("voz-estrutura-uma-diferente-aprova", umaDif.aprovado && umaDif.nota >= 0.75);
  const errada = compararFrase("I need to talk to the client first", "I want pizza tomorrow night please");
  ok("voz-frase-errada-nao-aprova", !errada.aprovado && errada.nota < 0.75);
  const parecida = compararFrase("I'm going to send the proposal", "I am going to sent the proposel");
  ok("voz-palavra-parecida", parecida.aprovado && parecida.quase.length >= 1);
  ok("voz-sistema-vazio", decidirRetornoSistema(false, []).tipo === "vazio" && decidirRetornoSistema(false, ["  ", null]).tipo === "vazio");
  ok("voz-sistema-cancelado", decidirRetornoSistema(true, ["I need"]).tipo === "cancelado");
  ok("atualizacao-comparar-versoes", compararVersoes("1.1.0","1.1.0") === 0 && compararVersoes("v1.2.0","1.1.0") === 1 && compararVersoes("1.0.6","1.1.0") === -1 && compararVersoes("2.0","1.9.9") === 1);
  const relNova = interpretarRelease({tag_name:"v1.1.0", body:"Temporada 2\nNovas unidades", assets:[{name:"codev-english-1.2.0.apk", browser_download_url:"https://github.com/codariadev/codev-english/releases/download/v1.2.0/codev-english-1.2.0.apk"}]}, "1.0.6");
  ok("atualizacao-nova", relNova.tipo === "nova" && relNova.versao === "1.1.0" && relNova.urlApk.endsWith(".apk") && relNova.notas.includes("Temporada 2"));
  ok("atualizacao-sem", interpretarRelease({tag_name:"v1.1.0", assets:[]}, "1.1.0").tipo === "sem");
  ok("atualizacao-sem-apk", interpretarRelease({tag_name:"v1.1.0", assets:[]}, "1.0.6").tipo === "erro");
  iniciarLicao(0, 0);
  const continuarAntes = document.getElementById("btn-continuar");
  ok("licao-continuar-travado-antes", !!continuarAntes && continuarAntes.disabled && !document.body.classList.contains("em-licao") === false);
  ok("licao-sem-nav", document.body.classList.contains("em-licao"));
  ok("licao-sem-ja-falei", !document.body.textContent.includes("Já falei"));
  sessao.i = sessao.ex.findIndex(e => e.tipo === "transforma"); render();
  ok("transforma-falar-a-frase", document.body.textContent.includes("Falar a frase") && !document.body.textContent.includes("Já falei"));
  ok("responder-libera-continuar", responder(10, true) === true && !document.getElementById("btn-continuar").disabled);
  ok("responder-duplo-ignorado", responder(10, true) === false);
  const iAntesAvanco = sessao.i;
  avancar();
  ok("avancar-consome-pendente", sessao.i === iAntesAvanco + 1 && document.getElementById("btn-continuar").disabled);
  sessao = null; tela = "trilha"; document.body.classList.remove("em-licao");
  document.title = resultados.every(r => r.startsWith("PASS")) ? "TESTE-OK" : "TESTE-FALHOU";
  app.innerHTML = "<pre id='resultado-teste'>" + resultados.join("\n") + "</pre>";
  Promise.all([
    procurarAtualizacao(async () => ({ ok:true, status:200, json: async () => ({tag_name:"v9.9.9", body:"Teste", assets:[{name:"x.apk", browser_download_url:"https://github.com/codariadev/codev-english/releases/download/v9.9.9/x.apk"}]}) })),
    procurarAtualizacao(async () => ({ ok:false, status:404 })),
    procurarAtualizacao(async () => { throw new Error("sem rede"); })
  ]).then(([a,b,c]) => {
    const extra = ["PASS atualizacao-fetch-nova","PASS atualizacao-fetch-404","PASS atualizacao-fetch-rede"]
      .filter((_,i) => [a.tipo === "nova", b.tipo === "sem", c.tipo === "erro"][i]);
    const el = document.getElementById("resultado-teste");
    if (el) el.textContent += "\n" + extra.join("\n");
    if (extra.length !== 3) document.title = "TESTE-FALHOU";
  });

} else if (["voz-preparando","voz-ouvindo","voz-erro","voz-sistema","voz-resultado","voz-resultado-quase","voz-resultado-diferenca"].includes(params.get("tela"))) {
  iniciarLicao(0, 0);
  if (vozControle) vozControle.simular(params.get("tela").replace("voz-", ""));
} else if (params.get("tela") === "licao") {
  iniciarLicao(0, 0);
} else if ((params.get("tela") || "").startsWith("ex-")) {
  iniciarLicao(Math.min(UNIDADES.length-1, Math.max(0, parseInt(params.get("u") || "0", 10) || 0)), Math.min(2, Math.max(0, parseInt(params.get("l") || "0", 10) || 0)));
  const tipo = params.get("tela").slice(3);
  sessao.i = Math.max(0, sessao.ex.findIndex(e => e.tipo === tipo));
  render();
  if (params.get("voz") && vozControle) vozControle.simular(params.get("voz"));
} else if (params.get("tela") === "blocos") {
  iniciarLicao(0, 0); sessao.i = sessao.ex.findIndex(e => e.tipo === "blocos"); render();
 } else if (params.get("tela") === "atualizacao") {
  estadoAtualizacao = interpretarRelease({tag_name:"v1.2.0", body:"Nova temporada e correções.", assets:[{name:"codev-english-1.2.0.apk", browser_download_url:"https://github.com/codariadev/codev-english/releases/download/v1.2.0/codev-english-1.2.0.apk"}]}, VERSAO_APP);
  tela = "placar"; render();
} else if (params.get("tela") === "temporadas") {
  for (let ui=0; ui<7; ui++) for (let li=0; li<3; li++) S.feitas[ui+":"+li] = { em:hojeStr(), nota:1 };
  S.xp = Math.max(S.xp, 420); render();
  const el = document.getElementById("temporada-t2"); if (el) window.scrollTo(0, el.offsetTop - 12);
} else if (params.get("tela") === "placar") {
  tela = "placar"; render();
} else {
  render();
}
