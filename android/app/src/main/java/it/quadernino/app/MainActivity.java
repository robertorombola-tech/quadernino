package it.quadernino.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Quadernino: l'app web (in assets/www) dentro una WebView.
 * La WebView di Android non ha la voce del browser, quindi la sintesi vocale
 * e il riconoscimento vocale passano dal ponte "AndroidApp" qui sotto.
 */
public class MainActivity extends Activity {
    private static final int REQ_MIC = 7;

    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private SpeechRecognizer rec;
    private String pendingLang = null;
    private final Handler main = new Handler(Looper.getMainLooper());

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);

        // le pagine dell'app restano qui; email (mailto:) e siti esterni si aprono con le app del telefono
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, android.webkit.WebResourceRequest r) {
                android.net.Uri u = r.getUrl();
                if ("file".equals(u.getScheme())) return false;
                try {
                    Intent i = "mailto".equals(u.getScheme()) ? new Intent(Intent.ACTION_SENDTO, u) : new Intent(Intent.ACTION_VIEW, u);
                    startActivity(i);
                } catch (Exception ignored) { }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "AndroidApp");

        tts = new TextToSpeech(this, status -> {
            ttsReady = status == TextToSpeech.SUCCESS;
            if (ttsReady) tts.setLanguage(Locale.ITALIAN);
        });

        if (state != null) web.restoreState(state);
        else web.loadUrl("file:///android_asset/www/index.html");
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (tts != null) tts.stop();
        stopListening();
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        if (rec != null) rec.destroy();
        web.destroy();
        super.onDestroy();
    }

    /* ---------- risposte verso la pagina ---------- */
    private void js(String code) {
        main.post(() -> web.evaluateJavascript(code, null));
    }

    private void micError(String code) {
        js("window.__micError && window.__micError(" + JSONObject.quote(code) + ")");
    }

    private void micResult(ArrayList<String> list) {
        JSONArray a = new JSONArray();
        if (list != null) for (String t : list) a.put(t);
        js("window.__micResult && window.__micResult(" + a + ")");
    }

    /* ---------- microfono ---------- */
    private void startListening(String lang) {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            pendingLang = lang;
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { micError("not-allowed"); return; }
        if (tts != null) tts.stop();
        if (rec != null) rec.destroy();
        rec = SpeechRecognizer.createSpeechRecognizer(this);
        rec.setRecognitionListener(new RecognitionListener() {
            @Override public void onResults(Bundle b) {
                micResult(b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION));
            }
            @Override public void onError(int e) {
                if (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) micResult(null);
                else if (e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) micError("not-allowed");
                else if (e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT) micError("network");
                else micError("error");
            }
            @Override public void onReadyForSpeech(Bundle b) { }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float v) { }
            @Override public void onBufferReceived(byte[] bytes) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onPartialResults(Bundle b) { }
            @Override public void onEvent(int t, Bundle b) { }
        });
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false);
        rec.startListening(i);
    }

    private void stopListening() {
        if (rec != null) { rec.cancel(); }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        if (code != REQ_MIC) return;
        String lang = pendingLang;
        pendingLang = null;
        if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED && lang != null) startListening(lang);
        else micError("not-allowed");
    }

    /* ---------- voci della sintesi vocale ---------- */
    private List<Voice> sortedVoices(Locale want) {
        List<Voice> list = new ArrayList<>();
        Set<Voice> all = null;
        try { all = tts.getVoices(); } catch (Exception ignored) { }
        if (all == null) return list;
        for (Voice v : all) {
            Locale l = v.getLocale();
            if (l == null || !l.getLanguage().equals(want.getLanguage())) continue;
            Set<String> f = v.getFeatures();
            if (f != null && f.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
            list.add(v);
        }
        Collections.sort(list, (a, b) -> {
            int ca = a.getLocale().getCountry().equals(want.getCountry()) ? 1 : 0;
            int cb = b.getLocale().getCountry().equals(want.getCountry()) ? 1 : 0;
            if (ca != cb) return cb - ca;
            if (a.getQuality() != b.getQuality()) return b.getQuality() - a.getQuality();
            if (a.isNetworkConnectionRequired() != b.isNetworkConnectionRequired()) return a.isNetworkConnectionRequired() ? 1 : -1;
            return a.getName().compareTo(b.getName());
        });
        return list;
    }

    /* ---------- ponte JavaScript ---------- */
    private class Bridge {
        @JavascriptInterface
        public boolean micAvailable() {
            return SpeechRecognizer.isRecognitionAvailable(MainActivity.this);
        }

        @JavascriptInterface
        public void listen(String lang) {
            main.post(() -> startListening(lang));
        }

        @JavascriptInterface
        public void stopListen() {
            main.post(MainActivity.this::stopListening);
        }

        @JavascriptInterface
        public boolean ttsAvailable() {
            return ttsReady;
        }

        /** voci installate per una lingua, le migliori per prime: [{name, locale, q, net}] */
        @JavascriptInterface
        public String voices(String lang) {
            JSONArray out = new JSONArray();
            if (!ttsReady) return out.toString();
            try {
                for (Voice v : sortedVoices(Locale.forLanguageTag(lang))) {
                    JSONObject o = new JSONObject();
                    o.put("name", v.getName());
                    o.put("locale", v.getLocale().toLanguageTag());
                    o.put("q", v.getQuality());
                    o.put("net", v.isNetworkConnectionRequired());
                    out.put(o);
                }
            } catch (Exception ignored) { }
            return out.toString();
        }

        @JavascriptInterface
        public void speak(String text, String lang, float rate, String voiceName) {
            if (!ttsReady) return;
            main.post(() -> {
                Locale loc = Locale.forLanguageTag(lang);
                Voice chosen = null;
                List<Voice> list = sortedVoices(loc);
                if (voiceName != null && !voiceName.isEmpty())
                    for (Voice v : list) if (v.getName().equals(voiceName)) chosen = v;
                // automatica: la migliore che funziona anche senza internet
                if (chosen == null) for (Voice v : list) if (!v.isNetworkConnectionRequired()) { chosen = v; break; }
                if (chosen != null) tts.setVoice(chosen);
                else if (tts.isLanguageAvailable(loc) >= TextToSpeech.LANG_AVAILABLE) tts.setLanguage(loc);
                tts.setSpeechRate(rate);
                tts.setPitch(1.0f);
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "q");
            });
        }

        @JavascriptInterface
        public void stopSpeak() {
            if (tts != null) tts.stop();
        }
    }
}
