    /* Render Dashboard */
    function renderDash() {
      calPaint();
      const box = $("#dash-list");
      if (!STATE.queue.length) {
        box.innerHTML = `<div class="empty">${emptyIcon()}<h2>Belum Ada Antrean Kinerja</h2><p>Tambahkan kegiatan baru melalui tab ‘Input Harian’ untuk memulai otomatisasi.</p></div>`;
        return;
      }
      box.innerHTML = `<div class="list">${STATE.queue.map(l => {
        const cls = l.status.toLowerCase().includes("gagal") ? "b-gagal" : l.status.toLowerCase().includes("pending") ? "b-pending" : "b-sukses";
        const subs = (l.sub_activities || []).map(a => `<div>▸ ${a}</div>`).join("");
        return `<div class="item" style="flex-direction:column;align-items:stretch">
      <div class="row" style="justify-content:space-between">
        <div><b>${l.template_name}</b> <span style="color:var(--amber);font-weight:700;margin-left:8px">${l.duration_hours} Jam</span><div style="font-size:11px;color:var(--muted)">${labelTanggal(l.log_date)} • ${l.variant_topic}</div></div>
        <div class="row"><span class="badge ${cls}">${l.status}</span><button class="btn-del" onclick="delLog(${l.log_id})">Hapus</button></div>
      </div>
      <div class="sublist">${subs}</div>
    </div>`;
      }).join("")}</div>`;
    }
    window.delLog = async (id) => {
      STATE.queue = await pywebview.api.delete_log(id);
      renderDash();
    };
