package com.benz.kuis

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityService.GestureResultCallback
import android.accessibilityservice.GestureDescription
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Path
import android.graphics.PixelFormat
import android.graphics.Rect
import android.graphics.drawable.GradientDrawable
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.LinearLayout
import android.widget.TextView
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import kotlin.math.abs

object Gemini {
    fun ask(key: String, model: String, prompt: String): String {
        val c = URL("https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent")
            .openConnection() as HttpURLConnection
        c.requestMethod = "POST"
        c.connectTimeout = 20000
        c.readTimeout = 40000
        c.setRequestProperty("Content-Type", "application/json")
        c.setRequestProperty("X-goog-api-key", key)
        c.doOutput = true
        val body = JSONObject()
            .put("contents", JSONArray().put(JSONObject().put("parts",
                JSONArray().put(JSONObject().put("text", prompt)))))
            .put("generationConfig", JSONObject().put("temperature", 0))
        c.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
        val code = c.responseCode
        val txt = (if (code >= 400) c.errorStream else c.inputStream)
            ?.bufferedReader()?.use { it.readText() } ?: ""
        if (code != 200) throw Exception("HTTP $code")
        val parts = JSONObject(txt).getJSONArray("candidates").getJSONObject(0)
            .getJSONObject("content").getJSONArray("parts")
        val sb = StringBuilder()
        for (i in 0 until parts.length()) sb.append(parts.getJSONObject(i).optString("text"))
        return sb.toString()
    }
}

class AutoService : AccessibilityService() {
    companion object { @Volatile var instance: AutoService? = null }

    private class Item(val node: AccessibilityNodeInfo, val text: String)

    private val main = Handler(Looper.getMainLooper())
    private var wm: WindowManager? = null
    private var box: LinearLayout? = null
    private var statusTv: TextView? = null
    private var lp: WindowManager.LayoutParams? = null
    @Volatile private var auto = false
    @Volatile private var busy = false
    private val clearStatus = Runnable { statusTv?.visibility = View.GONE }
    private val nextWords = setOf(
        "selanjutnya", "lanjut", "lanjutkan", "berikutnya", "next", "continue",
        "soal berikutnya", "pertanyaan berikutnya", "next question",
        "periksa", "check", "kirim", "submit", "selesai", "finish"
    )

    override fun onServiceConnected() { instance = this; showBubble() }
    override fun onAccessibilityEvent(event: AccessibilityEvent?) {}
    override fun onInterrupt() {}
    override fun onUnbind(intent: Intent?): Boolean {
        auto = false
        hideBubble()
        instance = null
        return super.onUnbind(intent)
    }

    // ---------- Maskot melayang ----------
    fun toggleBubble() { if (box == null) showBubble() else hideBubble() }

    fun hideBubble() {
        main.post {
            try { box?.let { wm?.removeView(it) } } catch (e: Exception) {}
            box = null
            statusTv = null
        }
    }

    fun showBubble() {
        if (box != null) return
        val dm = resources.displayMetrics
        val d = dm.density
        wm = getSystemService(Context.WINDOW_SERVICE) as WindowManager

        val bubble = TextView(this).apply {
            text = "🤖"
            textSize = 26f
            gravity = Gravity.CENTER
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.parseColor("#E61A2B4C"))
                setStroke((2 * d).toInt(), Color.parseColor("#4FC3F7"))
            }
            layoutParams = LinearLayout.LayoutParams((56 * d).toInt(), (56 * d).toInt())
        }
        val st = TextView(this).apply {
            textSize = 12f
            setTextColor(Color.WHITE)
            visibility = View.GONE
            maxWidth = (230 * d).toInt()
            setPadding((10 * d).toInt(), (6 * d).toInt(), (10 * d).toInt(), (6 * d).toInt())
            background = GradientDrawable().apply {
                cornerRadius = 16 * d
                setColor(Color.parseColor("#CC000000"))
            }
        }
        statusTv = st
        val b = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.END
            addView(st)
            addView(bubble)
        }
        val p = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
            PixelFormat.TRANSLUCENT
        )
        p.gravity = Gravity.TOP or Gravity.END
        p.x = (12 * d).toInt()
        p.y = (dm.heightPixels * 0.55).toInt()
        lp = p

        bubble.setOnTouchListener(object : View.OnTouchListener {
            var sx = 0f; var sy = 0f; var ox = 0; var oy = 0
            var moved = false; var longFired = false
            val longRun = Runnable { if (!moved) { longFired = true; toggleAuto() } }
            override fun onTouch(v: View, e: MotionEvent): Boolean {
                when (e.actionMasked) {
                    MotionEvent.ACTION_DOWN -> {
                        sx = e.rawX; sy = e.rawY; ox = p.x; oy = p.y
                        moved = false; longFired = false
                        main.postDelayed(longRun, 700)
                    }
                    MotionEvent.ACTION_MOVE -> {
                        val dx = e.rawX - sx
                        val dy = e.rawY - sy
                        if (abs(dx) > 12 || abs(dy) > 12) { moved = true; main.removeCallbacks(longRun) }
                        if (moved) {
                            p.x = (ox - dx).toInt().coerceAtLeast(0)
                            p.y = (oy + dy).toInt().coerceAtLeast(0)
                            try { wm?.updateViewLayout(box, p) } catch (ex: Exception) {}
                        }
                    }
                    MotionEvent.ACTION_UP -> {
                        main.removeCallbacks(longRun)
                        if (!moved && !longFired) onTap()
                    }
                    MotionEvent.ACTION_CANCEL -> main.removeCallbacks(longRun)
                }
                return true
            }
        })
        wm?.addView(b, p)
        box = b
        say("Siap. Tap = jawab 1 soal. Tahan = auto.")
    }

    private fun say(msg: String) {
        main.post {
            statusTv?.apply { text = msg; visibility = View.VISIBLE }
            main.removeCallbacks(clearStatus)
            main.postDelayed(clearStatus, 7000)
        }
    }

    private fun hideBox() { main.post { box?.visibility = View.GONE } }
    private fun showBox() { main.post { box?.visibility = View.VISIBLE } }

    // ---------- Kontrol ----------
    private fun onTap() {
        if (auto) { stopAuto(); return }
        if (busy) return
        busy = true
        Thread { try { solve() } finally { busy = false } }.start()
    }

    private fun toggleAuto() { if (auto) stopAuto() else startAuto() }

    private fun stopAuto() { auto = false; say("Auto OFF") }

    private fun startAuto() {
        if (auto || busy) return
        auto = true
        busy = true
        say("Auto ON. Tap maskot buat stop.")
        Thread {
            try {
                var idle = 0
                var same = 0
                var last = ""
                while (auto) {
                    val a = solve()
                    if (!auto) break
                    if (a != null) {
                        same = if (a == last) same + 1 else 0
                        last = a
                        idle = 0
                        if (same >= 4) { say("Kayaknya stuck, auto berhenti"); break }
                        Thread.sleep(1500)
                        clickNext()
                        Thread.sleep(1500)
                    } else {
                        if (clickNext()) idle = 0 else idle++
                        if (idle >= 4) { say("Selesai / nggak ada soal lagi"); break }
                        Thread.sleep(1800)
                    }
                }
            } finally { auto = false; busy = false }
        }.start()
    }

    // ---------- Baca layar ----------
    private fun grab(strict: Boolean): List<Item> {
        val out = ArrayList<Item>()
        fun walk(n: AccessibilityNodeInfo?, depth: Int) {
            if (n == null || depth > 80) return
            if (strict && !n.isVisibleToUser) return
            val t = (n.text ?: n.contentDescription)?.toString()?.trim()
            if (!t.isNullOrEmpty() && (out.isEmpty() || out.last().text != t)) out.add(Item(n, t))
            for (i in 0 until n.childCount) walk(n.getChild(i), depth + 1)
        }
        walk(rootInActiveWindow, 0)
        return out
    }

    private fun norm(s: String) = s.lowercase().replace(Regex("\\s+"), " ").trim()

    private fun tap(x: Float, y: Float): Boolean {
        val latch = CountDownLatch(1)
        var ok = false
        main.post {
            val path = Path().apply { moveTo(x, y) }
            val g = GestureDescription.Builder()
                .addStroke(GestureDescription.StrokeDescription(path, 0, 60)).build()
            val started = dispatchGesture(g, object : GestureResultCallback() {
                override fun onCompleted(gd: GestureDescription?) { ok = true; latch.countDown() }
                override fun onCancelled(gd: GestureDescription?) { latch.countDown() }
            }, null)
            if (!started) latch.countDown()
        }
        latch.await(2, TimeUnit.SECONDS)
        return ok
    }

    private fun tapItem(i: Item): Boolean {
        val r = Rect()
        i.node.getBoundsInScreen(r)
        if (r.width() <= 0 || r.height() <= 0) return false
        hideBox()
        Thread.sleep(250)
        var ok = tap(r.exactCenterX(), r.exactCenterY())
        showBox()
        if (!ok) {
            var n: AccessibilityNodeInfo? = i.node
            while (n != null && !ok) {
                if (n.isClickable) ok = n.performAction(AccessibilityNodeInfo.ACTION_CLICK)
                n = n.parent
            }
        }
        return ok
    }

    private fun clickNext(): Boolean {
        val items = grab(true)
        val t = items.firstOrNull { norm(it.text) in nextWords } ?: return false
        return tapItem(t)
    }

    // Jawab 1 soal. Return teks jawaban kalau berhasil, null kalau gagal.
    private fun solve(): String? {
        val prefs = getSharedPreferences("cfg", Context.MODE_PRIVATE)
        val key = prefs.getString("key", "")?.trim().orEmpty()
        val model = prefs.getString("model", "gemini-flash-latest")?.trim().orEmpty()
            .ifEmpty { "gemini-flash-latest" }
        if (key.isEmpty()) { say("API key kosong. Isi dulu di app Kuis AI."); auto = false; return null }

        var items = grab(true)
        if (items.size < 3) items = grab(false)
        if (items.size < 3) { say("Layar nggak kebaca"); return null }
        val screen = items.joinToString("\n") { it.text }.take(7000)

        val prompt = "Berikut teks di layar HP (urut dari atas ke bawah, satu baris per elemen):\n---\n" +
            screen + "\n---\n" +
            "Temukan SATU soal pilihan ganda di layar itu dan tentukan jawaban yang paling benar.\n" +
            "Balas HANYA JSON satu baris tanpa penjelasan, format persis:\n" +
            "{\"ada_soal\":true,\"huruf\":\"A\",\"teks\":\"teks opsi jawaban persis seperti di layar, tanpa huruf depannya\"}\n" +
            "Kalau tidak ada soal pilihan ganda: {\"ada_soal\":false}"

        var reply: String? = null
        var err = ""
        for (m in listOf(model, "gemini-flash-latest", "gemini-flash-lite-latest").distinct()) {
            try { reply = Gemini.ask(key, m, prompt); break }
            catch (e: Exception) {
                err = e.message ?: "error"
                if (err.contains("401") || err.contains("403") || err.contains("429")) break
            }
        }
        if (reply == null) {
            say("Gemini error: $err")
            if (err.contains("401") || err.contains("403")) auto = false
            return null
        }
        val raw: String = reply
        val o = try {
            JSONObject(raw.substring(raw.indexOf('{'), raw.lastIndexOf('}') + 1))
        } catch (e: Exception) { say("Jawaban AI nggak kebaca"); return null }
        if (!o.optBoolean("ada_soal", false)) { say("Soal nggak ketemu di layar"); return null }

        val ans = norm(o.optString("teks"))
        val letter = o.optString("huruf").trim().lowercase()
        var best: Item? = null
        var bs = Int.MAX_VALUE
        for (i in items) {
            val nt = norm(i.text)
            val s = when {
                ans.isNotEmpty() && nt == ans -> 0
                ans.isNotEmpty() && nt.contains(ans) -> 1000 + (nt.length - ans.length)
                ans.length >= 4 && nt.length >= 4 && ans.contains(nt) -> 5000 + (ans.length - nt.length)
                else -> Int.MAX_VALUE
            }
            if (s < bs) { bs = s; best = i }
        }
        if (best == null && letter.isNotEmpty()) {
            val re = Regex("^" + Regex.escape(letter) + "[.):]?$")
            best = items.firstOrNull { re.matches(norm(it.text)) }
        }
        val target = best
        if (target == null) { say("Opsi jawaban nggak ketemu di layar"); return null }
        if (!tapItem(target)) { say("Gagal ngetuk jawaban"); return null }
        say("Jawab: " + target.text.take(40))
        return ans
    }
}
