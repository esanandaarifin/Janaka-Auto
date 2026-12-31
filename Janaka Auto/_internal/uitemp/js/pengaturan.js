    /* Pengaturan */
    $("#set-save").addEventListener("click", async () => {
      const res = await pywebview.api.save_settings($("#set-user").value, $("#set-pass").value, $("#set-url").value);
      toast(res.message);
    });
    $("#lic-check").addEventListener("click", async () => {
      $("#lic-status").textContent = "Memverifikasi lisensi...";
      const res = await pywebview.api.check_license($("#set-user").value);
      $("#lic-status").textContent = res.valid ? `✓ Aktif s.d ${res.aktif_sampai || "Selamanya"} (${res.nama})` : `✕ ${res.pesan}`;
    });
