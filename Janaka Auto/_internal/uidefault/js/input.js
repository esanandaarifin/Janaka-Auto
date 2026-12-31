    /* Render Input Harian */
    function renderInputTemplates(filter = "") {
      const q = filter.toLowerCase();
      const list = STATE.templates.filter(t => t.template_name.toLowerCase().includes(q));
      $("#in-tpl-list").innerHTML = list.length ? list.map(t =>
        `<button class="item ${t.id === SELECTED_TPL_ID ? "sel" : ""}" onclick="pickInputTpl(${t.id}, '${t.template_name.replace(/'/g, "\\'")}')">
      <span>📌 ${t.template_name}</span><b>${t.duration_hours} Jam</b>
    </button>`
      ).join("") : `<div style="padding:14px;color:var(--muted)">Tidak ada template yang cocok.</div>`;
    }
    window.pickInputTpl = (id, name) => {
      SELECTED_TPL_ID = id;
      $("#in-selected").textContent = "Template Terpilih: " + name;
      renderInputTemplates($("#in-search").value);
    };
    const pad = n => String(n).padStart(2, "0");
    const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const fromIso = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
    const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    const isWE = d => d.getDay() === 0 || d.getDay() === 6;
    const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    let CAL = { y: new Date().getFullYear(), m: new Date().getMonth() }, DRAG = null, LAST = null;
    const skipWE = () => $("#cal-skipwe").checked;

    function renderDateChips() {
      const sorted = [...SELECTED_DATES].sort();
      $("#in-count").textContent = sorted.length ? `${sorted.length} hari dipilih` : "";
      $("#in-dates-chips").innerHTML = sorted.length
        ? sorted.map(d => { const o = fromIso(d); return `<span class="badge b-pending" style="display:inline-flex;align-items:center;gap:6px;text-transform:none">${DAYS_SHORT[o.getDay()]}, ${o.getDate()}/${o.getMonth() + 1} <button type="button" onclick="removeDate('${d}')" style="font-weight:700" aria-label="Hapus ${d}">×</button></span>`; }).join("")
        : `<span style="font-size:12px;color:var(--muted)">Belum ada tanggal dipilih</span>`;
      calPaint();
    }
    window.removeDate = d => { SELECTED_DATES.delete(d); renderDateChips(); };

    function calBuild(dir) {
      const first = new Date(CAL.y, CAL.m, 1);
      const start = addDays(first, -((first.getDay() + 6) % 7));
      let h = "";
      for (let i = 0; i < 42; i++) {
        const d = addDays(start, i);
        const tab = d.getDate() === 1 && d.getMonth() === CAL.m ? 0 : -1;
        h += `<button type="button" class="cd" role="gridcell" data-d="${isoOf(d)}" tabindex="${tab}"><span>${d.getDate()}</span></button>`;
      }
      const g = $("#cal-grid");
      g.innerHTML = h;
      $("#cal-title").textContent = `${MONTHS[CAL.m]} ${CAL.y}`;
      if (dir) { g.classList.remove("go-n", "go-p"); void g.offsetWidth; g.classList.add(dir > 0 ? "go-n" : "go-p"); }
      calPaint();
    }
    function calPaint() {
      const cells = [...document.querySelectorAll("#cal-grid .cd")];
      if (!cells.length) return;
      const today = isoOf(new Date()), queued = new Set((STATE.queue || []).map(l => l.log_date));
      cells.forEach((el, i) => {
        const iso = el.dataset.d, d = fromIso(iso), sel = SELECTED_DATES.has(iso), col = i % 7;
        el.classList.toggle("out", d.getMonth() !== CAL.m);
        el.classList.toggle("we", isWE(d));
        el.classList.toggle("today", iso === today);
        el.classList.toggle("q", queued.has(iso));
        el.classList.toggle("sel", sel);
        el.classList.toggle("cl", sel && col > 0 && SELECTED_DATES.has(cells[i - 1].dataset.d));
        el.classList.toggle("cr", sel && col < 6 && SELECTED_DATES.has(cells[i + 1].dataset.d));
        el.setAttribute("aria-selected", sel);
      });
    }
    function calMove(n) { const d = new Date(CAL.y, CAL.m + n, 1); CAL = { y: d.getFullYear(), m: d.getMonth() }; calBuild(n); }
    function calRange(a, b) {
      let s = fromIso(a), e = fromIso(b); if (s > e) [s, e] = [e, s];
      const out = []; for (let d = s; d <= e; d = addDays(d, 1)) out.push(d); return out;
    }
    function calDragTo(iso) {
      DRAG.last = iso;
      const set = new Set(DRAG.base), days = calRange(DRAG.anchor, iso);
      days.forEach(d => {
        const k = isoOf(d);
        if (days.length > 1 && k !== DRAG.anchor && skipWE() && isWE(d)) return;
        DRAG.mode === "add" ? set.add(k) : set.delete(k);
      });
      SELECTED_DATES = set; calPaint();
    }
    const calGrid = $("#cal-grid");
    calGrid.addEventListener("pointerdown", e => {
      const c = e.target.closest(".cd"); if (!c || e.button !== 0) return;
      const iso = c.dataset.d;
      if (e.shiftKey && LAST) {
        DRAG = { base: new Set(SELECTED_DATES), anchor: LAST, mode: "add" };
        calDragTo(iso); DRAG = null; renderDateChips(); return;
      }
      DRAG = { base: new Set(SELECTED_DATES), anchor: iso, mode: SELECTED_DATES.has(iso) ? "remove" : "add" };
      calDragTo(iso);
    });
    calGrid.addEventListener("pointerover", e => {
      if (!DRAG) return;
      const c = e.target.closest(".cd");
      if (c && c.dataset.d !== DRAG.last) calDragTo(c.dataset.d);
    });
    addEventListener("pointerup", () => { if (!DRAG) return; LAST = DRAG.anchor; DRAG = null; renderDateChips(); });
    calGrid.addEventListener("keydown", e => {
      const c = e.target.closest(".cd"); if (!c) return;
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (step) {
        e.preventDefault();
        const nd = addDays(fromIso(c.dataset.d), step);
        if (nd.getMonth() !== CAL.m || nd.getFullYear() !== CAL.y) { CAL = { y: nd.getFullYear(), m: nd.getMonth() }; calBuild(step > 0 ? 1 : -1); }
        const t = calGrid.querySelector(`[data-d="${isoOf(nd)}"]`); if (t) t.focus();
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const iso = c.dataset.d;
        SELECTED_DATES.has(iso) ? SELECTED_DATES.delete(iso) : SELECTED_DATES.add(iso);
        LAST = iso; renderDateChips();
      }
    });
    $("#cal-prev").onclick = () => calMove(-1);
    $("#cal-next").onclick = () => calMove(1);
    document.querySelector(".cal-quick").addEventListener("click", e => {
      const q = e.target.dataset.q; if (!q) return;
      const now = new Date(), add = d => { if (!(skipWE() && isWE(d))) SELECTED_DATES.add(isoOf(d)); };
      if (q === "clear") SELECTED_DATES.clear();
      else if (q === "today") { SELECTED_DATES.add(isoOf(now)); CAL = { y: now.getFullYear(), m: now.getMonth() }; calBuild(); }
      else if (q === "week") { const mon = addDays(now, -((now.getDay() + 6) % 7)); for (let i = 0; i < 7; i++) add(addDays(mon, i)); }
      else if (q === "month") { const n = new Date(CAL.y, CAL.m + 1, 0).getDate(); for (let i = 1; i <= n; i++) add(new Date(CAL.y, CAL.m, i)); }
      renderDateChips();
    });
    $("#in-search").addEventListener("input", e => renderInputTemplates(e.target.value));
    $("#in-save").addEventListener("click", async () => {
      const dates = [...SELECTED_DATES].sort();
      const res = await pywebview.api.add_daily_log(SELECTED_TPL_ID, dates, $("#in-topic").value);
      toast(res.message);
      if (res.ok) {
        $("#in-topic").value = "";
        SELECTED_TPL_ID = null;
        SELECTED_DATES.clear();
        renderDateChips();
        $("#in-selected").textContent = "Template Terpilih: (Belum Ada)";
        renderInputTemplates($("#in-search").value);
        STATE.queue = await pywebview.api.get_pending_logs();
        renderDash();
      }
    });
