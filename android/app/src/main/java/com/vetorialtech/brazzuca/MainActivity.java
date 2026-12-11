package com.vetorialtech.brazzuca;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.regex.Pattern;

/** O Brazzuca é a versão web dentro de uma WebView; aqui ficam só as bordas da tela, o voltar e a atualização. */
public class MainActivity extends Activity {
    private static final String DOMINIO = "appassets.androidplatform.net";
    private static final String INICIO = "https://" + DOMINIO + "/jogos/index.html";
    private static final String CANAL = "https://venus-servidor.tonysantquees95.workers.dev/atualizacao?app=brazzuca-android";
    // Só o APK publicado neste repositório, sempre com SHA-256 e com teto de tamanho.
    private static final Pattern URL_PERMITIDA = Pattern.compile(
            "^https://github\\.com/tonysantquees95-code/brazzuca/releases/download/[^/\\s?#]+/Brazzuca\\.apk$",
            Pattern.CASE_INSENSITIVE);
    private static final Pattern SHA256 = Pattern.compile("^[0-9a-fA-F]{64}$");
    private static final long TAMANHO_MAXIMO = 512L * 1024 * 1024;
    private volatile String shaBaixado = "";

    private static final int PEDIR_FOTO = 7;

    private WebView web;
    private ValueCallback<Uri[]> escolhaFoto;
    private volatile boolean baixando;

    @Override
    protected void onCreate(Bundle salvo) {
        super.onCreate(salvo);
        FrameLayout raiz = new FrameLayout(this);
        raiz.setBackgroundColor(getColor(R.color.fundo));
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.fundo));
        raiz.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(raiz);
        aplicarOrientacao(getSharedPreferences("brazzuca", MODE_PRIVATE).getString("orientacao", "vertical"));
        // o jogo fica sempre ENTRE a barra de notificações, a barra de navegação e o teclado
        ViewCompat.setOnApplyWindowInsetsListener(raiz, (v, insets) -> {
            Insets b = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            v.setPadding(b.left, b.top, b.right, b.bottom);
            return WindowInsetsCompat.CONSUMED;
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);

        final WebViewAssetLoader arquivos = new WebViewAssetLoader.Builder()
                .addPathHandler("/jogos/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest pedido) {
                return arquivos.shouldInterceptRequest(pedido.getUrl());
            }

            // só as páginas do próprio app abrem aqui dentro (a ponte BZApp nunca fica à mão de um site de fora)
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest pedido) {
                Uri u = pedido.getUrl();
                if (DOMINIO.equals(u.getHost())) return false;
                if ("https".equals(u.getScheme())) abrirFora(new Intent(Intent.ACTION_VIEW, u));
                return true;
            }
        });
        // escolher a foto do perfil: abre só a galeria/arquivos de imagem do aparelho
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> retorno, FileChooserParams parametros) {
                if (escolhaFoto != null) escolhaFoto.onReceiveValue(null);
                escolhaFoto = retorno;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("image/*");
                try {
                    startActivityForResult(Intent.createChooser(i, "Escolha uma foto"), PEDIR_FOTO);
                } catch (ActivityNotFoundException semGaleria) {
                    escolhaFoto = null;
                    retorno.onReceiveValue(null);
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Ponte(), "BZApp");
        web.loadUrl(INICIO);
    }

    @Override
    protected void onActivityResult(int pedido, int resultado, Intent dados) {
        if (pedido == PEDIR_FOTO) {
            if (escolhaFoto != null) {
                Uri[] escolhida = resultado == RESULT_OK && dados != null && dados.getData() != null ? new Uri[]{dados.getData()} : null;
                escolhaFoto.onReceiveValue(escolhida);
                escolhaFoto = null;
            }
            return;
        }
        super.onActivityResult(pedido, resultado, dados);
    }

    /** auto = segue o giro do aparelho; vertical e horizontal travam a tela do jogo. */
    private void aplicarOrientacao(String modo) {
        int o = ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
        if ("vertical".equals(modo)) o = ActivityInfo.SCREEN_ORIENTATION_PORTRAIT;
        else if ("horizontal".equals(modo)) o = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE;
        setRequestedOrientation(o);
    }

    private void abrirFora(Intent i) {
        try {
            startActivity(i);
        } catch (ActivityNotFoundException semNavegador) {
            // nada para abrir o endereço: fica no jogo
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.BZVoltar ? window.BZVoltar() : false", tratado -> {
            if (!"true".equals(tratado)) finish();
        });
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    private File apkBaixado() {
        return new File(new File(getCacheDir(), "atualizacao"), "Brazzuca.apk");
    }

    private void avisar(String estado, int porcento) {
        runOnUiThread(() -> web.evaluateJavascript("window.BZAtualizacao && window.BZAtualizacao('" + estado + "'," + porcento + ")", null));
    }

    private static HttpURLConnection abrir(String endereco) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(endereco).openConnection();
        c.setConnectTimeout(20000);
        c.setReadTimeout(30000);
        if (c.getResponseCode() != 200) throw new IOException("resposta " + c.getResponseCode());
        if (!"https".equals(c.getURL().getProtocol())) throw new IOException("sem https");
        return c;
    }

    private static String sha256De(File arquivo) throws Exception {
        MessageDigest resumo = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new java.io.FileInputStream(arquivo)) {
            byte[] b = new byte[65536];
            for (int n; (n = in.read(b)) > 0; ) resumo.update(b, 0, n);
        }
        StringBuilder obtido = new StringBuilder();
        for (byte x : resumo.digest()) obtido.append(String.format("%02x", x));
        return obtido.toString();
    }

    /** Pergunta ao servidor a versão mais nova; se houver, baixa o APK e confere o sha256 (obrigatório). */
    private void procurarEBaixar() {
        try {
            JSONObject nova;
            try (InputStream in = abrir(CANAL).getInputStream()) {
                ByteArrayOutputStream tudo = new ByteArrayOutputStream();
                byte[] b = new byte[4096];
                for (int n; (n = in.read(b)) > 0; ) {
                    tudo.write(b, 0, n);
                    if (tudo.size() > 65536) throw new IOException("resposta grande demais");
                }
                nova = new JSONObject(tudo.toString("UTF-8"));
            }
            if (nova.getInt("numero") <= Versao.numero(this)) {
                avisar("atual", 0);
                return;
            }
            String endereco = nova.optString("url", "");
            String esperado = nova.optString("sha256", "");
            long tamanhoAnunciado = nova.optLong("tamanho", 0);
            if (!URL_PERMITIDA.matcher(endereco).matches() || !SHA256.matcher(esperado).matches()
                    || tamanhoAnunciado < 0 || tamanhoAnunciado > TAMANHO_MAXIMO) {
                throw new IOException("atualização não permitida");
            }
            File destino = apkBaixado();
            File pasta = destino.getParentFile();
            if (pasta != null && !pasta.exists() && !pasta.mkdirs()) throw new IOException("sem pasta");
            HttpURLConnection c = abrir(endereco);
            // o GitHub redireciona o download para o armazenamento dele; fora disso não segue
            String host = c.getURL().getHost().toLowerCase(Locale.ROOT);
            if (!host.equals("github.com") && !host.endsWith(".githubusercontent.com")) throw new IOException("endereço não permitido");
            long total = tamanhoAnunciado > 0 ? tamanhoAnunciado : c.getContentLength(), feito = 0;
            int ultimo = -1;
            avisar("baixando", 0);
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(destino)) {
                byte[] b = new byte[65536];
                for (int n; (n = in.read(b)) > 0; ) {
                    feito += n;
                    if (feito > TAMANHO_MAXIMO) {
                        destino.delete();
                        throw new IOException("arquivo grande demais");
                    }
                    out.write(b, 0, n);
                    int p = total > 0 ? (int) Math.min(99, feito * 100 / total) : 0;
                    if (p != ultimo) avisar("baixando", ultimo = p);
                }
            }
            // rehash do arquivo já gravado, antes de considerar a atualização pronta
            if (!esperado.equalsIgnoreCase(sha256De(destino))) {
                destino.delete();
                throw new IOException("arquivo diferente");
            }
            shaBaixado = esperado;
            avisar("pronto", 100);
        } catch (Exception falha) {
            avisar("erro", 0);
        } finally {
            baixando = false;
        }
    }

    private final class Ponte {
        @JavascriptInterface
        public int versao() {
            return Versao.numero(MainActivity.this);
        }

        @JavascriptInterface
        public String orientacaoAtual() {
            return getSharedPreferences("brazzuca", MODE_PRIVATE).getString("orientacao", "vertical");
        }

        @JavascriptInterface
        public void orientacao(String modo) {
            if (!"auto".equals(modo) && !"vertical".equals(modo) && !"horizontal".equals(modo)) return;
            SharedPreferences.Editor e = getSharedPreferences("brazzuca", MODE_PRIVATE).edit();
            e.putString("orientacao", modo).apply();
            runOnUiThread(() -> aplicarOrientacao(modo));
        }

        @JavascriptInterface
        public void atualizar() {
            if (baixando) return;
            baixando = true;
            new Thread(MainActivity.this::procurarEBaixar).start();
        }

        /** Só instala o arquivo que o próprio app baixou e reconferido (rehash); o Android ainda pede a confirmação e confere a assinatura. */
        @JavascriptInterface
        public void instalar() {
            new Thread(() -> {
                File apk = apkBaixado();
                try {
                    if (!apk.exists() || !SHA256.matcher(shaBaixado).matches() || apk.length() > TAMANHO_MAXIMO
                            || !shaBaixado.equalsIgnoreCase(sha256De(apk))) {
                        apk.delete();
                        avisar("erro", 0);
                        return;
                    }
                } catch (Exception falha) {
                    avisar("erro", 0);
                    return;
                }
                runOnUiThread(() -> {
                    if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
                        avisar("permissao", 0);
                        abrirFora(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
                        return;
                    }
                    Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".arquivos", apk);
                    Intent i = new Intent(Intent.ACTION_VIEW);
                    i.setDataAndType(u, "application/vnd.android.package-archive");
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    abrirFora(i);
                });
            }).start();
        }
    }
}
