package com.benz.kuis

import android.app.Activity
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Typeface
import android.os.Bundle
import android.provider.Settings
import android.text.InputType
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast

class MainActivity : Activity() {
    private lateinit var status: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val d = resources.displayMetrics.density
        val prefs = getSharedPreferences("cfg", Context.MODE_PRIVATE)
        fun px(v: Int) = (v * d).toInt()

        val col = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(px(20), px(36), px(20), px(24))
        }
        fun tv(t: String, sp: Float, bold: Boolean = false, top: Int = 12) = TextView(this).apply {
            this.text = t
            textSize = sp
            if (bold) setTypeface(null, Typeface.BOLD)
            setPadding(0, px(top), 0, 0)
        }
        fun button(t: String, onClick: () -> Unit) = Button(this).apply {
            this.text = t
            isAllCaps = false
            setOnClickListener { onClick() }
        }
        fun field(h: String, value: String) = EditText(this).apply {
            this.hint = h
            setText(value)
            setSingleLine()
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
        }

        status = tv("", 14f)
        val keyBox = field("Tempel API key Gemini di sini", prefs.getString("key", "") ?: "")
        val modelBox = field("Model", prefs.getString("model", "gemini-flash-latest") ?: "gemini-flash-latest")

        fun save() {
            prefs.edit()
                .putString("key", keyBox.text.toString().trim())
                .putString("model", modelBox.text.toString().trim().ifEmpty { "gemini-flash-latest" })
                .apply()
        }

        col.addView(tv("Kuis AI", 26f, true, 0))
        col.addView(status)
        col.addView(tv("API key Gemini", 14f, true, 20))
        col.addView(keyBox)
        col.addView(button("Tempel dari clipboard") {
            val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            val t = cm.primaryClip?.getItemAt(0)?.text?.toString()?.trim()
            if (t.isNullOrEmpty()) Toast.makeText(this@MainActivity, "Clipboard kosong", Toast.LENGTH_SHORT).show()
            else keyBox.setText(t)
        })
        col.addView(tv("Model", 14f, true, 12))
        col.addView(modelBox)
        col.addView(button("Simpan") {
            save()
            Toast.makeText(this@MainActivity, "Tersimpan", Toast.LENGTH_SHORT).show()
        })
        col.addView(button("Tes API key") {
            save()
            val k = keyBox.text.toString().trim()
            val m = modelBox.text.toString().trim().ifEmpty { "gemini-flash-latest" }
            Thread {
                val msg = try {
                    "Key jalan: " + Gemini.ask(k, m, "Balas satu kata saja: OK").trim().take(40)
                } catch (e: Exception) { "Gagal: " + e.message }
                runOnUiThread { Toast.makeText(this@MainActivity, msg, Toast.LENGTH_LONG).show() }
            }.start()
        })
        col.addView(tv("Langkah", 14f, true, 20))
        col.addView(button("Buka pengaturan aksesibilitas") {
            startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
        })
        col.addView(button("Tampilkan / sembunyikan maskot") {
            val s = AutoService.instance
            if (s == null) Toast.makeText(this@MainActivity, "Aktifkan dulu layanan aksesibilitasnya", Toast.LENGTH_LONG).show()
            else s.toggleBubble()
        })
        col.addView(tv(
            "Cara pakai:\n" +
            "- Buka kuis di Chrome / browser / app apa pun.\n" +
            "- Tap maskot = jawab 1 soal.\n" +
            "- Tahan maskot ±1 detik = mode auto (jawab terus dan ketuk tombol lanjut). Tap maskot lagi buat stop.\n" +
            "- Seret maskot buat geser posisinya.\n\n" +
            "Kalau layanan Kuis AI abu-abu / diblok: Info aplikasi Kuis AI, titik tiga di kanan atas, Izinkan setelan terbatas.",
            13f, false, 20
        ))
        setContentView(ScrollView(this).apply { addView(col) })
    }

    override fun onResume() {
        super.onResume()
        status.text = if (AutoService.instance != null) "Layanan: AKTIF"
        else "Layanan: MATI (aktifkan di Aksesibilitas)"
    }
}
