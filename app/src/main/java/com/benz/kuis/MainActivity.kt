package com.benz.kuis

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.graphics.Bitmap
import android.os.Bundle
import android.text.InputType
import android.util.Base64
import android.view.KeyEvent
import android.view.ViewGroup
import android.view.inputmethod.EditorInfo
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.LinearLayout
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.SocketTimeoutException
import java.net.URL
import java.net.URLEncoder

private const val SHIM = """
(function(){
  if (window.__gmShim) return; window.__gmShim = true;
  var cbs = {}, n = 0;
  window.__gmCb = function(id, r){
    var c = cbs[id]; if (!c) return; delete cbs[id];
    if (r.error === 'timeout') { c.ontimeout && c.ontimeout(r); return; }
    if (r.error) { c.onerror && c.onerror(r); return; }
    if (r.b64 !== undefined) {
      var bin = atob(r.b64), u = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      r.response = u.buffer; r.responseText = '';
    } else { r.response = r.responseText; }
    c.onload && c.onload(r);
  };
  window.GM_xmlhttpRequest = function(d){
    var id = ++n; cbs[id] = d;
    AndroidGM.xhr(id, d.method || 'GET', d.url, JSON.stringify(d.headers || {}),
      d.data == null ? null : String(d.data), d.timeout || 0, d.responseType === 'arraybuffer');
    return { abort: function(){ delete cbs[id]; } };
  };
  window.GM_getValue = function(k, def){
    var v = AndroidGM.get(String(k));
    if (v == null) return def;
    try { return JSON.parse(v); } catch (e) { return def; }
  };
  window.GM_setValue = function(k, v){ AndroidGM.set(String(k), JSON.stringify(v)); };
  window.GM_addStyle = function(css){
    var s = document.createElement('style'); s.textContent = css;
    (document.head || document.documentElement).appendChild(s); return s;
  };
  window.GM_registerMenuCommand = function(){};
})();
"""

class Bridge(private val ctx: Context, private val wv: WebView) {
    private val prefs = ctx.getSharedPreferences("gm", Context.MODE_PRIVATE)

    @JavascriptInterface fun get(k: String): String? = prefs.getString(k, null)
    @JavascriptInterface fun set(k: String, v: String) { prefs.edit().putString(k, v).apply() }

    @JavascriptInterface
    fun xhr(id: Int, method: String, url: String, headers: String, body: String?, timeout: Int, binary: Boolean) {
        Thread {
            val out = JSONObject()
            try {
                val c = URL(url).openConnection() as HttpURLConnection
                c.requestMethod = method
                c.instanceFollowRedirects = true
                c.connectTimeout = if (timeout > 0) timeout else 30000
                c.readTimeout = if (timeout > 0) timeout else 60000
                val h = JSONObject(headers)
                h.keys().forEach { c.setRequestProperty(it, h.getString(it)) }
                if (body != null && method != "GET") {
                    c.doOutput = true
                    c.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
                }
                val code = c.responseCode
                val stream = if (code >= 400) c.errorStream else c.inputStream
                val bytes = stream?.use { it.readBytes() } ?: ByteArray(0)
                out.put("status", code)
                out.put("statusText", c.responseMessage ?: "")
                out.put("finalUrl", c.url.toString())
                if (binary) out.put("b64", Base64.encodeToString(bytes, Base64.NO_WRAP))
                else out.put("responseText", String(bytes, Charsets.UTF_8))
            } catch (e: SocketTimeoutException) {
                out.put("error", "timeout")
            } catch (e: Exception) {
                out.put("error", e.message ?: "error")
            }
            wv.post { wv.evaluateJavascript("window.__gmCb($id,$out)", null) }
        }.start()
    }
}

class MainActivity : Activity() {
    private lateinit var wv: WebView
    private lateinit var bar: EditText
    private val userscript: String by lazy {
        val name = assets.list("")?.firstOrNull { it.endsWith(".js") } ?: ""
        if (name.isEmpty()) "" else assets.open(name).bufferedReader().use { it.readText() }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        bar = EditText(this).apply {
            setSingleLine()
            hint = "Ketik URL atau kata pencarian"
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_URI
            imeOptions = EditorInfo.IME_ACTION_GO
            setOnEditorActionListener { _, actionId, ev ->
                if (actionId == EditorInfo.IME_ACTION_GO ||
                    (ev != null && ev.keyCode == KeyEvent.KEYCODE_ENTER)) {
                    wv.loadUrl(normalize(text.toString())); clearFocus(); true
                } else false
            }
        }
        wv = WebView(this)
        root.addView(bar, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT))
        root.addView(wv, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f))
        setContentView(root)

        wv.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            loadWithOverviewMode = true
            useWideViewPort = true
        }
        CookieManager.getInstance().setAcceptThirdPartyCookies(wv, true)
        wv.addJavascriptInterface(Bridge(this, wv), "AndroidGM")
        wv.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest): Boolean {
                val s = r.url.scheme ?: ""
                return !(s == "http" || s == "https")
            }
            override fun onPageStarted(v: WebView, url: String, f: Bitmap?) {
                if (!bar.hasFocus()) bar.setText(url)
            }
            override fun onPageFinished(v: WebView, url: String) {
                if (url.startsWith("http")) v.evaluateJavascript(SHIM + "\n" + userscript, null)
            }
        }
        wv.loadUrl(intent?.data?.toString() ?: "https://www.google.com")
    }

    private fun normalize(s: String): String {
        val t = s.trim()
        return when {
            t.startsWith("http://") || t.startsWith("https://") -> t
            !t.contains(' ') && t.contains('.') -> "https://$t"
            else -> "https://www.google.com/search?q=" + URLEncoder.encode(t, "UTF-8")
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (wv.canGoBack()) wv.goBack() else super.onBackPressed()
    }
}
