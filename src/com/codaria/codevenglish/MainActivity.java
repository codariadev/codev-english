package com.codaria.codevenglish;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.DisplayCutout;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.JavascriptInterface;
import android.speech.tts.TextToSpeech;
import android.Manifest;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.os.Handler;
import android.os.Looper;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.Locale;
import android.net.Uri;
import android.provider.Settings;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

public class MainActivity extends Activity {
    private WebView web;
    private int safeTop;
    private int safeRight;
    private int safeBottom;
    private int safeLeft;
    private TextToSpeech tts;
    private boolean ttsPronto;
    private SpeechRecognizer reconhecedor;
    private boolean aguardandoPermissaoVoz;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private int sessaoVoz;
    private boolean vozAtiva;
    private boolean vozPronta;
    private boolean vozFalando;
    private boolean vozTentouDeNovo;
    private boolean aguardandoSistema;
    private String fraseAtual = "";
    private long ultimoNivelVoz;
    private Runnable timeoutVoz;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                aplicarSafeArea();
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        web.setBackgroundColor(Color.parseColor("#111111"));
        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                int r = tts.setLanguage(Locale.US);
                ttsPronto = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
            }
            web.evaluateJavascript("window.__ttsReady && window.__ttsReady(" + ttsPronto + ")", null);
        });
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface
            public void listen(String frase) {
                runOnUiThread(() -> iniciarEscuta(frase));
            }
            @JavascriptInterface
            public void cancelListen() {
                runOnUiThread(() -> cancelarEscuta(true));
            }
            @JavascriptInterface
            public void shareBackup(String texto) {
                runOnUiThread(() -> {
                    Intent enviar = new Intent(Intent.ACTION_SEND);
                    enviar.setType("text/plain");
                    enviar.putExtra(Intent.EXTRA_SUBJECT, "Codev English - backup do progresso");
                    enviar.putExtra(Intent.EXTRA_TEXT, texto);
                    startActivity(Intent.createChooser(enviar, "Guardar backup do Codev English"));
                });
            }

            @JavascriptInterface
            public void downloadUpdate(String url, String nome) {
                runOnUiThread(() -> baixarAtualizacao(url, nome));
            }
            @JavascriptInterface
            public void speak(String texto, double velocidade) {
                if (tts != null && ttsPronto) {
                    tts.setSpeechRate((float) velocidade);
                    tts.speak(texto, TextToSpeech.QUEUE_FLUSH, null, "codev-english");
                }
            }
        }, "CodevNative");
        web.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Insets barras = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                safeTop = barras.top;
                safeRight = barras.right;
                safeBottom = barras.bottom;
                safeLeft = barras.left;
            } else {
                safeTop = insets.getSystemWindowInsetTop();
                safeRight = insets.getSystemWindowInsetRight();
                safeBottom = insets.getSystemWindowInsetBottom();
                safeLeft = insets.getSystemWindowInsetLeft();
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    DisplayCutout cutout = insets.getDisplayCutout();
                    if (cutout != null) {
                        safeTop = Math.max(safeTop, cutout.getSafeInsetTop());
                        safeRight = Math.max(safeRight, cutout.getSafeInsetRight());
                        safeBottom = Math.max(safeBottom, cutout.getSafeInsetBottom());
                        safeLeft = Math.max(safeLeft, cutout.getSafeInsetLeft());
                    }
                }
            }
            aplicarSafeArea();
            return insets;
        });
        setContentView(web);
        Window w = getWindow();
        w.setStatusBarColor(Color.TRANSPARENT);
        w.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            w.setDecorFitsSystemWindows(false);
            try {
                WindowInsetsController controller = w.getInsetsController();
                if (controller != null) {
                    controller.setSystemBarsAppearance(
                            WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                                    | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
                            0);
                }
            } catch (RuntimeException e) {
                w.getDecorView().setSystemUiVisibility(
                        View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
);
            }
        } else {
            w.getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
                            | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }
        web.requestApplyInsets();
        if (savedInstanceState != null) {
            web.restoreState(savedInstanceState);
        } else {
            web.loadUrl("file:///android_asset/index.html");
        }
    }


    private void estadoAtualizacao(String estado, String mensagem, int pct) {
        runOnUiThread(() -> web.evaluateJavascript(
                "window.__updateState && window.__updateState("
                        + jsTexto(estado) + "," + jsTexto(mensagem) + "," + pct + ")", null));
    }
    private void baixarAtualizacao(String url, String nome) {
        String prefixo = "https://github.com/codariadev/codev-english/releases/download/";
        if (url == null || !url.startsWith(prefixo) || !url.toLowerCase(Locale.US).endsWith(".apk")) {
            estadoAtualizacao("erro", "Link de atualização recusado: só baixo APK das Releases oficiais do Codev English.", -1);
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !getPackageManager().canRequestPackageInstalls()) {
            estadoAtualizacao("erro",
                    "O Android precisa da tua permissão para este app instalar atualização. Abri a tela certa: libera \"Instalar apps desconhecidos\" para o Codev English, volta e toca em Baixar e instalar de novo.",
                    -1);
            try {
                Intent ajustes = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + getPackageName()));
                startActivity(ajustes);
            } catch (RuntimeException e) {
                try {
                    startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES));
                } catch (RuntimeException ignored) {}
            }
            return;
        }
        String nomeSeguro = (nome == null ? "codev-english.apk" : nome)
                .replaceAll("[^A-Za-z0-9._-]", "_");
        if (!nomeSeguro.toLowerCase(Locale.US).endsWith(".apk")) nomeSeguro += ".apk";
        final String nomeFinal = nomeSeguro;
        estadoAtualizacao("baixando", "Baixando atualização…", 0);
        new Thread(() -> {
            HttpURLConnection conexao = null;
            try {
                File pasta = new File(getCacheDir(), "updates");
                if (!pasta.exists() && !pasta.mkdirs()) throw new IllegalStateException("pasta");
                File destino = new File(pasta, nomeFinal);
                URL endereco = new URL(url);
                for (int salto = 0; salto < 6; salto++) {
                    conexao = (HttpURLConnection) endereco.openConnection();
                    conexao.setInstanceFollowRedirects(false);
                    conexao.setConnectTimeout(20000);
                    conexao.setReadTimeout(60000);
                    conexao.setRequestProperty("User-Agent", "CodevEnglish-Android");
                    int codigo = conexao.getResponseCode();
                    if (codigo == 301 || codigo == 302 || codigo == 303 || codigo == 307 || codigo == 308) {
                        String local = conexao.getHeaderField("Location");
                        conexao.disconnect();
                        if (local == null || !local.startsWith("https://")) {
                            throw new IllegalStateException("redirecionamento");
                        }
                        endereco = new URL(local);
                        continue;
                    }
                    if (codigo != 200) throw new IllegalStateException("HTTP " + codigo);
                    long total = conexao.getContentLengthLong();
                    long lido = 0;
                    int ultimoPct = -1;
                    try (InputStream entrada = conexao.getInputStream();
                         FileOutputStream saida = new FileOutputStream(destino)) {
                        byte[] buffer = new byte[16384];
                        int n;
                        while ((n = entrada.read(buffer)) > 0) {
                            saida.write(buffer, 0, n);
                            lido += n;
                            if (total > 0) {
                                int pct = (int) Math.min(99, lido * 100 / total);
                                if (pct != ultimoPct) {
                                    ultimoPct = pct;
                                    estadoAtualizacao("baixando", "Baixando atualização…", pct);
                                }
                            }
                        }
                    }
                    if (lido <= 0 || destino.length() <= 0) throw new IllegalStateException("vazio");
                    estadoAtualizacao("pronto",
                            "Download pronto. Confirma a instalação por cima; teu progresso fica.", 100);
                    runOnUiThread(() -> abrirInstalador(destino));
                    return;
                }
                throw new IllegalStateException("redirecionamentos demais");
            } catch (Exception e) {
                estadoAtualizacao("erro",
                        "Download falhou (" + e.getClass().getSimpleName()
                                + "). Confere a internet e tenta de novo; nada foi instalado.", -1);
            } finally {
                if (conexao != null) conexao.disconnect();
            }
        }).start();
    }
    private void abrirInstalador(File apk) {
        try {
            Uri uri = Uri.parse("content://com.codaria.codevenglish.apkprovider/" + apk.getName());
            Intent instalar = new Intent(Intent.ACTION_VIEW);
            instalar.setDataAndType(uri, "application/vnd.android.package-archive");
            instalar.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(instalar);
        } catch (RuntimeException e) {
            estadoAtualizacao("erro",
                    "Baixei, mas o Android não abriu o instalador. Tenta de novo ou baixa pela página da Release no GitHub.", -1);
        }
    }

    private String jsTexto(String texto) {
        return JSONObject.quote(texto == null ? "" : texto);
    }
    private String jsLista(ArrayList<String> textos) {
        JSONArray lista = new JSONArray();
        if (textos != null) {
            for (String t : textos) if (t != null && !t.trim().isEmpty()) lista.put(t.trim());
        }
        return lista.toString();
    }
    private void estadoVoz(String estado, String mensagem) {
        web.evaluateJavascript("window.__voiceState && window.__voiceState("
                + jsTexto(estado) + "," + jsTexto(mensagem) + ")", null);
    }
    private void erroVoz(String mensagem, int codigo) {
        web.evaluateJavascript("window.__voiceError && window.__voiceError("
                + jsTexto(mensagem) + "," + codigo + ")", null);
    }
    private void limparTimeoutVoz() {
        if (timeoutVoz != null) {
            handler.removeCallbacks(timeoutVoz);
            timeoutVoz = null;
        }
    }
    private void destruirReconhecedor() {
        limparTimeoutVoz();
        if (reconhecedor != null) {
            try { reconhecedor.cancel(); } catch (RuntimeException ignored) {}
            try { reconhecedor.destroy(); } catch (RuntimeException ignored) {}
            reconhecedor = null;
        }
    }
    private void encerrarVoz() {
        vozAtiva = false;
        vozPronta = false;
        vozFalando = false;
        destruirReconhecedor();
    }
    private void cancelarEscuta(boolean avisar) {
        sessaoVoz++;
        aguardandoPermissaoVoz = false;
        aguardandoSistema = false;
        encerrarVoz();
        if (avisar) estadoVoz("cancelado", "Escuta cancelada. Toca em Falar e comparar quando quiser tentar de novo.");
    }
    private void agendarTimeoutVoz(int sessao, long millis, String mensagem, int codigo) {
        limparTimeoutVoz();
        timeoutVoz = () -> {
            if (sessao != sessaoVoz || !vozAtiva) return;
            sessaoVoz++;
            encerrarVoz();
            erroVoz(mensagem, codigo);
        };
        handler.postDelayed(timeoutVoz, millis);
    }
    private String mensagemErroVoz(int error) {
        switch (error) {
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
                return "A rede demorou demais para o reconhecimento. Confere a internet e tenta de novo (erro 1).";
            case SpeechRecognizer.ERROR_NETWORK:
                return "Sem internet para o reconhecimento de voz do aparelho. Confere a conexão e tenta de novo (erro 2).";
            case SpeechRecognizer.ERROR_AUDIO:
                return "O microfone falhou ao gravar. Fecha outros apps que usam o microfone e tenta de novo (erro 3).";
            case SpeechRecognizer.ERROR_SERVER:
                return "O serviço de voz do aparelho falhou. Espera um pouco e tenta de novo (erro 4).";
            case SpeechRecognizer.ERROR_CLIENT:
                return "O serviço de voz travou ao iniciar. Tenta de novo; se repetir, fecha e abre o app (erro 5).";
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                return "Não ouvi fala a tempo. Toca de novo e fala logo que aparecer Ouvindo agora (erro 6).";
            case SpeechRecognizer.ERROR_NO_MATCH:
                return "Ouvi, mas não entendi a frase. Tenta de novo, perto do microfone e sem pressa (erro 7).";
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
                return "O reconhecimento embutido estava ocupado (erro 8) e não há tela de fala do sistema neste aparelho. Fala em voz alta e marca como saiu.";
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                return "Permissão do microfone negada. Libera o microfone nas permissões do app (erro 9).";
            case SpeechRecognizer.ERROR_TOO_MANY_REQUESTS:
                return "Muitas tentativas seguidas no serviço de voz. Espera um pouco e tenta de novo (erro 10).";
            case SpeechRecognizer.ERROR_SERVER_DISCONNECTED:
                return "O serviço de voz desconectou. Confere a internet e tenta de novo (erro 11).";
            case SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED:
                return "Inglês americano não está disponível no reconhecimento deste aparelho (erro 12).";
            case SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE:
                return "O pacote de voz em inglês não está baixado neste aparelho (erro 13).";
            default:
                return "Não consegui ouvir agora. Tenta de novo (erro " + error + ").";
        }
    }
    private void iniciarEscuta(String frase) {
        if (vozAtiva || aguardandoSistema) {
            estadoVoz("preparando", aguardandoSistema
                    ? "Tela de fala do Android aberta… fala a frase lá."
                    : "Preparando o microfone… espera aparecer Ouvindo agora.");
            return;
        }
        fraseAtual = frase == null ? "" : frase.trim();
        if (tts != null) {
            try { tts.stop(); } catch (RuntimeException ignored) {}
        }
        destruirReconhecedor();
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,
                RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-US");
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "en-US");
        intent.putExtra(RecognizerIntent.EXTRA_ONLY_RETURN_LANGUAGE_PREFERENCE, true);
        intent.putExtra(RecognizerIntent.EXTRA_PROMPT,
                fraseAtual.isEmpty() ? "Fala a frase em inglês" : "Fala: " + fraseAtual);
        intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
        intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, false);
        intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 2000L);
        intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1600L);
        intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 3000L);
        if (intent.resolveActivity(getPackageManager()) == null) {
            iniciarEmbutido();
            return;
        }
        try {
            aguardandoSistema = true;
            estadoVoz("preparando", "Abrindo a tela de fala do Android… fala a frase lá e volta para comparar.");
            startActivityForResult(intent, 43);
        } catch (ActivityNotFoundException e) {
            aguardandoSistema = false;
            iniciarEmbutido();
        } catch (SecurityException e) {
            aguardandoSistema = false;
            erroVoz(mensagemErroVoz(SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS),
                    SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS);
        }
    }
    private void iniciarEmbutido() {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            aguardandoPermissaoVoz = true;
            estadoVoz("permissao", "Pedindo permissão do microfone…");
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 42);
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            erroVoz("Reconhecimento de voz não disponível neste aparelho. Fala em voz alta e marca como saiu.", 0);
            return;
        }
        vozTentouDeNovo = false;
        comecarEscuta();
    }
    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != 43) return;
        aguardandoSistema = false;
        vozAtiva = false;
        if (resultCode == RESULT_CANCELED) {
            estadoVoz("cancelado", "Escuta cancelada na tela do Android. Sem perder o exercício: tenta de novo ou marca como saiu.");
            return;
        }
        ArrayList<String> textos = data == null ? null
                : data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        String texto = "";
        if (textos != null) {
            for (String candidato : textos) {
                if (candidato != null && !candidato.trim().isEmpty()) {
                    texto = candidato.trim();
                    break;
                }
            }
        }
        if (resultCode != RESULT_OK || texto.isEmpty()) {
            erroVoz("A tela de fala voltou sem transcrição. Tenta de novo, perto do microfone, ou fala em voz alta e marca como saiu.",
                    SpeechRecognizer.ERROR_NO_MATCH);
            return;
        }
        estadoVoz("processando", "Comparando o que foi ouvido…");
        web.evaluateJavascript("window.__voiceResult && window.__voiceResult("
                + jsLista(textos) + ")", null);
    }
    private void comecarEscuta() {
        final int sessao = ++sessaoVoz;
        vozAtiva = true;
        vozPronta = false;
        vozFalando = false;
        if (tts != null) {
            try { tts.stop(); } catch (RuntimeException ignored) {}
        }
        destruirReconhecedor();
        estadoVoz("preparando", "Preparando o microfone… ainda não fala. Espera aparecer Ouvindo agora.");
        agendarTimeoutVoz(sessao, 9000,
                "O reconhecimento demorou para preparar e foi cancelado. Tenta de novo; se repetir, me manda esta mensagem.", 6);
        handler.postDelayed(() -> {
            if (sessao != sessaoVoz || !vozAtiva) return;
            try {
                reconhecedor = SpeechRecognizer.createSpeechRecognizer(this);
                reconhecedor.setRecognitionListener(new RecognitionListener() {
                    public void onReadyForSpeech(Bundle params) {
                        if (sessao != sessaoVoz || !vozAtiva) return;
                        vozPronta = true;
                        estadoVoz("ouvindo", "Ouvindo agora — fala a frase.");
                        agendarTimeoutVoz(sessao, 14000,
                                "Não ouvi fala a tempo e a escuta foi encerrada. Toca de novo e fala logo que aparecer Ouvindo agora.", 6);
                    }
                    public void onBeginningOfSpeech() {
                        if (sessao != sessaoVoz || !vozAtiva) return;
                        vozFalando = true;
                        estadoVoz("ouvindo", "Ouvindo… pode terminar a frase.");
                        agendarTimeoutVoz(sessao, 14000,
                                "A escuta demorou demais e foi encerrada. Tenta de novo com a frase inteira.", 6);
                    }
                    public void onRmsChanged(float rmsdB) {
                        if (sessao != sessaoVoz || !vozAtiva || !vozPronta) return;
                        long agora = System.currentTimeMillis();
                        if (agora - ultimoNivelVoz < 180) return;
                        ultimoNivelVoz = agora;
                        double nivel = Math.max(0, Math.min(1, (rmsdB + 2) / 12.0));
                        web.evaluateJavascript("window.__voiceLevel && window.__voiceLevel(" + nivel + ")", null);
                    }
                    public void onBufferReceived(byte[] buffer) {}
                    public void onEndOfSpeech() {
                        if (sessao != sessaoVoz || !vozAtiva) return;
                        estadoVoz("processando", "Comparando o que foi ouvido…");
                        agendarTimeoutVoz(sessao, 7000,
                                "Ouvi o fim da fala, mas o reconhecimento não respondeu. Tenta de novo.", 4);
                    }
                    public void onError(int error) {
                        if (sessao != sessaoVoz || !vozAtiva) return;
                        boolean podeRepetir = !vozFalando && !vozTentouDeNovo
                                && (error == SpeechRecognizer.ERROR_CLIENT
                                || error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY
                                || error == SpeechRecognizer.ERROR_SERVER_DISCONNECTED);
                        if (podeRepetir) {
                            vozTentouDeNovo = true;
                            encerrarVoz();
                            estadoVoz("preparando", "O serviço de voz estava ocupado. Tentando de novo… ainda não fala.");
                            handler.postDelayed(() -> {
                                if (!vozAtiva) comecarEscuta();
                            }, 800);
                            return;
                        }
                        sessaoVoz++;
                        encerrarVoz();
                        erroVoz(mensagemErroVoz(error), error);
                    }
                    public void onResults(Bundle results) {
                        if (sessao != sessaoVoz || !vozAtiva) return;
                        ArrayList<String> textos = results == null ? null
                                : results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                        String texto = "";
                        if (textos != null) {
                            for (String candidato : textos) {
                                if (candidato != null && !candidato.trim().isEmpty()) {
                                    texto = candidato.trim();
                                    break;
                                }
                            }
                        }
                        sessaoVoz++;
                        encerrarVoz();
                        if (texto.isEmpty()) {
                            erroVoz(mensagemErroVoz(SpeechRecognizer.ERROR_NO_MATCH),
                                    SpeechRecognizer.ERROR_NO_MATCH);
                            return;
                        }
                        web.evaluateJavascript("window.__voiceResult && window.__voiceResult("
                                + jsLista(textos) + ")", null);
                    }
                    public void onPartialResults(Bundle partialResults) {
                        if (sessao != sessaoVoz || !vozAtiva || partialResults == null) return;
                        ArrayList<String> textos = partialResults.getStringArrayList(
                                SpeechRecognizer.RESULTS_RECOGNITION);
                        if (textos == null || textos.isEmpty()) return;
                        String texto = textos.get(0);
                        if (texto == null || texto.trim().isEmpty()) return;
                        vozFalando = true;
                        web.evaluateJavascript("window.__voicePartial && window.__voicePartial("
                                + jsTexto(texto.trim()) + ")", null);
                    }
                    public void onEvent(int eventType, Bundle params) {}
                });
                Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,
                        RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-US");
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "en-US");
                intent.putExtra(RecognizerIntent.EXTRA_ONLY_RETURN_LANGUAGE_PREFERENCE, true);
                intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
                intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
        intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, false);
                intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
                intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1800L);
                intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1400L);
                intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 2500L);
                reconhecedor.startListening(intent);
            } catch (RuntimeException e) {
                sessaoVoz++;
                encerrarVoz();
                erroVoz(mensagemErroVoz(SpeechRecognizer.ERROR_CLIENT),
                        SpeechRecognizer.ERROR_CLIENT);
            }
        }, 400);
    }
    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == 42 && aguardandoPermissaoVoz) {
            aguardandoPermissaoVoz = false;
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                estadoVoz("preparando", "Microfone liberado. Preparando… ainda não fala.");
                handler.postDelayed(() -> {
                    if (!vozAtiva) iniciarEmbutido();
                }, 350);
            } else {
                erroVoz(mensagemErroVoz(SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS),
                        SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS);
            }
        }
    }
    @Override
    protected void onPause() {
        if (vozAtiva && !aguardandoSistema) cancelarEscuta(true);
        super.onPause();
    }
    private void aplicarSafeArea() {
        if (web == null) return;
        float densidade = getResources().getDisplayMetrics().density;
        String js = "document.documentElement.style.setProperty('--safe-top','"
                + Math.round(safeTop / densidade) + "px');"
                + "document.documentElement.style.setProperty('--safe-right','"
                + Math.round(safeRight / densidade) + "px');"
                + "document.documentElement.style.setProperty('--safe-bottom','"
                + Math.round(safeBottom / densidade) + "px');"
                + "document.documentElement.style.setProperty('--safe-left','"
                + Math.round(safeLeft / densidade) + "px');";
        web.evaluateJavascript(js, null);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (web != null) web.saveState(outState);
    }

    @Override
    protected void onDestroy() {
        if (tts != null) { tts.stop(); tts.shutdown(); }
        sessaoVoz++;
        encerrarVoz();
        handler.removeCallbacksAndMessages(null);
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
