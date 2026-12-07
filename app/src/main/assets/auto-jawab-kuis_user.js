// ==UserScript==
// @name         Auto Jawab Kuis (Maskot AI)
// @namespace    pencipta-ai
// @author       BENZ PROJECT
// @version      3.2
// @description  Maskot AI: klik untuk buka pengaturan (UI glassmorphism), lalu jawab soal pilihan ganda dan esai otomatis pakai Gemini
// @match        https://*/*
// @match        http://*/*
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addStyle
// @grant        GM_registerMenuCommand
// @connect      generativelanguage.googleapis.com
// @connect      *
// ==/UserScript==

(function () {
  "use strict";
  if (document.getElementById("ai-auto-wrap")) return;

  // Maskot robot (dirender dari vault_robo.blend): 4 layer terpisah supaya bisa digerakkan
  const SPR = {
    armR: "data:image/webp;base64,UklGRooFAABXRUJQVlA4WAoAAAAQAAAAtwAAzQAAQUxQSJUCAAABoLvtt2nb+Y055t7nOu6sylZrJ5Vto7KNf8C2Wlut2dp2ssYc4xfsvVY34uyImADM/D/z/8z/M//P/P8vviIqki9Rwe+1llwpgNHSW9QRANVEKXSPR975mG+/ddsJawGaJsXWT5FkkOSPd+yALFccRbbmQXdrJK+ckxRVHM3WOD3MeBA0QYpD2YK9O7sQNT8Fa3/rzv4WZyRIdPwqGwcGN0ZJj+ImGge2eKYUZLdgU3oM4jbQ7IjOf4WNA52PoiC7FefQODDcVstPkWU/Dx/SeBEU2VXcwsaBHu/OFcmOyvr0GNK4CwrSg3tpHNh4Iyqyq7K+ewzweHfpIvnBvTQONO4MRXZVNnCPAcYbUZEf3Edjf+eLSxVJj8oGzaNfWLcxFPnBfTT2N16AivSqbOQe/ZzPjavkp+I2GnuHf70yCtJbZIXPIvoZj0BFfivOp7F344NQ5FdkyefhvZzvLy6SoIo92dg3rNsKBfmVMu/VAcbzUZHgil3Y2Nf59KhKhhT3Ra/wr1ZCQYILNnKPPh0PR0WGKy6nsafxOlRkWGTJZ4weLZ5fpJIixV5snB6tbQBFisv4NXqPxlOgSHHB5nROb7wfVXJUcXvYNOd7C7UgxSKLP2VMCes2gyLHiv3YONV4LirS9EyPxsdHVZJUsPHPHpPCP10RBUmuuJTGycbtUZFlmXuTPsl4PiqyXLBpOCc2PjZSSVPFpWETon2yEgrSLOM36RM6boeKNCs2cefvjeeiIs8VV9B+1/jQSCVRZfQcnWSLd+ejIM+CZb5jkOG+MRSJLtiq8yA7ngxFpisOp5E/8xqMkKz9aDQ+sKBKtg6PruMDYwhyXbAlgw+MpSDbBdfb7WMUZHwNQJDzIsh5wcz//2wFAFZQOCDOAgAAMBcAnQEquADOAD4xGItEIiGhELpMPCADBLS3cLmXAAUjN7Pbm3YnvFPkRZhz9AGxAeW+0BCqPHR9C+wF+on+u67voUfq6E85noCMunjcrBGXTxuVgjLp43KwRl08blYIy6eNysEZdPG5WCMuhh91q+rDDv4CWX54CAD/25UGMcJdHSAyqKaXGHq6eNuNRSd924/f64KXwBBq26yf/QEUOsIp8VSTQEXIXcuNkecz0BFC+siNiCm9P/oCMunjcrBGWsAA/v1O0AAAACH/86ZRf86YZGSbzc7K9b1z7TOgMq2vxwJcEejFlTo0W1qPuR8iDywx/ZZGWF/86YKYeQGxwHnXpX0QtweR2ogd0wOqyARUUA6H4M50E0/62HXBM3MMhVFE6TmP//X2iN9YRll1JphHxvjsMVzPdp32t8Mere2M1gBB9Ft7ebyV0ZRWCik2BOHbgouwv4Qvd/nfPHhk061YbtsshI10ocmgO5zrMhcCBMJDwaADNNX3///cYBplw8JIGZnaP/aS5bocsAFk5Yt0TymQHr/bs28pKqeiBo6f9IuF45k5GJm+qBO8SfEnswX2x0PNZ+1x9DJ4Og3dTvRuwCxYB7ucoTIdJfN4Zqvsd08uzItQU3TwbIcQz2Q00RDgI61eQk0ZjEeMz73BWgEA50KqnLWWGWuTpBoHfiQlrk7BsusWVfAAEN0nbHLg+RGbR/G0YQ/5yN0M4M3G6QpGdCGf2eLNbnjKzV7Xu/wiefKF7Me+mcehljSnfoNg75g1RiSPl7yJ2dIkIUVLzVifi3n/OtBiTfm0IijPuHGs7pI4fqx+7fcGvtsvdlUXxHvGzxfbZaXGH7fsOis/trLU5iz7/wR/W/Pt/+uZYnTdrduWLP/11xKkWHQKHkVIEu4/t4ICo/07evpQEmo7suQNZ3+WmNHYXw1GYqiFjMADwbnba/MRAAr9aAAAAA==",
    armL: "data:image/webp;base64,UklGRiwGAABXRUJQVlA4WAoAAAAQAAAAtwAAzQAAQUxQSJkCAAABoINtt2nb+ccYc93Ytku7tW1XdirbRmWju6hip7aT1ro25pjjD/ZeqxtxTkRMACb8P+H/Cf9P+H/C//+CLfZ7zZYWwWjTTKkB6HY/+sg999oCsDwJsM0Fr33F3y+4b0tAkiTY5v5FJMO9ObnwPhNNkclJi0n3xt9HJaepSIYU73BpsGcs5bTOJEGCT6Kx/zI+gZIgw9PhA2IZD0XJ0D5sA9ja91uqpgeKt5oPoPNVFElPwemsQ1h5Niw9oqt8EG1I83nbiGYHhj3pQ1g5BZYeFDxBHxKtbS+WHpXN57UYwMrJyA8MZ7EOocfhsPTA8Ap9ED/uND8qm89rMYDOY1DSA8NZrIPio84kPTC8TB9A57Eo+RFZ7evWhsRHRSU9MBzMOoDOE2D5QcGt9CHxdopEuw/o/aIt3UEsPzDs7B696JyKDMFwBWu/aG0nsQSh4CV6L1Y+i5Ih1c1me/SKmL6OaIJgOJC1FyuvR8kQCm5m7dXiy04lQ2Lde/Q+dB6PkiEYdpzTot8nkzRFKDidtQ8bd4OmCB0eZe1T4xmUHImu8m20HhEzNhRJEQx7uMc4Vp6DkiMYLqH3aPHR8pokKXiePo7OQ2A5gtpKX7XWI6ZJlmA4gHVcRN0ckiQU3MA6hjXORsmSWPc6fUzjx8tplqDYeHqLUWzcBZolFOzPOqbGHShpQsH1rKOCM1cXSZNY9xp9BJ2HwdIExSY/e4x5JlMo2I/LRgSnry6SJxRcy/o7Og+HJUqse5U+6tlUQbHxjNZIBqevJpIoGHZqLciIpVtDM4WCi7mMZOVpKKlCh4e5jHQ+A8uVlBVfYaXzuWxBsfF0Vo8X0gXD9tO5kHejZAuGbV/j/G1F0wWDXboHFAlXAIKUS1FM+P/v3ABWUDggbAMAADAaAJ0BKrgAzgA+MRiIRCIhiNUAEAGCWlu4XVG6wEmhl7aDcPbwB6AH6zemp+yvwQft36Rl3dngGkbwGfhowjPUVzn/RPsBfyD+d/7v+t8I/+qQSuC6aYhy4hy4hy4hy4hy4hy4hy4hy4hy4hy4hy4hy4hy4hy4hy4hy4hskgP+qm8cX0fi7OLJcXENlIuMhHJ1VMX3jJRM2xyyNUuZyema5FxDZ2hX4OObrgA6MDK5vCt3zMQ5cJzPRIGlf8Xe1r0ReknyEiHg5eXLiHLXNVR+r6VA0PJWoSwAAP7/4LZAAAAJ3//yTm3//43x98XweHPPyYASDnpiUxihRJOx1c2+biqKRxpokBP6M/+atldxUfWNHRpphmvVvxSSReOLPeqCvKQG4/k4xUhVjZ5k9+K9yxycYyBDH/6+tFsPzXdMxmPamFil09RjKiMZxcQ620dbynOmh4GrOmu8NqEJTbm259KiGroydwu7VUdRn3pdBZqv7pGB0ImphqcKZBI0IMy2rF6goxWA5c72FO5Mmou0i4ODj03P2e5mbbDJ/CUMB0Tfg0uWxt8P3HM+yyFjZQTogkzvszeG4+BWMlGF7kPF6mC4qL+WFbo7U2jrwX59Cuh39BPPuNrSKvTN6mteGMe1kINeSEQdMpyBm/veKeFYsTkZZsvFJkoh1adR6dtk9HVH8LXobzozKVflzZnq81KtBkyl0Vl+92LxBr+wsQhyRbZqPkJyxyxpP77JFrU/YYkFxlwReECntnDkPL6OeQd4/FeMR5mj0bpDfR3btP1nM6SmOwMdabKRN8VE9QccOkRyXa+HcDJwRCSK6KMf7YcaQOrHDroOMIQw1XpPlKXg/dYzETkc2AiMfwyMZCf6zt5D7UY2JvfE9HZhJaClK007CWkgc3eZMad3YZANvq1lQr3aTiQ2FLL3wV/pVIic+vvuSch0XhXiPLRyW1gfr/7JnVCtAp+q8yxC4HLQ0edz7cNdfW88+jl1dDOzeeVrKFMuYbyZUwaojg2g3L+JR/7Ogltm3s7WfdV/jGEaHyp0qeXcZX2R6SjDEg+NOOU/IcGhpvEfWjNkgpC5/8wHxcJfB15WxXE9tSDDmlGIZXtJudWa7V8TRzLXEJj/zFv+6pjETqTY8u7jqveLN39N7///tRFnfKRO2kAAAA==",
    body: "data:image/webp;base64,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",
    head: "data:image/webp;base64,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",
  };
  const SM = {"w": 184, "h": 206, "f": 63.105, "eyeL": [69.28, 76.61], "eyeR": [114.72, 76.61], "pivotL": [142.48, 126.14], "pivotR": [41.52, 126.14]};
  const NEXT = /(lanjut|selanjut|berikut|next|kirim|submit|simpan|selesai|finish|hasil)/i;
  const CHECK = /^(check|periksa|cek|jawab)$/i;
  // stable = berapa ms halaman harus "diam" dulu sebelum soal dibaca (biar nggak baca soal setengah ganti)
  const SPEEDS = {
    lambat: { label: "Lambat", hint: "Pelan, tiap soal ditunggu 3-7 detik dulu.", models: ["gemini-flash-latest", "gemini-flash-lite-latest"], min: 3500, max: 7000, poll: 800, stable: 350 },
    cepat: { label: "Cepat", hint: "Seimbang, tiap soal ditunggu 1-2 detik.", models: ["gemini-flash-lite-latest", "gemini-flash-latest"], min: 800, max: 2000, poll: 500, stable: 250 },
    ultra: { label: "Ultra", hint: "Tanpa jeda tambahan, tapi tetap cek soal sudah selesai muncul & klik benar-benar masuk.", models: ["gemini-flash-lite-latest", "gemini-flash-latest"], min: 0, max: 0, poll: 150, stable: 120 },
  };
  const fid = new WeakMap();
  let fidN = 0;
  const fieldId = (f) => { if (!fid.has(f)) fid.set(f, ++fidN); return fid.get(f); };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let running = false;
  let plan = null;
  let done = 0;

  // ---------- Pengaturan tersimpan ----------
  // API key Gemini bisa ditanam langsung di sini (isi di antara tanda kutip). Kalau diisi, kolom API key di menu disembunyikan.
  const EMBED_KEY = "AQ.Ab8RN6IU4Bm5RtI1xf5n0qcF-4ia4s6eUWr3gLo0ZdJKMGCMYw";
  let cfg = { key: "", speed: "cepat", human: false, wrong: 1, total: 10, glass: false };
  try { cfg = Object.assign(cfg, JSON.parse(GM_getValue("cfg", "{}"))); } catch (e) {}
  if (!cfg.key) cfg.key = GM_getValue("gemini_key", "") || "";
  if (EMBED_KEY.trim()) cfg.key = EMBED_KEY.trim();
  if (!SPEEDS[cfg.speed]) cfg.speed = "cepat";
  function save() { GM_setValue("cfg", JSON.stringify(cfg)); }
  const sp = () => SPEEDS[cfg.speed] || SPEEDS.cepat;

  // Tema warna ikut kecepatan: lambat = hijau, cepat = biru, ultra = merah
  // h = warna menu, eh = warna mata, hh = warna cahaya, sprite = target warna badan maskot (null = asli)
  const THEMES = {
    lambat: { h: 145, eh: 140, hh: 145, sprite: 145 },
    cepat: { h: 214, eh: 187, hh: 199, sprite: null },
    ultra: { h: 358, eh: 355, hh: 355, sprite: 358 },
  };
  let TH = THEMES[cfg.speed] || THEMES.cepat;
  let themeKey = null;
  const hs = (h, sat, l, a) => "hsla(" + Math.round(h) + "," + sat + "%," + l + "%," + (a == null ? 1 : a) + ")";

  // ---------- Panggil Gemini ----------
  function gemini(model, text, key, img) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: "POST",
        url: "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent",
        headers: { "Content-Type": "application/json", "X-goog-api-key": key },
        data: JSON.stringify({ contents: [{ parts: (img ? [{ inlineData: { mimeType: img.mime, data: img.data } }] : []).concat([{ text }]) }], generationConfig: { temperature: 0 } }),
        timeout: 30000,
        onload: (r) => {
          if (r.status !== 200) return reject(new Error("HTTP " + r.status));
          try {
            const j = JSON.parse(r.responseText);
            resolve((j.candidates[0].content.parts || []).map((p) => p.text || "").join(""));
          } catch (e) { reject(e); }
        },
        onerror: () => reject(new Error("koneksi gagal")),
        ontimeout: () => reject(new Error("timeout")),
      });
    });
  }
  async function ai(text, img) {
    if (!cfg.key) throw new Error("API key kosong");
    let err;
    // soal bergambar: pakai model yang lebih pintar dulu (bukan "lite")
    const ms = img ? [...sp().models].sort((a, b) => (/lite/.test(a) ? 1 : 0) - (/lite/.test(b) ? 1 : 0)) : sp().models;
    for (const m of ms) {
      try { return await gemini(m, text, cfg.key, img); } catch (e) { err = e; }
    }
    throw err;
  }

  // ---------- Pembaca halaman lintas iframe (iframe satu domain, mis. H5P di Moodle) ----------
  function allDocs(root, out) {
    root = root || document; out = out || [];
    out.push(root);
    root.querySelectorAll("iframe").forEach((f) => {
      try { const d = f.contentDocument; if (d && d.body) allDocs(d, out); } catch (e) {}
    });
    return out;
  }
  const qsa = (sel) => allDocs().flatMap((d) => [...d.querySelectorAll(sel)]);
  const docsText = () => allDocs().map((d) => (d.body ? d.body.innerText : "")).join("\n");
  const gcs = (e) => (e.ownerDocument.defaultView || window).getComputedStyle(e);
  function absTop(e) {
    let w = e.ownerDocument.defaultView || window;
    let y = e.getBoundingClientRect().top + w.scrollY;
    while (w && w.frameElement) {
      const p = w.frameElement;
      w = p.ownerDocument.defaultView;
      y += p.getBoundingClientRect().top + w.scrollY;
    }
    return y;
  }
  // iframe beda domain tidak bisa dibaca script; kasih tahu user alamatnya
  function frameHint() {
    const bad = [...document.querySelectorAll("iframe")].filter((f) => {
      try { return !f.contentDocument; } catch (e) { return true; }
    }).map((f) => f.src).filter(Boolean);
    return bad.length ? " | Ada iframe domain lain: " + bad[0].slice(0, 70) : "";
  }

  // ---------- Baca halaman ----------
  const mine = (e) => e.closest("#ai-auto-wrap, #aag-sheet, #aag-scrim");
  const vis = (e) => e.getClientRects().length > 0 && gcs(e).visibility !== "hidden";
  function tap(el) {
    const W = el.ownerDocument.defaultView || window;
    for (const t of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"]) {
      const C = t.startsWith("pointer") && W.PointerEvent ? W.PointerEvent : W.MouseEvent;
      el.dispatchEvent(new C(t, { bubbles: true, cancelable: true, view: W }));
    }
  }

  // Pilihan bertanda huruf A-E
  function findLetterOptions() {
    const badges = [...qsa("body *")].filter(
      (e) => e.children.length === 0 && /^[A-E]$/.test(e.textContent.trim()) && vis(e) && !mine(e)
    );
    if (badges.length < 2) return null;
    const opts = badges.map((b) => {
      let el = b;
      while (el.parentElement && badges.filter((x) => el.parentElement.contains(x)).length === 1) el = el.parentElement;
      return { letter: b.textContent.trim(), row: el };
    });
    let common = opts[0].row.parentElement;
    while (common && !opts.every((o) => common.contains(o.row))) common = common.parentElement;
    const card = (common && common.parentElement) || common || (common ? common.ownerDocument : document).body;
    return { opts, text: card.innerText.slice(0, 3000) };
  }

  // Pilihan tanpa huruf (tombol besar berwarna, seperti Wayground/Quizizz)
  function findButtons() {
    let c = [...qsa("button, [role=button], div, li, label")].filter((e) => {
      if (mine(e) || !vis(e)) return false;
      const r = e.getBoundingClientRect();
      if (r.width < (e.ownerDocument.defaultView || window).innerWidth * 0.4 || r.height < 40 || r.height > 260) return false;
      const t = (e.innerText || "").trim();
      if (!t || t.length > 150) return false;
      if (e.tagName !== "BUTTON" && e.getAttribute("role") !== "button" && gcs(e).cursor !== "pointer") return false;
      return true;
    });
    c = c.filter((e) => !c.some((o) => o !== e && o.contains(e)));
    const groups = {};
    c.forEach((e) => { const k = Math.round(e.getBoundingClientRect().width / 8); (groups[k] = groups[k] || []).push(e); });
    let best = null;
    Object.values(groups).forEach((g) => { if (g.length >= 2 && g.length <= 6 && (!best || g.length > best.length)) best = g; });
    if (!best) return null;
    best.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    const L = "ABCDEF";
    const opts = best.map((row, i) => ({ letter: L[i], row }));
    const top = best[0].getBoundingClientRect().top;
    const q = [...qsa("body *")]
      .filter((e) => e.children.length === 0 && vis(e) && !mine(e) && e.getBoundingClientRect().bottom <= top + 5)
      .map((e) => (e.innerText || e.textContent || "").trim())
      .filter((t) => t.length > 8)
      .sort((a, b) => b.length - a.length)[0] || docsText().slice(0, 500);
    const text = q + "\n\n" + opts.map((o) => o.letter + ". " + o.row.innerText.trim().replace(/\s+/g, " ")).join("\n");
    return { opts, text };
  }
  function findOptions() { return findLetterOptions() || findButtons(); }

  // Esai: kotak ketik yang kelihatan
  function findEssay() {
    const f = [...qsa("textarea, input[type=text], input:not([type])")].find(
      (e) => vis(e) && !mine(e) && !e.disabled && !e.readOnly
    );
    if (!f) return null;
    let c = f;
    for (let i = 0; i < 8 && c.parentElement && c.parentElement !== c.ownerDocument.body; i++) {
      c = c.parentElement;
      if (c.innerText.trim().length >= 25) break;   // sudah ketemu teks soalnya
    }
    return { field: f, text: c.innerText.slice(0, 3000) };
  }
  function fill(f, v) {
    const W = f.ownerDocument.defaultView || window;
    const proto = f.tagName === "TEXTAREA" ? W.HTMLTextAreaElement.prototype : W.HTMLInputElement.prototype;
    try { f.focus(); } catch (e) {}
    Object.getOwnPropertyDescriptor(proto, "value").set.call(f, v);
    ["input", "keyup", "change", "blur"].forEach((n) => f.dispatchEvent(new W.Event(n, { bubbles: true })));
  }

  const lbl = (e) => (e.innerText || e.value || e.getAttribute("aria-label") || e.title || "").trim();
  function clickables() {
    return [...qsa("button, a, input[type=button], input[type=submit], [role=button], [onclick], .h5p-question-next, .h5p-question-finish, div, span")].filter((e) => {
      if (mine(e) || !vis(e) || e.disabled || e.getAttribute("aria-disabled") === "true") return false;
      const t = lbl(e);
      if (!t || t.length > 40 || /^[A-E]\s/.test(t)) return false;
      if (e.tagName === "DIV" || e.tagName === "SPAN") return gcs(e).cursor === "pointer" && e.children.length <= 3;
      return true;
    });
  }
  function seen() {
    return clickables().map((e) => lbl(e).replace(/\s+/g, " ")).filter((t, i, a) => a.indexOf(t) === i).slice(0, 8).join(" | ");
  }
  function clickBtn(re) {
    const list = clickables()
      .filter((e) => re.test(lbl(e)) || (re === NEXT && /h5p-question-(next|finish)/.test(String(e.className))))
      // tombol ikon tanpa tulisan (panah navigasi soal) bisa bikin soal ke-skip, jadi hanya H5P yang boleh
      .filter((e) => re !== NEXT || (e.innerText || e.value || "").trim() || /h5p-/.test(String(e.className)));
    const b = list[list.length - 1];
    if (b) { status("Klik: " + (lbl(b) || "tombol").slice(0, 25)); tap(b); return true; }
    return false;
  }

  // ---------- Nomor soal & rencana salah sengaja ----------
  function progress() {
    const t = docsText();
    const m = t.match(/(\d{1,3})\s*(?:dari|of)\s*(\d{1,3})/i) || t.match(/(\d{1,3})\s*\/\s*(\d{1,3})/);
    if (m) {
      const c = +m[1], n = +m[2];
      if (n >= 2 && n <= 300 && c >= 1 && c <= n) return { cur: c, total: n };
    }
    return null;
  }
  function isWrongNow(curOv, totOv) {
    const p = progress();
    const total = totOv || (p ? p.total : Math.max(2, +cfg.total || 10));
    const cur = curOv || (p ? p.cur : done + 1);
    if (!plan || plan.total !== total) {
      const idx = Array.from({ length: total }, (_, i) => i + 1);
      for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [idx[i], idx[j]] = [idx[j], idx[i]];
      }
      plan = { total, wrong: new Set(idx.slice(0, Math.min(Math.max(0, +cfg.wrong || 0), total))) };
    }
    return plan.wrong.has(cur);
  }

  // Identitas satu soal = teks semua pilihan + nomor soal (biar soal beruntun dgn pilihan sama, mis. Benar/Salah, tetap dianggap beda)
  function keyOf(mc) {
    const p = progress();
    return mc.opts.map((o) => o.row.innerText.trim()).join("|") + "#" + (p ? p.cur : "");
  }
  // Sidik jari tampilan: berubah kalau klik benar-benar masuk (warna benar/salah, soal ganti, dst)
  function snap(mc) {
    return keyOf(mc) + "@" + mc.opts.map((o) => {
      const cs = gcs(o.row);
      return o.row.className + cs.backgroundColor + cs.borderColor;
    }).join("|");
  }
  // Tunggu sampai soal selesai muncul sepenuhnya (animasi / transisi selesai)
  async function settle(maxMs) {
    const need = sp().stable;
    const t0 = Date.now();
    let prev = null, since = Date.now();
    while (running && Date.now() - t0 < maxMs) {
      if (sheetOpen) { await sleep(200); since = Date.now(); continue; }
      const mc = findOptions();
      const s = mc ? snap(mc) + mc.text : "";
      if (s !== prev) { prev = s; since = Date.now(); }
      else if (Date.now() - since >= need) return;
      await sleep(50);
    }
  }
  // Klik pilihan lalu pastikan klik masuk; kalau tampilan nggak berubah, ulangi (maks 3x)
  async function press(letter) {
    for (let i = 0; i < 3 && running; i++) {
      const mc = findOptions();
      if (!mc) return true;
      const o = mc.opts.find((x) => x.letter === letter);
      if (!o) return false;
      const before = snap(mc);
      tap(o.row);
      const t0 = Date.now();
      while (running && Date.now() - t0 < 1000) {
        await sleep(70);
        const m2 = findOptions();
        if (!m2 || snap(m2) !== before) return true;
      }
    }
    return false;
  }

  // ---------- Tampilan: maskot + menu glassmorphism ----------
  const CSS = `
  #aag-scrim{position:fixed;inset:0;z-index:2147483645;background:transparent;visibility:hidden;pointer-events:none}
  #aag-scrim.on{visibility:visible;pointer-events:auto}
  #aag-sheet{position:fixed;left:0;top:0;z-index:2147483647;width:min(420px,calc(100vw - 20px));max-height:88vh;display:flex;flex-direction:column;border-radius:28px;overflow:hidden;
    color:hsla(calc(var(--aag-h,214) + 3), 72%, 21%, 1);font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
    background:linear-gradient(160deg,hsla(calc(var(--aag-h,214) - 4), 100%, 99%, 1) 0%,hsla(calc(var(--aag-h,214) + 1), 92%, 95%, 1) 100%);
    border:1px solid rgba(255,255,255,.95);
    box-shadow:0 10px 24px hsla(calc(var(--aag-h,214) + 5), 72%, 39%, .28);
    transform:translateY(var(--aag-dy,14px)) scale(.97);opacity:0;visibility:hidden;pointer-events:none;will-change:transform,opacity;transition:transform .18s cubic-bezier(.2,.8,.3,1),opacity .14s ease,visibility 0s linear .18s}
  #aag-sheet.on{transform:translateY(0) scale(1);opacity:1;visibility:visible;pointer-events:auto;transition:transform .18s cubic-bezier(.2,.8,.3,1),opacity .14s ease}
  #aag-sheet.glass{background:linear-gradient(160deg,rgba(255,255,255,.80) 0%,hsla(calc(var(--aag-h,214) - 3), 100%, 95%, .62) 55%,hsla(calc(var(--aag-h,214) - 1), 100%, 90%, .55) 100%);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:0 18px 40px hsla(calc(var(--aag-h,214) + 5), 72%, 39%, .32),0 2px 0 rgba(255,255,255,.95) inset}
  #aag-sheet .aag-bg{display:none}
  #aag-sheet.glass .aag-bg{display:block}
  #aag-sheet *{box-sizing:border-box;font-family:inherit;-webkit-tap-highlight-color:transparent}
  #aag-sheet button,#aag-sheet input{all:unset;box-sizing:border-box;font-family:inherit}
  #aag-sheet .aag-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:inherit}
  #aag-sheet .aag-blob{position:absolute;border-radius:50%;opacity:.8}
  #aag-sheet .aag-b1{width:210px;height:210px;left:-90px;top:-80px;background:radial-gradient(circle,hsla(calc(var(--aag-h,214) - 5), 100%, 78%, 1) 0%,hsla(calc(var(--aag-h,214) - 5), 100%, 78%, 0) 68%)}
  #aag-sheet .aag-b2{width:200px;height:200px;right:-90px;top:35%;background:radial-gradient(circle,hsla(calc(var(--aag-h,214) - 1), 100%, 86%, 1) 0%,hsla(calc(var(--aag-h,214) - 1), 100%, 86%, 0) 68%)}
  #aag-sheet .aag-b3{width:230px;height:230px;left:15%;bottom:-130px;background:radial-gradient(circle,hsla(calc(var(--aag-h,214) - 15), 100%, 75%, 1) 0%,hsla(calc(var(--aag-h,214) - 15), 100%, 75%, 0) 68%);opacity:.6}
  #aag-sheet .aag-scroll{position:relative;flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;padding:8px 16px 18px;-webkit-overflow-scrolling:touch}
  #aag-sheet .aag-grab{width:42px;height:5px;border-radius:5px;background:hsla(calc(var(--aag-h,214) + 3), 62%, 41%, .28);margin:2px auto 10px}
  #aag-sheet .aag-head{display:flex;align-items:center;gap:10px}
  #aag-sheet .aag-title{flex:1;min-width:0}
  #aag-sheet .aag-title b{display:block;font-size:19px;font-weight:800;letter-spacing:.2px;color:hsla(calc(var(--aag-h,214) + 5), 77%, 19%, 1)}
  #aag-sheet .aag-chip{display:inline-flex;align-items:center;gap:6px;margin-top:3px;font-size:12px;font-weight:600;color:hsla(calc(var(--aag-h,214) + 2), 58%, 40%, 1)}
  #aag-sheet .aag-dot{width:8px;height:8px;border-radius:50%;background:hsla(calc(var(--aag-h,214) - 1), 53%, 66%, 1);box-shadow:0 0 0 3px hsla(calc(var(--aag-h,214) - 1), 53%, 66%, .25)}
  #aag-sheet.run .aag-dot{background:hsla(calc(var(--aag-h,214) - 25), 67%, 46%, 1);box-shadow:0 0 0 3px hsla(calc(var(--aag-h,214) - 25), 67%, 46%, .3)}
  #aag-sheet .aag-x{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;color:hsla(calc(var(--aag-h,214) + 3), 68%, 34%, 1);cursor:pointer;
    background:linear-gradient(180deg,rgba(255,255,255,.95),hsla(calc(var(--aag-h,214) + 0), 100%, 93%, .7));border:1px solid rgba(255,255,255,.95);box-shadow:0 4px 12px hsla(calc(var(--aag-h,214) + 2), 65%, 45%, .2)}
  #aag-sheet .aag-card{margin-top:12px;padding:13px;border-radius:22px;
    background:linear-gradient(180deg,rgba(255,255,255,.72),rgba(255,255,255,.42));
    border:1px solid rgba(255,255,255,.9);box-shadow:0 8px 22px hsla(calc(var(--aag-h,214) + 2), 60%, 49%, .13),0 1px 0 #fff inset}
  #aag-sheet .aag-lbl{font-size:13px;font-weight:700;color:hsla(calc(var(--aag-h,214) + 4), 74%, 27%, 1);margin-bottom:8px}
  #aag-sheet .aag-sub{font-size:12px;color:hsla(calc(var(--aag-h,214) + 1), 39%, 45%, 1);margin-top:8px}
  #aag-sheet .aag-input{display:block;width:100%;height:46px;padding:0 14px;border-radius:15px;font-size:15px;color:hsla(calc(var(--aag-h,214) + 5), 77%, 19%, 1);
    background:rgba(255,255,255,.88);border:1px solid hsla(calc(var(--aag-h,214) + 0), 76%, 68%, .5);box-shadow:0 2px 6px hsla(calc(var(--aag-h,214) + 2), 65%, 45%, .08) inset;-webkit-user-select:text;user-select:text}
  #aag-sheet .aag-input::placeholder{color:hsla(calc(var(--aag-h,214) + 1), 37%, 63%, 1)}
  #aag-sheet .aag-input:focus{border-color:hsla(calc(var(--aag-h,214) + 0), 86%, 59%, 1);box-shadow:0 0 0 4px hsla(calc(var(--aag-h,214) + 0), 86%, 59%, .22)}
  #aag-sheet .aag-row{display:flex;gap:8px;align-items:center;margin-top:9px}
  #aag-sheet .aag-btn{display:flex;align-items:center;justify-content:center;height:42px;padding:0 16px;border-radius:14px;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}
  #aag-sheet .aag-ghost{flex:1;color:hsla(calc(var(--aag-h,214) + 2), 72%, 33%, 1);background:linear-gradient(180deg,rgba(255,255,255,.95),hsla(calc(var(--aag-h,214) + 1), 100%, 92%, .7));border:1px solid rgba(255,255,255,.95);box-shadow:0 4px 12px hsla(calc(var(--aag-h,214) + 2), 65%, 45%, .16)}
  #aag-sheet .aag-prim{flex:1;color:#fff;text-shadow:0 1px 1px hsla(calc(var(--aag-h,214) + 6), 86%, 27%, .35);background:linear-gradient(180deg,hsla(calc(var(--aag-h,214) - 7), 100%, 69%, 1) 0%,hsla(calc(var(--aag-h,214) + 1), 85%, 56%, 1) 55%,hsla(calc(var(--aag-h,214) + 4), 72%, 50%, 1) 100%);
    border:1px solid rgba(255,255,255,.55);box-shadow:0 8px 18px hsla(calc(var(--aag-h,214) + 4), 72%, 50%, .38),0 1px 0 rgba(255,255,255,.7) inset}
  #aag-sheet .aag-btn:active{transform:scale(.97)}
  #aag-sheet .aag-msg{font-size:12px;color:hsla(calc(var(--aag-h,214) + 2), 58%, 40%, 1);flex:1}
  #aag-sheet .aag-seg{display:flex;gap:4px;padding:4px;border-radius:18px;background:hsla(calc(var(--aag-h,214) + 0), 76%, 68%, .2);box-shadow:0 2px 6px hsla(calc(var(--aag-h,214) + 2), 65%, 45%, .12) inset}
  #aag-sheet .aag-seg button{flex:1;height:40px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;color:hsla(calc(var(--aag-h,214) + 2), 58%, 40%, 1);cursor:pointer;transition:all .2s}
  #aag-sheet .aag-seg button.on{color:#fff;text-shadow:0 1px 1px hsla(calc(var(--aag-h,214) + 6), 86%, 27%, .35);background:linear-gradient(180deg,hsla(calc(var(--aag-h,214) - 7), 100%, 69%, 1),hsla(calc(var(--aag-h,214) + 1), 85%, 56%, 1) 60%,hsla(calc(var(--aag-h,214) + 4), 72%, 50%, 1));box-shadow:0 6px 14px hsla(calc(var(--aag-h,214) + 4), 72%, 50%, .38),0 1px 0 rgba(255,255,255,.65) inset}
  #aag-sheet .aag-sw{display:flex;align-items:center;gap:12px}
  #aag-sheet .aag-sw .aag-sub{flex:1;margin:0}
  #aag-sheet .aag-tg{flex:0 0 54px;width:54px;height:32px;border-radius:16px;position:relative;cursor:pointer;background:hsla(calc(var(--aag-h,214) + 1), 49%, 62%, .4);box-shadow:0 2px 6px hsla(calc(var(--aag-h,214) + 2), 65%, 45%, .2) inset;transition:background .2s}
  #aag-sheet .aag-tg::after{content:"";position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:linear-gradient(180deg,#fff,hsla(calc(var(--aag-h,214) + 3), 100%, 93%, 1));box-shadow:0 3px 8px hsla(calc(var(--aag-h,214) + 5), 70%, 39%, .35);transition:transform .22s}
  #aag-sheet .aag-tg.on{background:linear-gradient(180deg,hsla(calc(var(--aag-h,214) - 7), 100%, 69%, 1),hsla(calc(var(--aag-h,214) + 1), 85%, 56%, 1))}
  #aag-sheet .aag-tg.on::after{transform:translateX(22px)}
  #aag-sheet .aag-num{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;font-size:13px;color:hsla(calc(var(--aag-h,214) + 4), 74%, 27%, 1);font-weight:600}
  #aag-sheet .aag-step{display:flex;align-items:center;gap:6px}
  #aag-sheet .aag-step button{width:34px;height:34px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:19px;color:hsla(calc(var(--aag-h,214) + 2), 72%, 33%, 1);cursor:pointer;background:linear-gradient(180deg,rgba(255,255,255,.95),hsla(calc(var(--aag-h,214) + 1), 100%, 92%, .7));border:1px solid rgba(255,255,255,.95);box-shadow:0 3px 8px hsla(calc(var(--aag-h,214) + 2), 65%, 45%, .16)}
  #aag-sheet .aag-step input{width:52px;height:34px;text-align:center;border-radius:11px;font-size:15px;color:hsla(calc(var(--aag-h,214) + 5), 77%, 19%, 1);background:rgba(255,255,255,.88);border:1px solid hsla(calc(var(--aag-h,214) + 0), 76%, 68%, .5)}
  #aag-sheet .aag-go{display:flex;align-items:center;justify-content:center;width:100%;height:54px;margin-top:14px;border-radius:20px;font-size:17px;font-weight:800;color:#fff;cursor:pointer;letter-spacing:.3px;
    text-shadow:0 1px 2px hsla(calc(var(--aag-h,214) + 6), 86%, 27%, .4);background:linear-gradient(180deg,hsla(calc(var(--aag-h,214) - 8), 100%, 71%, 1) 0%,hsla(calc(var(--aag-h,214) + 1), 85%, 56%, 1) 52%,hsla(calc(var(--aag-h,214) + 5), 73%, 49%, 1) 100%);border:1px solid rgba(255,255,255,.6);box-shadow:0 12px 26px hsla(calc(var(--aag-h,214) + 4), 72%, 50%, .42),0 1px 0 rgba(255,255,255,.75) inset}
  #aag-sheet .aag-go.stop{background:linear-gradient(180deg,#ff8c9a,#ea4863 55%,#d02f4d);box-shadow:0 12px 26px rgba(214,50,80,.38),0 1px 0 rgba(255,255,255,.7) inset}
  #aag-sheet .aag-go:active{transform:scale(.98)}
  #aag-sheet .aag-wm{margin-top:12px;text-align:center;font-size:11px;font-weight:800;letter-spacing:3px;color:hsla(calc(var(--aag-h,214) + 3), 60%, 40%, .6);-webkit-user-select:none;user-select:none}
  #aag-status{background:linear-gradient(180deg,rgba(255,255,255,.88),hsla(calc(var(--aag-h,214) + 0), 100%, 94%, .7));color:hsla(calc(var(--aag-h,214) + 3), 72%, 21%, 1);font-size:12.5px;font-weight:600;padding:7px 12px;border-radius:14px;max-width:230px;line-height:1.35;border:1px solid rgba(255,255,255,.95);
    box-shadow:0 6px 16px hsla(calc(var(--aag-h,214) + 2), 65%, 45%, .28);position:absolute;right:0;bottom:100%;margin-bottom:6px;width:max-content;white-space:normal}
  `;
  try { GM_addStyle(CSS); } catch (e) {
    const s = document.createElement("style"); s.textContent = CSS; (document.head || document.documentElement).appendChild(s);
  }

  function h(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // maskot (tetap sama, animasi melayang + glow saat jalan)
  const wrap = h("div");
  wrap.id = "ai-auto-wrap";
  wrap.style.cssText = "position:fixed;left:0;top:0;will-change:transform;z-index:2147483644;font-family:system-ui,sans-serif;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none";
  const st = h("div");
  st.id = "aag-status";
  st.style.display = "none";
  const btn = h("button");
  btn.id = "ai-auto-btn";
  btn.style.cssText = "background:none;border:0;padding:0;margin:0;cursor:pointer;line-height:0;-webkit-tap-highlight-color:transparent;display:block;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;transition:transform .15s ease";
  const MW = 84, K = MW / SM.w, MH = Math.round(SM.h * K);
  const mas = h("div");
  mas.style.cssText = "position:relative;width:" + MW + "px;height:" + MH + "px;will-change:transform";
  const layer = (src, extra) => {
    const i = new Image();
    i.src = src; i.alt = ""; i.draggable = false;
    i.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;-webkit-user-drag:none;user-select:none;will-change:transform;" + (extra || "");
    return i;
  };
  const org = (p) => "transform-origin:" + (p[0] * K).toFixed(1) + "px " + (p[1] * K).toFixed(1) + "px;";
  const armR = layer(SPR.armR, org(SM.pivotR));
  const armL = layer(SPR.armL, org(SM.pivotL));
  const mBody = layer(SPR.body);
  const headWrap = h("div");
  headWrap.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:50% 68%";
  const mHead = layer(SPR.head);
  const eyes = h("div");
  eyes.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%";
  const EW = 0.25 * SM.f * K, EH = 0.3 * SM.f * K;
  const mkEye = (c) => {
    const e = h("div");
    e.style.cssText = "position:absolute;left:" + (c[0] * K - EW / 2).toFixed(1) + "px;top:" + (c[1] * K - EH / 2).toFixed(1) + "px;width:" + EW.toFixed(1) + "px;height:" + EH.toFixed(1) + "px;box-sizing:border-box;transform-origin:50% 50%;";
    return e;
  };
  const eyeL = mkEye(SM.eyeL), eyeR = mkEye(SM.eyeR);
  let moodHappy = false;
  function setMood(happy) {
    moodHappy = happy;
    const eh = TH.eh;
    [eyeL, eyeR].forEach((e) => {
      if (happy) {
        // mata senang  ^ ^
        e.style.background = "transparent";
        e.style.border = "2.6px solid " + hs(eh - 2, 100, 69);
        e.style.borderBottom = "0";
        e.style.borderRadius = EW + "px " + EW + "px 0 0";
        e.style.height = (EH * 0.55).toFixed(1) + "px";
        e.style.marginTop = (EH * 0.18).toFixed(1) + "px";
        e.style.boxShadow = "0 0 6px " + hs(eh + 3, 100, 66, 0.95);
      } else {
        e.style.background = "radial-gradient(ellipse at 50% 40%," + hs(eh + 1, 100, 92) + " 0%," + hs(eh + 3, 100, 65) + " 55%," + hs(eh + 9, 82, 51) + " 100%)";
        e.style.border = "0";
        e.style.borderRadius = "50%";
        e.style.height = EH.toFixed(1) + "px";
        e.style.marginTop = "0";
        e.style.boxShadow = "0 0 6px " + hs(eh + 3, 100, 66, 0.9);
      }
    });
  }
  setMood(false);
  eyes.append(eyeL, eyeR);
  headWrap.append(mHead, eyes);
  // halo & bayangan statis (tanpa filter, jauh lebih ringan)
  const halo = h("div");
  halo.style.cssText = "position:absolute;left:-18%;top:-8%;width:136%;height:116%;border-radius:50%;background:radial-gradient(circle,rgba(90,205,255,.55) 0%,rgba(90,205,255,0) 66%);opacity:0;transition:opacity .3s;pointer-events:none";
  const shadow = h("div");
  shadow.style.cssText = "position:absolute;left:18%;bottom:-5px;width:64%;height:9px;border-radius:50%;background:radial-gradient(ellipse,rgba(20,60,130,.38) 0%,rgba(20,60,130,0) 70%);pointer-events:none";
  mas.append(halo, shadow, armR, armL, mBody, headWrap);
  btn.appendChild(mas);

  // animasi: melayang, kepala miring, lengan goyang, kedip, lirik kiri-kanan
  let anims = [];
  let sheetOpen = false;
  function startAnims(fast) {
    anims.forEach((a) => a.cancel());
    anims = [];
    if (!mas.animate) return;
    const A = (el, kf, opt) => anims.push(el.animate(kf, Object.assign({ iterations: Infinity, easing: "ease-in-out" }, opt)));
    const sp = fast ? 0.45 : 1;
    A(mas, [{ transform: "translateY(0)" }, { transform: "translateY(-" + (fast ? 8 : 6) + "px)" }, { transform: "translateY(0)" }], { duration: 2400 * sp });
    A(headWrap, [{ transform: "rotate(-2.5deg) translateY(0)" }, { transform: "rotate(2.5deg) translateY(-1.5px)" }, { transform: "rotate(-2.5deg) translateY(0)" }], { duration: 3200 * sp });
    const a = fast ? 26 : 9;
    A(armL, [{ transform: "rotate(0deg)" }, { transform: "rotate(-" + a + "deg)" }, { transform: "rotate(0deg)" }], { duration: 1800 * sp });
    A(armR, [{ transform: "rotate(0deg)" }, { transform: "rotate(" + a + "deg)" }, { transform: "rotate(0deg)" }], { duration: 1800 * sp, delay: fast ? 120 : 350 });
    if (!fast) {
      const blink = [{ transform: "scaleY(1)", offset: 0 }, { transform: "scaleY(1)", offset: 0.93 }, { transform: "scaleY(.08)", offset: 0.965 }, { transform: "scaleY(1)", offset: 1 }];
      A(eyeL, blink, { duration: 4200, easing: "linear" });
      A(eyeR, blink, { duration: 4200, easing: "linear" });
      A(eyes, [{ transform: "translateX(0)", offset: 0 }, { transform: "translateX(0)", offset: 0.55 }, { transform: "translateX(1.8px)", offset: 0.62 }, { transform: "translateX(1.8px)", offset: 0.76 }, { transform: "translateX(-1.8px)", offset: 0.84 }, { transform: "translateX(-1.8px)", offset: 0.94 }, { transform: "translateX(0)", offset: 1 }], { duration: 9000, easing: "linear" });
    }
  }
  startAnims(false);
  function setGlow(on) {
    halo.style.opacity = on ? "1" : "0";
    setMood(on);
    startAnims(on);
    if (sheetOpen) anims.forEach((a) => a.pause());
  }

  // ---------- posisi maskot: tahan lalu geser ----------
  let pos = null;
  try { pos = JSON.parse(GM_getValue("mpos", "null")); } catch (e) {}
  function setXY(x, y) {
    const w = MW, hh = MH;
    x = Math.max(4, Math.min(window.innerWidth - w - 4, x));
    y = Math.max(4, Math.min(window.innerHeight - hh - 4, y));
    wrap.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    st.style.bottom = y < 70 ? "auto" : "100%";
    st.style.top = y < 70 ? "100%" : "auto";
    st.style.marginTop = y < 70 ? "6px" : "0";
    st.style.right = x < window.innerWidth / 2 ? "auto" : "0";
    st.style.left = x < window.innerWidth / 2 ? "0" : "auto";
    return [x, y];
  }
  function applyPos() {
    const w = MW, hh = MH;
    if (pos) setXY(pos.x * window.innerWidth, pos.y * window.innerHeight);
    else setXY(window.innerWidth - 8 - w, window.innerHeight - 90 - hh);
  }
  window.addEventListener("resize", applyPos);
  let holdT = 0, held = false, cancelled = false, sx = 0, sy = 0, ox = 0, oy = 0, noClick = false;
  function grab(on) {
    held = on;
    btn.style.transform = on ? "scale(1.14)" : "";
    startAnims(on || running);
    if (sheetOpen) anims.forEach((a) => a.pause());
    if (on && navigator.vibrate) { try { navigator.vibrate(18); } catch (e) {} }
  }
  btn.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    sx = e.clientX; sy = e.clientY;
    const r = wrap.getBoundingClientRect();
    ox = r.left; oy = r.top;
    cancelled = false;
    clearTimeout(holdT);
    holdT = setTimeout(() => {
      try { btn.setPointerCapture(e.pointerId); } catch (x) {}
      grab(true);
    }, 320);
  });
  btn.addEventListener("pointermove", (e) => {
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!held) {
      if (Math.hypot(dx, dy) > 12) { clearTimeout(holdT); cancelled = true; }
      return;
    }
    e.preventDefault();
    setXY(ox + dx, oy + dy);
  });
  const endPress = () => {
    clearTimeout(holdT);
    if (held) {
      const r = wrap.getBoundingClientRect();
      pos = { x: r.left / window.innerWidth, y: r.top / window.innerHeight };
      try { GM_setValue("mpos", JSON.stringify(pos)); } catch (e) {}
      grab(false);
      noClick = true;
      setTimeout(() => { noClick = false; }, 120);
    }
  };
  btn.addEventListener("pointerup", endPress);
  btn.addEventListener("pointercancel", endPress);
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
  btn.addEventListener("dragstart", (e) => e.preventDefault());
  function status(t) { st.style.display = "block"; st.textContent = t; }

  // lembar menu (bottom sheet)
  const scrim = h("div"); scrim.id = "aag-scrim";
  const sheet = h("div"); sheet.id = "aag-sheet";
  const bg = h("div", "aag-bg");
  bg.append(h("div", "aag-blob aag-b1"), h("div", "aag-blob aag-b2"), h("div", "aag-blob aag-b3"));
  const scroll = h("div", "aag-scroll");
  sheet.append(bg, scroll);

  // menu selalu nempel di dekat robot: muncul di atas robot kalau ruang atas lebih lega, kalau tidak di bawahnya
  function placeSheet() {
    const vv = window.visualViewport;
    const vw = window.innerWidth;
    const vTop = (vv ? vv.offsetTop : 0) + 10;
    const vBot = (vv ? vv.offsetTop + vv.height : window.innerHeight) - 10;
    const r = btn.getBoundingClientRect();
    const w = Math.min(420, vw - 20);
    const cx = r.left + r.width / 2;
    const left = Math.max(10, Math.min(vw - w - 10, cx - w / 2));
    const aboveEnd = Math.min(r.top - 8, vBot);
    const belowStart = Math.max(r.bottom + 8, vTop);
    const availAbove = aboveEnd - vTop;
    const availBelow = vBot - belowStart;
    const above = availAbove >= availBelow;
    sheet.style.width = w + "px";
    sheet.style.left = left + "px";
    sheet.style.maxHeight = Math.max(160, above ? availAbove : availBelow) + "px";
    if (above) { sheet.style.top = "auto"; sheet.style.bottom = (window.innerHeight - aboveEnd) + "px"; }
    else { sheet.style.bottom = "auto"; sheet.style.top = belowStart + "px"; }
    sheet.style.transformOrigin = Math.round(cx - left) + "px " + (above ? "100%" : "0%");
    sheet.style.setProperty("--aag-dy", above ? "14px" : "-14px");
  }
  function openSheet(on) {
    if (on) { refresh(); placeSheet(); }
    sheetOpen = on;
    sheet.classList.toggle("on", on);
    scrim.classList.toggle("on", on);
    anims.forEach((a) => (on ? a.pause() : a.play()));
  }
  scrim.onclick = () => openSheet(false);

  // keyboard muncul / layar berubah ukuran: posisi menu ikut dihitung ulang
  const rePlace = () => { if (sheetOpen) placeSheet(); };
  window.addEventListener("resize", rePlace);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", rePlace);
    window.visualViewport.addEventListener("scroll", rePlace);
  }

  // header
  scroll.appendChild(h("div", "aag-grab"));
  const head = h("div", "aag-head");
  const ttl = h("div", "aag-title");
  ttl.appendChild(h("b", "", "Pengaturan AI"));
  const chip = h("span", "aag-chip");
  const dot = h("span", "aag-dot");
  const chipTxt = h("span", "", "Siap");
  chip.append(dot, chipTxt);
  ttl.appendChild(chip);
  const closeBtn = h("button", "aag-x", "\u00D7");
  closeBtn.onclick = () => openSheet(false);
  head.append(ttl, closeBtn);
  scroll.appendChild(head);

  // API key: kolom teks biasa (bukan password) supaya papan klip keyboard muncul + tombol Tempel
  const keyCard = h("div", "aag-card");
  keyCard.appendChild(h("div", "aag-lbl", "API key Gemini"));
  const keyInput = h("input", "aag-input");
  keyInput.type = "text";
  keyInput.name = "aag_gemini_k";
  keyInput.autocomplete = "off";
  keyInput.setAttribute("autocapitalize", "none");
  keyInput.setAttribute("autocorrect", "off");
  keyInput.spellcheck = false;
  keyInput.inputMode = "text";
  keyInput.enterKeyHint = "done";
  const keyMsg = h("span", "aag-msg");
  function saveKey() {
    const v = keyInput.value.replace(/[\s"']/g, "");
    if (!v) { keyMsg.textContent = "Kosong, nggak diubah"; return; }
    cfg.key = v; save(); keyInput.value = ""; refresh(); keyMsg.textContent = "Tersimpan \u2713";
  }
  keyInput.addEventListener("paste", () => setTimeout(() => { if (keyInput.value.trim().length > 20) saveKey(); }, 50));
  keyInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); saveKey(); keyInput.blur(); } });
  keyInput.addEventListener("focus", () => setTimeout(() => { try { keyInput.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} }, 350));
  const pasteBtn = h("button", "aag-btn aag-ghost", "Tempel");
  pasteBtn.onclick = async () => {
    try {
      const t = (await navigator.clipboard.readText()).trim();
      if (!t) throw new Error("kosong");
      keyInput.value = t;
      saveKey();
    } catch (e) {
      keyInput.focus();
      keyMsg.textContent = "Clipboard diblokir, tekan lama di kolom lalu Tempel";
    }
  };
  const keySave = h("button", "aag-btn aag-prim", "Simpan");
  keySave.onclick = saveKey;
  const keyRow = h("div", "aag-row");
  keyRow.append(pasteBtn, keySave);
  const keyMsgRow = h("div", "aag-sub");
  keyMsgRow.appendChild(keyMsg);
  keyCard.append(keyInput, keyRow, keyMsgRow);
  scroll.appendChild(keyCard);
  if (EMBED_KEY.trim()) keyCard.style.display = "none";

  // kecepatan
  const speedCard = h("div", "aag-card");
  speedCard.appendChild(h("div", "aag-lbl", "Kecepatan jawab"));
  const seg = h("div", "aag-seg");
  const speedBtns = {};
  Object.keys(SPEEDS).forEach((k) => {
    const b = h("button", "", SPEEDS[k].label);
    b.onclick = () => { cfg.speed = k; save(); refresh(); };
    speedBtns[k] = b;
    seg.appendChild(b);
  });
  const speedHint = h("div", "aag-sub");
  speedCard.append(seg, speedHint);
  scroll.appendChild(speedCard);

  // mirip manusia
  const humanCard = h("div", "aag-card");
  humanCard.appendChild(h("div", "aag-lbl", "Mirip manusia (sengaja salah)"));
  const sw = h("div", "aag-sw");
  const humanNote = h("div", "aag-sub");
  const tg = h("button", "aag-tg");
  tg.onclick = () => { cfg.human = !cfg.human; save(); refresh(); };
  sw.append(humanNote, tg);
  function numRow(label, field, min, max) {
    const d = h("div", "aag-num");
    d.appendChild(h("span", "", label));
    const box = h("div", "aag-step");
    const minus = h("button", "", "\u2212");
    const plus = h("button", "", "+");
    const inp = h("input");
    inp.type = "number";
    inp.inputMode = "numeric";
    const set = (v) => {
      v = Math.max(min, Math.min(max, Math.round(+v) || min));
      cfg[field] = v; inp.value = v; save(); refresh();
    };
    minus.onclick = () => set((+cfg[field] || 0) - 1);
    plus.onclick = () => set((+cfg[field] || 0) + 1);
    inp.onchange = () => set(inp.value);
    box.append(minus, inp, plus);
    d.appendChild(box);
    d.sync = () => { inp.value = cfg[field]; };
    return d;
  }
  const wrongRow = numRow("Salah berapa soal", "wrong", 0, 99);
  const totalRow = numRow("Total soal (jika tak terbaca)", "total", 2, 300);
  const humanSub = h("div");
  humanSub.append(wrongRow, totalRow);
  humanCard.append(sw, humanSub);
  scroll.appendChild(humanCard);

  // efek kaca (blur) bisa dimatikan kalau HP terasa berat
  const fxCard = h("div", "aag-card");
  fxCard.appendChild(h("div", "aag-lbl", "Efek kaca (blur)"));
  const fxSw = h("div", "aag-sw");
  const fxNote = h("div", "aag-sub", "Nyalakan kalau HP kuat. Default mati biar menu ringan & lancar.");
  const fxTg = h("button", "aag-tg");
  fxTg.onclick = () => { cfg.glass = !cfg.glass; save(); refresh(); };
  fxSw.append(fxNote, fxTg);
  fxCard.appendChild(fxSw);
  scroll.appendChild(fxCard);

  // mulai / stop
  const startBtn = h("button", "aag-go");
  startBtn.onclick = () => { if (running) stop("Dihentikan"); else start(); };
  scroll.appendChild(startBtn);
  scroll.appendChild(h("div", "aag-wm", "BENZ PROJECT"));

  // geser warna piksel sprite ke hue target; putih / abu / hitam (chroma kecil) tidak ikut berubah
  function shiftPixels(p, target) {
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] === 0) continue;
      const r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), dl = mx - mn;
      const w = Math.max(0, Math.min(1, (dl - 0.05) / 0.12));
      if (w === 0) continue;
      const l = (mx + mn) / 2, den = 1 - Math.abs(2 * l - 1);
      if (den < 0.001) continue;
      const sat = Math.min(1, dl / den);
      let h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4;
      h *= 60; if (h < 0) h += 360;
      const nh = ((target + (((h - 212 + 540) % 360) - 180) * 0.5) % 360 + 360) % 360;
      const cc = den * sat, hp = nh / 60, xx = cc * (1 - Math.abs(hp % 2 - 1)), m = l - cc / 2;
      let rr = 0, gg = 0, bb = 0;
      if (hp < 1) { rr = cc; gg = xx; } else if (hp < 2) { rr = xx; gg = cc; } else if (hp < 3) { gg = cc; bb = xx; }
      else if (hp < 4) { gg = xx; bb = cc; } else if (hp < 5) { rr = xx; bb = cc; } else { rr = cc; bb = xx; }
      p[i] = Math.round((r * (1 - w) + (rr + m) * w) * 255);
      p[i + 1] = Math.round((g * (1 - w) + (gg + m) * w) * 255);
      p[i + 2] = Math.round((b * (1 - w) + (bb + m) * w) * 255);
    }
  }
  function tintSprite(src, target, done) {
    const im = new Image();
    im.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = im.naturalWidth; c.height = im.naturalHeight;
        const x = c.getContext("2d");
        x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height);
        shiftPixels(d.data, target);
        x.putImageData(d, 0, 0);
        done(c.toDataURL("image/png"));
      } catch (e) { done(null); }
    };
    im.onerror = () => done(null);
    im.src = src;
  }
  const layers = { armR: armR, armL: armL, body: mBody, head: mHead };
  const tinted = {};
  function applyTheme() {
    const key = SPEEDS[cfg.speed] ? cfg.speed : "cepat";
    if (key === themeKey) return;
    themeKey = key;
    TH = THEMES[key];
    [wrap, scrim, sheet].forEach((el) => el.style.setProperty("--aag-h", TH.h));
    halo.style.background = "radial-gradient(circle," + hs(TH.hh, 100, 67, 0.55) + " 0%," + hs(TH.hh, 100, 67, 0) + " 66%)";
    shadow.style.background = "radial-gradient(ellipse," + hs(TH.h, 73, 30, 0.38) + " 0%," + hs(TH.h, 73, 30, 0) + " 70%)";
    setMood(moodHappy);
    Object.keys(layers).forEach((n) => {
      const img = layers[n];
      if (TH.sprite == null) {
        if (img.dataset.t) { img.src = SPR[n]; delete img.dataset.t; }
        img.style.filter = "";
        return;
      }
      const ck = key + "|" + n;
      const put = (u) => { img.src = u; img.dataset.t = "1"; img.style.filter = ""; };
      if (tinted[ck]) { put(tinted[ck]); return; }
      tintSprite(SPR[n], TH.sprite, (u) => {
        if (themeKey !== key) return;
        if (u) { tinted[ck] = u; put(u); }
        else { img.style.filter = "hue-rotate(" + (TH.sprite - 212) + "deg)"; }   // cadangan kalau canvas gagal
      });
    });
  }

  function refresh() {
    applyTheme();
    keyInput.placeholder = cfg.key ? "Tersimpan (\u2022\u2022\u2022\u2022" + cfg.key.slice(-4) + ") \u2013 tempel untuk ganti" : "Tempel API key Gemini";
    Object.keys(speedBtns).forEach((k) => speedBtns[k].classList.toggle("on", cfg.speed === k));
    speedHint.textContent = sp().hint;
    tg.classList.toggle("on", !!cfg.human);
    fxTg.classList.toggle("on", !!cfg.glass);
    sheet.classList.toggle("glass", !!cfg.glass);
    humanNote.textContent = cfg.human
      ? "ON: tepat " + cfg.wrong + " soal sengaja dijawab salah, soalnya dipilih acak."
      : "OFF: semua dijawab sebisa AI (maunya benar semua).";
    humanSub.style.display = cfg.human ? "block" : "none";
    wrongRow.sync();
    totalRow.sync();
    startBtn.textContent = running ? "\u25A0  Stop" : "\u25B6  Mulai";
    startBtn.classList.toggle("stop", running);
    sheet.classList.toggle("run", running);
    chipTxt.textContent = running ? "Sedang menjawab" : (cfg.key ? "Siap" : "API key belum diisi");
  }

  btn.onclick = () => {
    if (noClick || cancelled) { cancelled = false; return; }
    if (btn.animate) btn.animate([{ transform: "scale(1)" }, { transform: "scale(.9)" }, { transform: "scale(1)" }], { duration: 180 });
    openSheet(!sheet.classList.contains("on"));
  };
  GM_registerMenuCommand("Buka pengaturan AI", () => openSheet(true));

  wrap.append(st, btn);
  document.body.append(wrap, scrim, sheet);

  // Mode layar penuh: browser cuma menampilkan elemen layar penuh beserta isinya, jadi maskot & menu ikut dipindah ke dalamnya
  function hostEl() {
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    if (fs && !/^(IFRAME|VIDEO|IMG|CANVAS|INPUT|TEXTAREA|SELECT)$/.test(fs.tagName)) return fs;
    return document.body;
  }
  function rehome() {
    const host = hostEl();
    if (!host || (wrap.parentNode === host && scrim.parentNode === host && sheet.parentNode === host)) return;
    [wrap, scrim, sheet].forEach((el) => host.appendChild(el));
    applyPos();
    startAnims(held || running);
    if (sheetOpen) { anims.forEach((a) => a.pause()); placeSheet(); }
  }
  document.addEventListener("fullscreenchange", rehome);
  document.addEventListener("webkitfullscreenchange", rehome);
  setInterval(rehome, 1500);   // jaga-jaga kalau halaman membangun ulang isinya dan maskot ikut terhapus
  rehome();
  applyPos();

  // Sapaan: maskot menyapa saat browser baru dibuka (dianggap "baru dibuka" kalau sapaan terakhir sudah lewat GREET_GAP_MIN menit)
  const GREET_TEXT = "Hai TUAN BENZ";
  const GREET_GAP_MIN = 30;
  function greet() {
    if (document.visibilityState !== "visible") {   // tab latar belakang (hasil restore Firefox): tunggu sampai tab-nya dilihat
      const onVis = () => { if (document.visibilityState === "visible") { document.removeEventListener("visibilitychange", onVis); greet(); } };
      document.addEventListener("visibilitychange", onVis);
      return;
    }
    try {
      const now = Date.now();
      if (now - (+GM_getValue("lastGreet", 0) || 0) < GREET_GAP_MIN * 60000) return;
      GM_setValue("lastGreet", now);
    } catch (e) {}
    status(GREET_TEXT);
    setMood(true);
    startAnims(true);
    if (sheetOpen) anims.forEach((a) => a.pause());
    setTimeout(() => {
      if (!running) { setMood(false); startAnims(held); if (sheetOpen) anims.forEach((a) => a.pause()); }
      if (st.textContent === GREET_TEXT) st.style.display = "none";
    }, 4500);
  }
  setTimeout(greet, 700);
  refresh();

  function start() {
    if (!cfg.key) {
      status("Isi API key dulu, lalu tekan Simpan");
      keyInput.focus();
      return;
    }
    running = true;
    plan = null;
    done = 0;
    doneKeys.clear();
    pgAt = 0; pgNull = false;
    openSheet(false);
    setGlow(true);
    refresh();
    loop();
  }
  function stop(msg) {
    running = false;
    setGlow(false);
    status(msg);
    refresh();
  }

  // ---------- Loop utama ----------
  // ---------- Gambar soal (diagram, grafik, dst) dikirim ke Gemini ----------
  const imgCache = new Map();
  function fetchImage(url) {
    return new Promise((resolve) => {
      GM_xmlhttpRequest({
        method: "GET", url, responseType: "arraybuffer", timeout: 15000,
        onload: (r) => {
          try {
            if (r.status !== 200 || !r.response) return resolve(null);
            const u = new Uint8Array(r.response);
            if (u.length < 200 || u.length > 3500000) return resolve(null);
            let mime = "image/jpeg";
            if (u[0] === 0x89 && u[1] === 0x50) mime = "image/png";
            else if (u[0] === 0x47 && u[1] === 0x49) mime = "image/gif";
            else if (u[0] === 0x52 && u[1] === 0x49 && u[8] === 0x57) mime = "image/webp";
            let bin = "";
            for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
            resolve({ mime, data: btoa(bin) });
          } catch (e) { resolve(null); }
        },
        onerror: () => resolve(null),
        ontimeout: () => resolve(null),
      });
    });
  }
  async function imageData(im) {
    const src = im.currentSrc || im.src;
    if (!src) return null;
    if (imgCache.has(src)) return imgCache.get(src);
    let out = null;
    try {   // 1) lewat canvas (kecil & cepat); gagal kalau gambar dari domain lain
      const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(im.naturalWidth * k));
      c.height = Math.max(1, Math.round(im.naturalHeight * k));
      const x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(im, 0, 0, c.width, c.height);
      out = { mime: "image/jpeg", data: c.toDataURL("image/jpeg", 0.88).split(",")[1] };
    } catch (e) {}
    if (!out && /^https?:/.test(src)) out = await fetchImage(src);   // 2) unduh langsung
    imgCache.set(src, out);
    return out;
  }
  function pickImage(scope, rows) {
    const imgs = (scope ? [...scope.querySelectorAll("img")] : qsa("img")).filter((im) => {
      if (mine(im) || !vis(im) || im.closest("header, nav, footer")) return false;
      if (rows && rows.some((r) => r.contains(im))) return false;   // gambar di dalam pilihan jawaban bukan gambar soal
      const r = im.getBoundingClientRect();
      return r.width >= 100 && r.height >= 70 && r.bottom > 0 && im.naturalWidth > 0;
    });
    const area = (e) => { const r = e.getBoundingClientRect(); return r.width * r.height; };
    imgs.sort((a, b) => area(b) - area(a));
    return imgs[0] || null;
  }
  async function questionImage(rows, scope) {
    const im = pickImage(scope, rows);
    if (!im) return null;
    status("Baca gambar soal...");
    return await imageData(im);
  }
  const imgNote = (img) => (img ? "\n\n(Soal ini disertai gambar terlampir. Perhatikan nomor/label/keterangan pada gambar untuk menentukan jawabannya.)" : "");

  // ---------- Kuis model "scroll ke bawah" (banyak soal dalam satu halaman) ----------
  const doneKeys = new Set();
  let pgAt = 0, pgNull = false;
  const topOf = absTop;
  function climbCard(own, others) {
    let c = own[0];
    while (c && !own.every((a) => c.contains(a))) c = c.parentElement;
    if (!c) return null;
    while (c.parentElement && c.parentElement !== c.ownerDocument.body && !others.some((x) => c.parentElement.contains(x))) c = c.parentElement;
    return c;
  }
  // balikin daftar soal kalau halaman memuat >= 2 soal sekaligus, kalau tidak null (pakai mode satu-satu biasa)
  function findPageBlocks() {
    // a) pilihan bertanda huruf A-E: tiap kali muncul "A" = soal baru
    const badges = [...qsa("body *")].filter(
      (e) => e.children.length === 0 && /^[A-E]$/.test(e.textContent.trim()) && vis(e) && !mine(e)
    );
    const lg = [];
    badges.forEach((b) => { if (b.textContent.trim() === "A" || !lg.length) lg.push([]); lg[lg.length - 1].push(b); });
    let groups = lg.filter((g) => g.length >= 2).map((g) => ({
      lettered: true,
      items: g.map((b) => {
        let el = b;
        while (el.parentElement && g.filter((x) => el.parentElement.contains(x)).length === 1) el = el.parentElement;
        return { letter: b.textContent.trim(), row: el, anchor: b };
      }),
    }));
    // b) pilihan radio (form biasa / Google Form)
    if (groups.length < 2) {
      groups = [];
      const rg = new Map();
      qsa("input[type=radio], [role=radio]").forEach((el) => {
        if (mine(el)) return;
        const k = el.name || el.closest("[role=radiogroup], fieldset") || el.parentElement;
        if (!rg.has(k)) rg.set(k, []);
        rg.get(k).push(el);
      });
      rg.forEach((els) => {
        const items = [];
        els.forEach((el) => {
          const lab = (el.id && el.ownerDocument.querySelector('label[for="' + el.id.replace(/"/g, '\\"') + '"]')) || el.closest("label") || el;
          if (!vis(el) && !vis(lab)) return;
          const txt = (lab.innerText || el.getAttribute("aria-label") || el.value || "").trim().replace(/\s+/g, " ");
          items.push({ letter: "ABCDEF"[items.length], row: lab, anchor: el, txt });
        });
        if (items.length >= 2 && items.length <= 6) groups.push({ lettered: false, items });
      });
    }
    groups.sort((a, b) => topOf(a.items[0].anchor) - topOf(b.items[0].anchor));
    const all = groups.flatMap((g) => g.items.map((i) => i.anchor));
    const blocks = [];
    groups.forEach((g, gi) => {
      const own = g.items.map((i) => i.anchor);
      const others = all.filter((a) => !own.includes(a));
      const card = climbCard(own, others);
      let text = card && !others.some((a) => card.contains(a)) ? card.innerText : "";
      if (!text.trim()) {
        // susunan datar tanpa pembungkus per soal: ambil teks dari akhir soal sebelumnya sampai pilihan terakhir soal ini
        try {
          const od = g.items[0].row.ownerDocument;
          const r = od.createRange();
          if (gi > 0) r.setStartAfter(groups[gi - 1].items[groups[gi - 1].items.length - 1].row); else r.setStart(od.body, 0);
          r.setEndAfter(g.items[g.items.length - 1].row);
          text = r.toString().slice(-1500);
        } catch (e) { text = ""; }
      }
      if (!g.lettered) text += "\n\nPilihan:\n" + g.items.map((i) => i.letter + ". " + i.txt).join("\n");
      text = text.slice(0, 2500);
      blocks.push({ kind: "mc", items: g.items, text, target: (card || g.items[0].row), pos: topOf(g.items[0].anchor), key: "M|" + text.slice(0, 300) });
    });
    // c) kotak esai
    const fields = [...qsa("textarea, input[type=text], input:not([type])")].filter(
      (e) => vis(e) && !mine(e) && !e.disabled && !e.readOnly
    );
    if (blocks.length < 2 && fields.length < 2) return null;
    if (fields.length >= 2 || blocks.length >= 2) {
      const firstQ = blocks.length ? blocks[0].pos : -1;
      fields.forEach((f) => {
        if (fields.length < 2 && topOf(f) < firstQ) return;   // satu kolom di atas soal pertama = bukan soal (mis. kolom cari)
        const others = fields.filter((x) => x !== f);
        const card = climbCard([f], others.concat(all));
        const text = card ? card.innerText.trim().slice(0, 1500) : "";
        if (text.length < 10) return;
        blocks.push({ kind: "essay", field: f, text, target: f, pos: topOf(f), key: "E|" + fieldId(f) + ":" + text.replace(/\d+/g, "#").slice(0, 300) });
      });
    }
    if (blocks.length < 2) return null;
    blocks.sort((a, b) => a.pos - b.pos);
    return blocks;
  }
  async function answerPage(blocks) {
    const s = sp();
    let n = 0;
    for (let bi = 0; bi < blocks.length; bi++) {
      const b = blocks[bi];
      if (!running) break;
      while (sheetOpen && running) await sleep(250);
      if (doneKeys.has(b.key)) continue;
      if (b.kind === "mc" && !b.items[0].row.isConnected) break;   // halaman ke-render ulang, deteksi lagi
      try { b.target.scrollIntoView({ block: "center" }); } catch (e) {}
      status("Soal " + (bi + 1) + "/" + blocks.length + ": mikir...");
      await sleep(Math.max(100, s.stable));
      const t0 = Date.now();
      if (b.kind === "essay") {
        const out = await ai("Jawab soal esai ini dengan bahasa Indonesia, singkat dan jelas (maksimal 3 kalimat). Balas hanya isi jawabannya.\n\n" + b.text);
        const wait = s.min + Math.random() * (s.max - s.min) - (Date.now() - t0);
        if (wait > 0) await sleep(wait);
        if (!running) break;
        fill(b.field, out.trim());
      } else {
        const letters = b.items.map((o) => o.letter).join(", ");
        const img = await questionImage(b.items.map((o) => o.row), b.target);
        const out = await ai(
          "Ini satu soal kuis dari halaman web (bisa berupa tebak-tebakan atau lelucon, jadi pilih jawaban yang paling pas):\n\n" + b.text + imgNote(img) +
          "\n\nPilih jawaban yang paling benar. Balas HANYA satu huruf (" + letters + ") tanpa tanda baca atau penjelasan.", img
        );
        const m = out.toUpperCase().match(/\b([A-F])\b/);
        const pick = m && b.items.find((o) => o.letter === m[1]);
        if (!pick) throw new Error("Jawaban AI nggak jelas: " + out.slice(0, 30));
        let target = pick;
        if (cfg.human && isWrongNow(bi + 1, blocks.length)) {
          const others = b.items.filter((o) => o !== pick);
          if (others.length) target = others[Math.floor(Math.random() * others.length)];
        }
        const wait = s.min + Math.random() * (s.max - s.min) - (Date.now() - t0);
        if (wait > 0) await sleep(wait);
        if (!running) break;
        status("Soal " + (bi + 1) + ": jawab " + target.letter + (target !== pick ? " (sengaja salah)" : ""));
        tap(target.row);
        await sleep(120);
        if (target.anchor.tagName === "INPUT" && !target.anchor.checked) target.anchor.click();
      }
      doneKeys.add(b.key);
      n++; done++;
      await sleep(Math.max(80, s.poll));
    }
    return n;
  }

  // Setelah menjawab: tunggu halaman pindah soal sendiri. Kalau langsung klik "lanjut" (terutama di Ultra), soal berikutnya ke-skip.
  async function waitChange(key, maxMs) {
    const t0 = Date.now();
    let n = 0;
    while (running && Date.now() - t0 < maxMs) {
      if (sheetOpen) { await sleep(200); continue; }
      const m = findOptions();
      if (!m || keyOf(m) !== key) return true;
      // ada tombol "lanjut" bertulisan = halaman menunggu diklik, tidak perlu menunggu lebih lama
      if (++n % 5 === 0 && clickables().some((e) => NEXT.test(lbl(e)) && (e.innerText || e.value || "").trim())) return false;
      await sleep(80);
    }
    return false;
  }
  async function loop() {
    let last = null;
    let idle = 0;
    while (running) {
      if (sheetOpen) { await sleep(250); continue; }
      const s = sp();
      const LIM = Math.ceil(15000 / s.poll);
      try {
        // halaman berisi banyak soal sekaligus (scroll ke bawah)?
        let pg = null;
        if (!pgNull || Date.now() - pgAt > 1000) { pg = findPageBlocks(); pgAt = Date.now(); pgNull = !pg; }
        if (pg) {
          const n = await answerPage(pg);
          if (!running) break;
          if (n > 0) { idle = 0; await sleep(s.poll); continue; }
          if (!clickBtn(NEXT) && ++idle > LIM) { stop("Selesai (semua soal di halaman sudah dijawab)"); break; }
          await sleep(s.poll);
          continue;
        }
        let mc = findOptions();
        if (mc) {
          let key = keyOf(mc);
          if (key !== last) {
            idle = 0;
            // 1) tunggu soal benar-benar selesai tampil
            status("Menunggu soal siap...");
            await settle(3000);
            if (!running) break;
            mc = findOptions();
            if (!mc) continue;
            key = keyOf(mc);
            if (key === last) continue;

            // 2) tanya AI
            status("Mikir soal...");
            const t0 = Date.now();
            const letters = mc.opts.map((o) => o.letter).join(", ");
            const img = await questionImage(mc.opts.map((o) => o.row), null);
            status("Mikir soal...");
            const out = await ai(
              "Ini satu soal kuis dari halaman web (bisa berupa tebak-tebakan atau lelucon, jadi pilih jawaban yang paling pas):\n\n" + mc.text + imgNote(img) +
              "\n\nPilih jawaban yang paling benar. Balas HANYA satu huruf (" + letters + ") tanpa tanda baca atau penjelasan.", img
            );
            const m = out.toUpperCase().match(/\b([A-E])\b/);
            const pickLetter = m && mc.opts.find((o) => o.letter === m[1]) && m[1];
            if (!pickLetter) throw new Error("Jawaban AI nggak jelas: " + out.slice(0, 30));

            // 3) kalau selama AI mikir halaman sudah pindah soal, buang jawaban ini
            let fresh = findOptions();
            if (!fresh || keyOf(fresh) !== key) continue;

            let targetLetter = pickLetter;
            if (cfg.human && isWrongNow()) {
              const others = fresh.opts.filter((o) => o.letter !== pickLetter);
              if (others.length) targetLetter = others[Math.floor(Math.random() * others.length)].letter;
            }
            const wait = s.min + Math.random() * (s.max - s.min) - (Date.now() - t0);
            if (wait > 0) await sleep(wait);
            if (!running) break;
            fresh = findOptions();
            if (!fresh || keyOf(fresh) !== key) continue;

            // 4) klik & pastikan klik masuk
            status("Jawab " + targetLetter + (targetLetter !== pickLetter ? " (sengaja salah)" : ""));
            await press(targetLetter);
            last = key;
            done++;
            await waitChange(key, 3000);
            await sleep(s.poll);
            continue;
          }
          if (!clickBtn(NEXT) && ++idle > LIM) { stop("Mentok. Tombol terlihat: " + seen() + frameHint()); break; }
          await sleep(s.poll);
          continue;
        }

        const es = findEssay();
        if (es) {
          const key = "E:" + fieldId(es.field) + ":" + es.text.replace(/\d+/g, "#");
          if (key !== last) {
            idle = 0;
            status("Nulis jawaban esai...");
            const t0 = Date.now();
            const out = await ai(
              "Jawab soal esai ini dengan bahasa Indonesia, singkat dan jelas (maksimal 3 kalimat). Balas hanya isi jawabannya.\n\n" + es.text
            );
            const wait = s.min + Math.random() * (s.max - s.min) - (Date.now() - t0);
            if (wait > 0) await sleep(wait);
            if (!running) break;
            fill(es.field, out.trim());
            last = key;
            done++;
            await sleep(Math.max(300, s.poll));
            clickBtn(CHECK);
            await sleep(Math.max(500, s.poll));
            clickBtn(NEXT);
            await sleep(s.poll);
            continue;
          }
          if (!clickBtn(NEXT) && ++idle > LIM) { stop("Mentok. Tombol terlihat: " + seen() + frameHint()); break; }
          await sleep(s.poll);
          continue;
        }

        if (!clickBtn(NEXT) && ++idle > LIM) { stop("Selesai (nggak ada soal lagi)" + frameHint()); break; }
        await sleep(s.poll);
      } catch (e) {
        stop("Error: " + e.message);
        break;
      }
    }
  }
})();
