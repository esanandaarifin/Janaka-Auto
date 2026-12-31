    /* Render Manajemen Kegiatan */
    function renderTplList() {
      $("#tpl-list").innerHTML = STATE.templates.length ? STATE.templates.map((t, idx) =>
        `<div class="item">
      <div><b>${t.template_name}</b> <span style="color:var(--amber);font-size:11px;font-weight:700;margin-left:6px">${t.duration_hours} Jam</span></div>
      <div class="row" style="gap:4px">
        ${idx > 0 ? `<button class="btn btn-soft btn-sm" onclick="moveTpl(${t.id}, 'up')">▲</button>` : ""}
        <button class="btn btn-soft btn-sm" onclick="editTpl(${t.id})">Edit</button>
        <button class="btn-del" onclick="delTpl(${t.id})">Hapus</button>
      </div>
    </div>`
      ).join("") : `<div style="padding:14px;color:var(--muted)">Belum ada template tersimpan.</div>`;
    }
    function renderActChecks(filter = "") {
      const q = filter.toLowerCase();
      const ordered = [...STATE.activities].sort((a, b) => (CHECKED_ACTS.has(b) ? 1 : 0) - (CHECKED_ACTS.has(a) ? 1 : 0));
      $("#tpl-acts").innerHTML = ordered.filter(a => a.toLowerCase().includes(q)).map(a =>
        `<label class="chk-item"><input type="checkbox" ${CHECKED_ACTS.has(a) ? "checked" : ""} onchange="toggleAct(this, '${a.replace(/'/g, "\\'")}')"><span>${a}</span></label>`
      ).join("");
    }
    window.toggleAct = (el, act) => { if (el.checked) CHECKED_ACTS.add(act); else CHECKED_ACTS.delete(act); };
    window.editTpl = (id) => {
      const t = STATE.templates.find(x => x.id === id);
      if (!t) return;
      EDIT_TPL_ID = id;
      $("#tpl-keg").value = t.main_activity;
      $("#tpl-jam").value = t.duration_hours;
      CHECKED_ACTS = new Set(t.sub_activities || []);
      $("#tpl-save").textContent = "Update Template";
      $("#tpl-cancel").style.display = "inline-flex";
      renderActChecks($("#tpl-act-search").value);
    };
    window.delTpl = async (id) => {
      STATE.templates = await pywebview.api.delete_template(id);
      renderTplList(); renderInputTemplates($("#in-search").value);
      toast("Template berhasil dihapus.");
    };
    window.moveTpl = async (id, dir) => {
      STATE.templates = dir === "up" ? await pywebview.api.move_template_up(id) : await pywebview.api.move_template_down(id);
      renderTplList();
    };
    $("#tpl-act-search").addEventListener("input", e => renderActChecks(e.target.value));
    $("#tpl-cancel").addEventListener("click", () => {
      EDIT_TPL_ID = null; $("#tpl-keg").value = ""; $("#tpl-jam").value = ""; CHECKED_ACTS.clear();
      $("#tpl-save").textContent = "Simpan Template"; $("#tpl-cancel").style.display = "none";
      renderActChecks($("#tpl-act-search").value);
    });
    $("#tpl-save").addEventListener("click", async () => {
      const res = await pywebview.api.save_template(EDIT_TPL_ID, $("#tpl-keg").value, $("#tpl-jam").value, [...CHECKED_ACTS]);
      if (!res.ok) { toast(res.message); return; }
      STATE.templates = res.templates;
      $("#tpl-cancel").click();
      renderTplList(); renderInputTemplates($("#in-search").value);
      toast("Template berhasil disimpan.");
    });
    $("#tpl-dl").addEventListener("click", async () => {
      toast("Mengunduh template default...");
      const res = await pywebview.api.download_default_templates();
      if (!res.ok) { toast(res.message); return; }
      STATE.templates = res.templates;
      renderTplList(); renderInputTemplates($("#in-search").value);
      toast("Template default berhasil diterapkan.");
    });
