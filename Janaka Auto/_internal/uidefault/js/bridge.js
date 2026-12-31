    /* Jembatan pywebview */
    window.addEventListener("pywebviewready", async () => {
      STATE = await pywebview.api.get_state();
      document.body.classList.remove("xmas");
      $("#ver-label").textContent = "Version " + STATE.version;
      if (STATE.banner) {
        $("#count").style.opacity = "0";
        setTimeout(() => { $("#count").textContent = STATE.banner; $("#count").style.opacity = "1"; }, 80);
        if (STATE.banner.includes("Selamat Hari Natal") && window._burstConfetti) window._burstConfetti();
      }
      const now = new Date(); CAL = { y: now.getFullYear(), m: now.getMonth() };
      SELECTED_DATES.add(isoOf(now)); calBuild();
      renderDateChips();
      $("#set-url").value = STATE.settings.website_url || "";
      $("#set-user").value = STATE.settings.username || "";
      $("#set-pass").value = STATE.settings.password || "";
      renderDash();
      renderInputTemplates();
      renderTplList();
      renderActChecks();
      document.body.classList.add("ready");
    });

    $("#go").addEventListener("click", async () => {
      const res = await pywebview.api.start();
      if (!res.ok) { toast(res.message); return; }
      $("#go").disabled = true;
      $("#dash-status").textContent = res.message;
    });
    window.onLog = (msg) => { $("#dash-status").textContent = msg; };
    window.onDone = async () => {
      $("#go").disabled = false;
      $("#dash-status").textContent = "Otomasi selesai.";
      if (window._burstConfetti && document.body.classList.contains("xmas")) window._burstConfetti();
      STATE.queue = await pywebview.api.get_pending_logs();
      renderDash();
    };
    window.onUpdateDownloading = () => {};
    window.onLicense = (res) => {
      if (!res) return;
      $("#lic-status").textContent = res.valid
        ? `✓ Aktif s.d ${res.aktif_sampai || "Selamanya"} (${res.nama})`
        : `✕ ${res.pesan}`;
      if (!res.valid) toast(res.pesan);
    };
    window.onUpdate = () => {};
